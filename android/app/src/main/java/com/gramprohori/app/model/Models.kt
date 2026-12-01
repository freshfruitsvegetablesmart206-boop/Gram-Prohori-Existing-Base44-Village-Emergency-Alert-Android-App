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
    val status: String = "active",
    val preferredLang: String = "bn",
    val phone: String? = null // Populated only for owner or Super Admin
) {
    val isSuperAdmin: Boolean get() = role == "super_admin"
    val isActive: Boolean get() = status == "active"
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
