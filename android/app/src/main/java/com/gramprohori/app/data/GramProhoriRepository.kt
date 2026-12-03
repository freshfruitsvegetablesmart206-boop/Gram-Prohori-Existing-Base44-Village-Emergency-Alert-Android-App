package com.gramprohori.app.data

import com.google.firebase.Firebase
import com.google.firebase.FirebaseApp
import com.google.firebase.auth.auth
import com.google.firebase.firestore.DocumentSnapshot
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.ListenerRegistration
import com.google.firebase.firestore.SetOptions
import com.google.firebase.functions.functions
import com.google.firebase.messaging.messaging
import com.gramprohori.app.GramProhoriApp
import com.gramprohori.app.fcm.EmergencyMessagingService
import com.gramprohori.app.model.AiAssistantReply
import com.gramprohori.app.model.AppSettings
import com.gramprohori.app.model.DEFAULT_DYNAMIC_EMERGENCY_CONTACTS
import com.gramprohori.app.model.EmergencyAlert
import com.gramprohori.app.model.EmergencyContactCategory
import com.gramprohori.app.model.EmergencyContactItem
import com.gramprohori.app.model.EmergencyContactsConfig
import com.gramprohori.app.model.EmergencyType
import com.gramprohori.app.model.IssueCategory
import com.gramprohori.app.model.IssueReport
import com.gramprohori.app.model.MemberProfile
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.tasks.await
import kotlinx.coroutines.withContext
import java.net.HttpURLConnection
import java.net.URL
import java.util.UUID

class GramProhoriRepository {

    private val auth = Firebase.auth
    private val db: FirebaseFirestore by lazy {
        FirebaseFirestore.getInstance(
            FirebaseApp.getInstance(),
            GramProhoriApp.FIRESTORE_DATABASE_ID
        )
    }
    private val bdPhoneRegex = Regex("^(\\+?880|0)?1[3-9][0-9]{8}$")
    private val pushGatewayUrl = "https://old-term-4a0a.freshfruitsvegetablesmart206.workers.dev/v1/alerts"
    private val dynamicEmergencyPhoneRegex = Regex("^\\+?[0-9][0-9\\-\\s]{2,19}$")

    fun isValidEmergencyPhone(phone: String): Boolean {
        val clean = phone.trim()
        return clean.length in 3..20 && dynamicEmergencyPhoneRegex.matches(clean)
    }

    fun isOriginalSuperAdmin(): Boolean {
        val user = auth.currentUser ?: return false
        return user.isEmailVerified &&
            user.email?.equals(GramProhoriApp.SUPER_ADMIN_EMAIL, ignoreCase = true) == true
    }

    suspend fun signInWithEmail(email: String, password: String) {
        auth.signInWithEmailAndPassword(email.trim(), password).await()
    }

    suspend fun registerWithEmail(email: String, password: String) {
        val result = auth.createUserWithEmailAndPassword(email.trim(), password).await()
        result.user?.sendEmailVerification()?.await()
    }

    suspend fun sendEmailVerification() {
        auth.currentUser?.sendEmailVerification()?.await()
    }

    suspend fun reloadCurrentUser(): Boolean {
        val user = auth.currentUser ?: return false
        user.reload().await()
        return user.isEmailVerified
    }

    private fun parseMemberProfile(snap: DocumentSnapshot, fallbackUid: String): MemberProfile {
        return MemberProfile(
            uid = snap.getString("uid") ?: fallbackUid,
            displayName = snap.getString("displayName") ?: "",
            village = snap.getString("village") ?: "",
            ward = snap.getString("ward") ?: "",
            role = snap.getString("role") ?: "member",
            status = snap.getString("status") ?: "pending",
            preferredLang = snap.getString("preferredLang") ?: "bn"
        )
    }

    suspend fun getMemberProfile(uid: String): MemberProfile? {
        val snap = db.collection("members").document(uid).get().await()
        if (!snap.exists()) return null
        return parseMemberProfile(snap, uid)
    }

    fun observeOwnProfile(uid: String, onUpdate: (MemberProfile?) -> Unit): ListenerRegistration {
        return db.collection("members").document(uid)
            .addSnapshotListener { snap, _ ->
                if (snap == null || !snap.exists()) {
                    onUpdate(null)
                } else {
                    onUpdate(parseMemberProfile(snap, uid))
                }
            }
    }

    suspend fun getOwnPhone(uid: String): String? {
        val snap = db.collection("members").document(uid)
            .collection("private").document("contact").get().await()
        return snap.getString("phone")
    }

