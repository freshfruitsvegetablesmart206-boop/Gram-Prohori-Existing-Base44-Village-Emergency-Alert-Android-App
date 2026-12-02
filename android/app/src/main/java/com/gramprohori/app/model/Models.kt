package com.gramprohori.app.model

enum class EmergencyType(val key: String) {
    THEFT_ROBBERY("THEFT_ROBBERY"),
    FIRE("FIRE"),
    MEDICAL_OTHER("MEDICAL_OTHER");

    companion object {
        fun fromKey(value: String?): EmergencyType =
            entries.firstOrNull { it.key == value } ?: MEDICAL_OTHER
    }
}

data class MemberProfile(
    val uid: String = "",
    val displayName: String = "",
    val village: String = "",
    val ward: String = "",
    val role: String = "member",
    val status: String = "pending",
    val preferredLang: String = "bn",
    val phone: String? = null // Populated only for owner or Super Admin
) {
    val isSuperAdmin: Boolean get() = role == "super_admin"
    val isPending: Boolean get() = status == "pending"
    val isActive: Boolean get() = status == "active"
    val isSuspended: Boolean get() = status == "suspended"
}

data class EmergencyAlert(
    val id: String = "",
    val communityId: String = "gram_prohori_bd",
    val type: EmergencyType = EmergencyType.MEDICAL_OTHER,
    val reporterUid: String = "",
    val reporterName: String = "",
    val village: String = "",
    val ward: String = "",
    val latitude: Double = 0.0,
    val longitude: Double = 0.0,
    val accuracyMeters: Double = 0.0,
    val hasGpsFix: Boolean = false,
    val status: String = "active",
    val resolvedByUid: String = "",
    val createdAtMs: Long = 0L
)

data class AppSettings(
    val id: String = "appSettings",
    val communityName: String = "গ্রাম প্রহরী (Gram Prohori)",
    val sirenEnabled: Boolean = true,
    val defaultLang: String = "bn"
)

data class EmergencyContactsConfig(
    val id: String = "emergencyContacts",
    val villageAddressBn: String = "গ্রাম: মদন মোহন পুর, ইউনিয়ন: শোল্লা, উপজেলা: নবাবগঞ্জ, জেলা: ঢাকা, বাংলাদেশ",
    val villageAddressEn: String = "Village: Madan Mohan Pur, Union: Sholla, Upazila: Nawabganj, District: Dhaka, Bangladesh",
    val policeStationLabel: String = "নবাবগঞ্জ থানা (ওসি) / Nawabganj Police Station (OC)",
    val policeStationPhone: String = "01320089507",
    val fireStationLabel: String = "ঢাকা ফায়ার সার্ভিস কন্ট্রোল রুম / Fire Service Control Room",
    val fireStationPhone: String = "02223355555",
    val ambulanceLabel: String = "নবাবগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স অ্যাম্বুলেন্স / Nawabganj Health Complex",
    val ambulancePhone: String = "01701248485",
    val secondaryAmbulancePhone: String = "01730324403",
    val updatedAtMs: Long = 0L
)

enum class EmergencyContactCategory(val key: String) {
    POLICE_STATION("POLICE_STATION"),
    FIRE_SERVICE("FIRE_SERVICE"),
    AMBULANCE("AMBULANCE"),
    HOSPITAL("HOSPITAL"),
    OTHER("OTHER");

    companion object {
        fun fromKey(value: String?): EmergencyContactCategory =
            entries.firstOrNull { it.key == value } ?: OTHER
    }
}

data class EmergencyContactItem(
    val id: String = "",
    val name: String = "",
    val phone: String = "",
    val category: EmergencyContactCategory = EmergencyContactCategory.OTHER,
    val location: String = "",
    val displayOrder: Int = 10,
    val updatedAtMs: Long = 0L
)

val DEFAULT_DYNAMIC_EMERGENCY_CONTACTS = listOf(
    EmergencyContactItem(
        id = "contact_nawabganj_police",
        name = "নবাবগঞ্জ থানা (ওসি) / Nawabganj Police Station (OC)",
        phone = "01320089507",
        category = EmergencyContactCategory.POLICE_STATION,
        location = "নবাবগঞ্জ থানা, ঢাকা / Nawabganj, Dhaka",
        displayOrder = 1
    ),
    EmergencyContactItem(
        id = "contact_fire_control",
        name = "ঢাকা ফায়ার সার্ভিস কন্ট্রোল রুম / Fire Service Control Room",
        phone = "02223355555",
        category = EmergencyContactCategory.FIRE_SERVICE,
        location = "নবাবগঞ্জ ও ঢাকা কন্ট্রোল রুম / Nawabganj & Dhaka",
        displayOrder = 2
    ),
    EmergencyContactItem(
        id = "contact_nawabganj_ambulance",
        name = "নবাবগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স অ্যাম্বুলেন্স / Nawabganj Health Complex Ambulance",
        phone = "01701248485",
        category = EmergencyContactCategory.AMBULANCE,
        location = "নবাবগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স / Nawabganj, Dhaka",
        displayOrder = 3
    ),
    EmergencyContactItem(
        id = "contact_nawabganj_hospital",
        name = "নবাবগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স জরুরি বিভাগ / Nawabganj Hospital Emergency",
        phone = "01730324403",
        category = EmergencyContactCategory.HOSPITAL,
        location = "নবাবগঞ্জ, ঢাকা / Nawabganj, Dhaka",
        displayOrder = 4
    )
)

enum class IssueCategory(val key: String) {
    PUSH_NOTIFICATION("PUSH_NOTIFICATION"),
    LOGIN_APPROVAL("LOGIN_APPROVAL"),
    LOCATION_GPS("LOCATION_GPS"),
    CONTACTS_DIALER("CONTACTS_DIALER"),
    UI_BUG("UI_BUG"),
    OTHER("OTHER");

    companion object {
        fun fromKey(value: String?): IssueCategory =
            entries.firstOrNull { it.key == value } ?: OTHER
    }
}

data class IssueReport(
    val id: String = "",
    val reporterUid: String = "",
    val reporterName: String = "",
    val category: IssueCategory = IssueCategory.OTHER,
    val platform: String = "android",
    val summary: String = "",
    val details: String = "",
    val diagnostics: String = "",
    val status: String = "open",
    val adminNote: String = "",
    val createdAtMs: Long = 0L
)

data class AiAssistantReply(
    val answer: String,
    val role: String,
    val model: String
)
