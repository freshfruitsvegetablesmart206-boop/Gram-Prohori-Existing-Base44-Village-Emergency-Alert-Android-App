package com.gramprohori.app.data

import com.google.firebase.Firebase
import com.google.firebase.FirebaseApp
import com.google.firebase.auth.auth
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.ListenerRegistration
import com.google.firebase.messaging.messaging
import com.gramprohori.app.GramProhoriApp
import com.gramprohori.app.model.EmergencyAlert
import com.gramprohori.app.model.EmergencyType
import com.gramprohori.app.model.MemberProfile
import kotlinx.coroutines.tasks.await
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

    fun isOriginalSuperAdmin(): Boolean {
        val user = auth.currentUser ?: return false
        return user.isEmailVerified &&
            user.email?.equals(GramProhoriApp.SUPER_ADMIN_EMAIL, ignoreCase = true) == true
    }

    suspend fun getMemberProfile(uid: String): MemberProfile? {
        val snap = db.collection("members").document(uid).get().await()
        if (!snap.exists()) return null
        return MemberProfile(
            uid = snap.getString("uid") ?: uid,
            displayName = snap.getString("displayName") ?: "",
            village = snap.getString("village") ?: "",
            ward = snap.getString("ward") ?: "",
            role = snap.getString("role") ?: "member",
            status = snap.getString("status") ?: "active",
            preferredLang = snap.getString("preferredLang") ?: "bn"
        )
    }

    suspend fun getOwnPhone(uid: String): String? {
        val snap = db.collection("members").document(uid)
            .collection("private").document("contact").get().await()
        return snap.getString("phone")
    }

    suspend fun registerMember(
        uid: String,
        email: String?,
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

        val isAdminEmail = email?.equals(GramProhoriApp.SUPER_ADMIN_EMAIL, ignoreCase = true) == true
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
                "role" to if (isAdminEmail) "super_admin" else "member",
                "status" to "active",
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
        syncFcmToken(uid)
    }

    suspend fun syncFcmToken(uid: String) {
        val token = Firebase.messaging.token.await()
        if (token.length < 20) return
        val tokenId = "android_${uid.take(24)}"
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

    suspend fun sendZeroTextEmergencyAlert(
        profile: MemberProfile,
        type: EmergencyType,
        latitude: Double,
        longitude: Double,
        accuracyMeters: Double,
        hasGpsFix: Boolean
    ) {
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
    }

    fun observeAlerts(onUpdate: (List<EmergencyAlert>) -> Unit): ListenerRegistration {
        return db.collection("alerts")
            .whereEqualTo("communityId", GramProhoriApp.COMMUNITY_ID)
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
                status = doc.getString("status") ?: "active",
                preferredLang = doc.getString("preferredLang") ?: "bn",
                phone = phone
            )
        }
    }

    suspend fun setMemberStatusByAdmin(uid: String, status: String) {
        require(isOriginalSuperAdmin()) { "Only Super Admin can change member status" }
        db.collection("members").document(uid).update(
            mapOf(
                "status" to status,
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()
        if (status == "suspended") {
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

    fun signOut() {
        auth.signOut()
    }
}