    suspend fun registerMember(
        uid: String,
        displayName: String,
        village: String,
        ward: String,
        phone: String,
        preferredLang: String
    ) {
        val cleanName = displayName.trim().take(80)
        val cleanVillage = village.trim().take(100)
        val cleanWard = ward.trim().take(40)
        val cleanPhone = phone.trim().take(16)

        require(cleanName.length >= 2) { "Name must be at least 2 characters" }
        require(cleanVillage.length >= 2) { "Village must be at least 2 characters" }
        require(cleanWard.isNotEmpty()) { "Ward is required" }
        require(bdPhoneRegex.matches(cleanPhone)) { "Invalid Bangladesh phone number" }

        val strictAdmin = isOriginalSuperAdmin()
        val initialStatus = if (strictAdmin) "active" else "pending"
        val initialRole = if (strictAdmin) "super_admin" else "member"

        val batch = db.batch()
        val memberRef = db.collection("members").document(uid)
        val contactRef = memberRef.collection("private").document("contact")

        batch.set(
            memberRef,
            mapOf(
                "uid" to uid,
                "displayName" to cleanName,
                "village" to cleanVillage,
                "ward" to cleanWard,
                "role" to initialRole,
                "status" to initialStatus,
                "preferredLang" to if (preferredLang == "en") "en" else "bn",
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
        )

        batch.set(
            contactRef,
            mapOf(
                "uid" to uid,
                "phone" to cleanPhone,
                "updatedAt" to FieldValue.serverTimestamp()
            )
        )

        batch.commit().await()
        if (initialStatus == "active") {
            runCatching { syncFcmToken(uid) }
        }
    }

    suspend fun updateOwnProfile(
        uid: String,
        displayName: String,
        village: String,
        ward: String,
        phone: String,
        preferredLang: String
    ) {
        val cleanName = displayName.trim().take(80)
        val cleanVillage = village.trim().take(100)
        val cleanWard = ward.trim().take(40)
        val cleanPhone = phone.trim().take(16)

        require(cleanName.length >= 2) { "Name must be at least 2 characters" }
        require(cleanVillage.length >= 2) { "Village must be at least 2 characters" }
        require(cleanWard.isNotEmpty()) { "Ward is required" }
        require(bdPhoneRegex.matches(cleanPhone)) { "Invalid Bangladesh phone number" }

        val batch = db.batch()
        val memberRef = db.collection("members").document(uid)
        val contactRef = memberRef.collection("private").document("contact")

        batch.update(
            memberRef,
            mapOf(
                "displayName" to cleanName,
                "village" to cleanVillage,
                "ward" to cleanWard,
                "preferredLang" to if (preferredLang == "en") "en" else "bn",
                "updatedAt" to FieldValue.serverTimestamp()
            )
        )

        batch.set(
            contactRef,
            mapOf(
                "uid" to uid,
                "phone" to cleanPhone,
                "updatedAt" to FieldValue.serverTimestamp()
            ),
            SetOptions.merge()
        )

        batch.commit().await()
    }

    suspend fun syncFcmToken(uid: String) {
        require(auth.currentUser?.uid == uid && auth.currentUser?.isEmailVerified == true) { "Verified sign-in required" }
        val member = getMemberProfile(uid)
        if (member?.status != "active") {
            runCatching { Firebase.messaging.unsubscribeFromTopic("gram_prohori_active").await() }
            return
        }
        Firebase.messaging.subscribeToTopic("gram_prohori_active").await()
        val token = Firebase.messaging.token.await()
        if (token.length < 20) return
        val tokenId = EmergencyMessagingService.tokenDocumentId(token)
        db.collection("members").document(uid)
            .collection("fcmTokens").document(tokenId)
            .set(
                mapOf(
                    "uid" to uid,
                    "token" to token,
                    "platform" to "android",
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
    }

    suspend fun syncSuperAdminClaim() {
        Firebase.functions("asia-south1")
            .getHttpsCallable("syncSuperAdminClaim")
            .call()
            .await()
        auth.currentUser?.getIdToken(true)?.await()
    }

    suspend fun sendZeroTextEmergencyAlert(
        profile: MemberProfile,
        type: EmergencyType,
        latitude: Double,
        longitude: Double,
        accuracyMeters: Double,
        hasGpsFix: Boolean
    ): Boolean {
        require(profile.isActive) { "Only approved active members can send emergency alerts" }
        val alertId = "alert_${System.currentTimeMillis()}_${UUID.randomUUID().toString().take(6)}"
        db.collection("alerts").document(alertId).set(
            mapOf(
                "id" to alertId,
                "communityId" to GramProhoriApp.COMMUNITY_ID,
                "type" to type.key,
                "reporterUid" to profile.uid,
                "reporterName" to profile.displayName.take(80),
                "village" to profile.village.take(100),
                "ward" to profile.ward.take(40),
                "latitude" to latitude.coerceIn(-90.0, 90.0),
                "longitude" to longitude.coerceIn(-180.0, 180.0),
                "accuracyMeters" to accuracyMeters.coerceIn(0.0, 50000.0),
                "hasGpsFix" to hasGpsFix,
                "status" to "active",
                "resolvedByUid" to "",
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()

        val idToken = auth.currentUser?.getIdToken(false)?.await()?.token ?: return false
        return withContext(Dispatchers.IO) {
            val connection = (URL(pushGatewayUrl).openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                connectTimeout = 15000
                readTimeout = 20000
                doOutput = true
                setRequestProperty("Authorization", "Bearer $idToken")
                setRequestProperty("Content-Type", "application/json")
            }
            try {
                connection.outputStream.use {
                    it.write("""{"alertId":"$alertId"}""".toByteArray(Charsets.UTF_8))
                }
                connection.responseCode in 200..299
            } finally {
                connection.disconnect()
            }
        }
    }

    fun observeAlerts(onUpdate: (List<EmergencyAlert>) -> Unit): ListenerRegistration {
        return db.collection("alerts")
            .whereEqualTo("communityId", GramProhoriApp.COMMUNITY_ID)
            // Match the Firestore Rules list constraint so ordinary members
            // can safely query only visible active/resolved alerts.
            .whereIn("status", listOf("active", "resolved"))
            .limit(100)
            .addSnapshotListener { snapshot, _ ->
                if (snapshot == null) return@addSnapshotListener
                val list = snapshot.documents.mapNotNull { doc ->
                    val ts = doc.getTimestamp("createdAt")?.toDate()?.time ?: 0L
                    EmergencyAlert(
                        id = doc.getString("id") ?: doc.id,
                        communityId = doc.getString("communityId") ?: GramProhoriApp.COMMUNITY_ID,
                        type = EmergencyType.fromKey(doc.getString("type")),
                        reporterUid = doc.getString("reporterUid") ?: "",
                        reporterName = doc.getString("reporterName") ?: "",
                        village = doc.getString("village") ?: "",
                        ward = doc.getString("ward") ?: "",
                        latitude = doc.getDouble("latitude") ?: 0.0,
                        longitude = doc.getDouble("longitude") ?: 0.0,
                        accuracyMeters = doc.getDouble("accuracyMeters") ?: 0.0,
                        hasGpsFix = doc.getBoolean("hasGpsFix") ?: false,
                        status = doc.getString("status") ?: "active",
                        resolvedByUid = doc.getString("resolvedByUid") ?: "",
                        createdAtMs = ts
                    )
                }.sortedByDescending { it.createdAtMs }
                onUpdate(list)
            }
    }

    suspend fun resolveAlert(alertId: String, uid: String) {
        db.collection("alerts").document(alertId).update(
            mapOf(
                "status" to "resolved",
                "resolvedByUid" to uid,
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()
    }

    suspend fun deleteAlertByAdmin(alertId: String) {
        require(isOriginalSuperAdmin()) { "Only Super Admin can delete alerts" }
        db.collection("alerts").document(alertId).delete().await()
    }

    suspend fun getAppSettings(): AppSettings {
        val snap = db.collection("config").document("appSettings").get().await()
        if (!snap.exists()) return AppSettings()
        return AppSettings(
            id = snap.getString("id") ?: "appSettings",
            communityName = snap.getString("communityName") ?: "গ্রাম প্রহরী (Gram Prohori)",
            sirenEnabled = snap.getBoolean("sirenEnabled") ?: true,
            defaultLang = snap.getString("defaultLang") ?: "bn"
        )
    }

    suspend fun saveAppSettingsByAdmin(settings: AppSettings) {
        require(isOriginalSuperAdmin()) { "Only Super Admin can modify app settings" }
        val cleanName = settings.communityName.trim().take(100)
        require(cleanName.length >= 2) { "Community name must be at least 2 characters" }
        db.collection("config").document("appSettings").set(
            mapOf(
                "id" to "appSettings",
                "communityName" to cleanName,
                "sirenEnabled" to settings.sirenEnabled,
                "defaultLang" to if (settings.defaultLang == "en") "en" else "bn",
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()
    }

    private fun parseEmergencyContacts(snap: DocumentSnapshot?): EmergencyContactsConfig {
        if (snap == null || !snap.exists()) return EmergencyContactsConfig()
        val defaults = EmergencyContactsConfig()
        return EmergencyContactsConfig(
            id = "emergencyContacts",
            villageAddressBn = snap.getString("villageAddressBn") ?: defaults.villageAddressBn,
            villageAddressEn = snap.getString("villageAddressEn") ?: defaults.villageAddressEn,
            policeStationLabel = snap.getString("policeStationLabel") ?: defaults.policeStationLabel,
            policeStationPhone = snap.getString("policeStationPhone") ?: defaults.policeStationPhone,
            fireStationLabel = snap.getString("fireStationLabel") ?: defaults.fireStationLabel,
            fireStationPhone = snap.getString("fireStationPhone") ?: defaults.fireStationPhone,
            ambulanceLabel = snap.getString("ambulanceLabel") ?: defaults.ambulanceLabel,
            ambulancePhone = snap.getString("ambulancePhone") ?: defaults.ambulancePhone,
            secondaryAmbulancePhone = snap.getString("secondaryAmbulancePhone") ?: defaults.secondaryAmbulancePhone,
            updatedAtMs = snap.getTimestamp("updatedAt")?.toDate()?.time ?: 0L
        )
    }

    suspend fun getEmergencyContacts(): EmergencyContactsConfig {
        val snap = db.collection("config").document("emergencyContacts").get().await()
        return parseEmergencyContacts(snap)
    }

    fun observeEmergencyContacts(onUpdate: (EmergencyContactsConfig) -> Unit): ListenerRegistration {
        return db.collection("config").document("emergencyContacts")
            .addSnapshotListener { snap, _ ->
                onUpdate(parseEmergencyContacts(snap))
            }
    }

    fun observeEmergencyContactsList(
        onUpdate: (List<EmergencyContactItem>, Boolean) -> Unit
    ): ListenerRegistration {
        return db.collection("emergencyContacts")
            .limit(100)
            .addSnapshotListener { snapshot, _ ->
                if (snapshot == null) return@addSnapshotListener
                val items = snapshot.documents.map { doc ->
                    EmergencyContactItem(
                        id = doc.getString("id") ?: doc.id,
                        name = doc.getString("name") ?: "",
                        phone = doc.getString("phone") ?: "",
                        category = EmergencyContactCategory.fromKey(doc.getString("category")),
                        location = doc.getString("location") ?: "",
                        displayOrder = (doc.getLong("displayOrder") ?: 10L).toInt(),
                        updatedAtMs = doc.getTimestamp("updatedAt")?.toDate()?.time ?: 0L
                    )
                }.sortedWith(compareBy<EmergencyContactItem> { it.displayOrder }.thenByDescending { it.updatedAtMs })
                onUpdate(items, !snapshot.isEmpty)
            }
    }

    suspend fun saveEmergencyContactByAdmin(
        existingId: String?,
        name: String,
        phone: String,
        category: EmergencyContactCategory,
        location: String,
        displayOrder: Int
    ): String {
        require(isOriginalSuperAdmin()) { "Only Super Admin can manage emergency contacts" }
        val cleanName = name.trim().take(100)
        val cleanPhone = phone.trim().take(20)
        val cleanLocation = location.trim().take(120)
        val cleanOrder = displayOrder.coerceIn(0, 1000)

        require(cleanName.length >= 2) { "Contact name must be at least 2 characters" }
        require(cleanLocation.length >= 2) { "Location must be at least 2 characters" }
        require(isValidEmergencyPhone(cleanPhone)) {
            "Enter a valid phone number (digits, spaces, +, or -; 3-20 chars)"
        }

        return if (existingId.isNullOrBlank()) {
            val newId = "ec_${System.currentTimeMillis()}_${UUID.randomUUID().toString().take(6)}"
            db.collection("emergencyContacts").document(newId).set(
                mapOf(
                    "id" to newId,
                    "name" to cleanName,
                    "phone" to cleanPhone,
                    "category" to category.key,
                    "location" to cleanLocation,
                    "displayOrder" to cleanOrder,
                    "createdAt" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            newId
        } else {
            db.collection("emergencyContacts").document(existingId).update(
                mapOf(
                    "name" to cleanName,
                    "phone" to cleanPhone,
                    "category" to category.key,
                    "location" to cleanLocation,
                    "displayOrder" to cleanOrder,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            existingId
        }
    }

    suspend fun deleteEmergencyContactByAdmin(contactId: String) {
        require(isOriginalSuperAdmin()) { "Only Super Admin can delete emergency contacts" }
        db.collection("emergencyContacts").document(contactId).delete().await()
    }

    suspend fun seedDefaultEmergencyContactsByAdmin() {
        require(isOriginalSuperAdmin()) { "Only Super Admin can seed emergency contacts" }
        val batch = db.batch()
        for (item in DEFAULT_DYNAMIC_EMERGENCY_CONTACTS) {
            val docRef = db.collection("emergencyContacts").document(item.id)
            batch.set(
                docRef,
                mapOf(
                    "id" to item.id,
                    "name" to item.name,
                    "phone" to item.phone,
                    "category" to item.category.key,
                    "location" to item.location,
                    "displayOrder" to item.displayOrder,
                    "createdAt" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            )
        }
        batch.commit().await()
    }

    suspend fun saveEmergencyContactsByAdmin(contacts: EmergencyContactsConfig) {
        require(isOriginalSuperAdmin()) { "Only Super Admin can update local emergency contacts" }
        val phonePattern = Regex("^\\+?[0-9\\-]{0,20}$")
        val policePhone = contacts.policeStationPhone.trim().take(20)
        val firePhone = contacts.fireStationPhone.trim().take(20)
        val ambulancePhone = contacts.ambulancePhone.trim().take(20)
        val secondaryAmbulance = contacts.secondaryAmbulancePhone.trim().take(20)

        require(phonePattern.matches(policePhone)) { "Invalid Police Station phone format" }
        require(phonePattern.matches(firePhone)) { "Invalid Fire Station phone format" }
        require(phonePattern.matches(ambulancePhone)) { "Invalid Ambulance phone format" }
        require(phonePattern.matches(secondaryAmbulance)) { "Invalid Secondary Ambulance phone format" }

        db.collection("config").document("emergencyContacts").set(
            mapOf(
                "id" to "emergencyContacts",
                "villageAddressBn" to contacts.villageAddressBn.trim().take(160),
                "villageAddressEn" to contacts.villageAddressEn.trim().take(160),
                "policeStationLabel" to contacts.policeStationLabel.trim().take(100),
                "policeStationPhone" to policePhone,
                "fireStationLabel" to contacts.fireStationLabel.trim().take(100),
                "fireStationPhone" to firePhone,
                "ambulanceLabel" to contacts.ambulanceLabel.trim().take(100),
                "ambulancePhone" to ambulancePhone,
                "secondaryAmbulancePhone" to secondaryAmbulance,
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()
    }

    suspend fun fetchAllMembersWithPhonesForAdmin(): List<MemberProfile> {
        require(isOriginalSuperAdmin()) { "Only Super Admin can view member directory" }
        val snap = db.collection("members").get().await()
        return snap.documents.map { doc ->
            val uid = doc.id
            val phone = try {
                doc.reference.collection("private").document("contact").get().await()
                    .getString("phone")
            } catch (_: Exception) {
                null
            }
            MemberProfile(
                uid = uid,
                displayName = doc.getString("displayName") ?: "",
                village = doc.getString("village") ?: "",
                ward = doc.getString("ward") ?: "",
                role = doc.getString("role") ?: "member",
                status = doc.getString("status") ?: "pending",
                preferredLang = doc.getString("preferredLang") ?: "bn",
                phone = phone
            )
        }
    }

    suspend fun setMemberStatusByAdmin(uid: String, status: String) {
        require(isOriginalSuperAdmin()) { "Only Super Admin can change member status" }
        require(status in listOf("pending", "active", "suspended")) { "Invalid member status" }
        db.collection("members").document(uid).update(
            mapOf(
                "status" to status,
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()
        if (status != "active") {
            val tokens = db.collection("members").document(uid).collection("fcmTokens").get().await()
            for (tokenDoc in tokens.documents) {
                tokenDoc.reference.delete().await()
            }
        }
    }

    suspend fun deleteMemberByAdmin(uid: String) {
        require(isOriginalSuperAdmin()) { "Only Super Admin can delete members" }
        val memberRef = db.collection("members").document(uid)
        val tokens = memberRef.collection("fcmTokens").get().await()
        for (tokenDoc in tokens.documents) {
            tokenDoc.reference.delete().await()
        }
        runCatching { memberRef.collection("private").document("contact").delete().await() }
        memberRef.delete().await()
    }

    suspend fun askAiAssistant(
        question: String,
        lang: String,
        diagnostics: String
    ): AiAssistantReply {
        val cleanQuestion = question.trim().take(800)
        require(cleanQuestion.length >= 2) { "Question must be at least 2 characters" }
        val result = Firebase.functions("asia-south1")
            .getHttpsCallable("gramProhoriAiAssistant")
            .call(
                mapOf(
                    "question" to cleanQuestion,
                    "lang" to if (lang == "en") "en" else "bn",
                    "diagnostics" to diagnostics.trim().take(400)
                )
            )
            .await()
        val data = result.getData() as? Map<*, *> ?: error("Invalid AI Assistant response")
        val answer = (data["answer"] as? String)?.trim().orEmpty()
        require(answer.isNotEmpty()) { "Empty AI response" }
        return AiAssistantReply(
            answer = answer,
            role = (data["role"] as? String) ?: "member",
            model = (data["model"] as? String) ?: "gemini-4-hydrogen"
        )
    }

    suspend fun submitIssueReport(
        reporterUid: String,
        reporterName: String,
        category: IssueCategory,
        summary: String,
        details: String,
        diagnostics: String
    ): String {
        val cleanSummary = summary.trim().take(120)
        val cleanDetails = details.trim().take(1000)
        require(cleanSummary.length >= 5) { "Summary must be at least 5 characters" }
        require(cleanDetails.length >= 5) { "Details must be at least 5 characters" }

        val reportId = "issue_${System.currentTimeMillis()}_${UUID.randomUUID().toString().take(6)}"
        db.collection("issueReports").document(reportId).set(
            mapOf(
                "id" to reportId,
                "reporterUid" to reporterUid,
                "reporterName" to reporterName.trim().ifBlank { "Member" }.take(80),
                "category" to category.key,
                "platform" to "android",
                "summary" to cleanSummary,
                "details" to cleanDetails,
                "diagnostics" to diagnostics.trim().take(500),
                "status" to "open",
                "adminNote" to "",
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()
        return reportId
    }

    private fun parseIssueReport(doc: DocumentSnapshot): IssueReport {
        return IssueReport(
            id = doc.getString("id") ?: doc.id,
            reporterUid = doc.getString("reporterUid") ?: "",
            reporterName = doc.getString("reporterName") ?: "",
            category = IssueCategory.fromKey(doc.getString("category")),
            platform = doc.getString("platform") ?: "android",
            summary = doc.getString("summary") ?: "",
            details = doc.getString("details") ?: "",
            diagnostics = doc.getString("diagnostics") ?: "",
            status = doc.getString("status") ?: "open",
            adminNote = doc.getString("adminNote") ?: "",
            createdAtMs = doc.getTimestamp("createdAt")?.toDate()?.time ?: 0L
        )
    }

    suspend fun fetchOwnIssueReports(uid: String): List<IssueReport> {
        val snap = db.collection("issueReports")
            .whereEqualTo("reporterUid", uid)
            .limit(50)
            .get()
            .await()
        return snap.documents.map { parseIssueReport(it) }.sortedByDescending { it.createdAtMs }
    }

    suspend fun fetchAllIssueReportsForAdmin(): List<IssueReport> {
        require(isOriginalSuperAdmin()) { "Only Super Admin can view all technical issue reports" }
        val snap = db.collection("issueReports").limit(100).get().await()
        return snap.documents.map { parseIssueReport(it) }.sortedByDescending { it.createdAtMs }
    }

    suspend fun updateIssueReportByAdmin(reportId: String, status: String, adminNote: String) {
        require(isOriginalSuperAdmin()) { "Only Super Admin can update issue reports" }
        require(status in listOf("open", "resolved")) { "Invalid issue status" }
        db.collection("issueReports").document(reportId).update(
            mapOf(
                "status" to status,
                "adminNote" to adminNote.trim().take(400),
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()
    }

    suspend fun deleteIssueReportByAdmin(reportId: String) {
        require(isOriginalSuperAdmin()) { "Only Super Admin can delete issue reports" }
        db.collection("issueReports").document(reportId).delete().await()
    }

    fun signOut() {
        auth.signOut()
    }
}
