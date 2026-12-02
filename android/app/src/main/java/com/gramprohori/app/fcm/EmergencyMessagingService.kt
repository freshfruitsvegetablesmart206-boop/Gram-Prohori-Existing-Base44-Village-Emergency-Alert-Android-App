package com.gramprohori.app.fcm

import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.media.RingtoneManager
import android.os.PowerManager
import androidx.core.app.NotificationCompat
import com.google.firebase.Firebase
import com.google.firebase.FirebaseApp
import com.google.firebase.auth.auth
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage
import com.gramprohori.app.GramProhoriApp
import com.gramprohori.app.R
import com.gramprohori.app.model.EmergencyType
import com.gramprohori.app.ui.LockScreenAlertActivity

class EmergencyMessagingService : FirebaseMessagingService() {

    companion object {
        fun tokenDocumentId(token: String): String {
            val digest = java.security.MessageDigest.getInstance("SHA-256")
                .digest(token.toByteArray(Charsets.UTF_8))
            val hex = digest.joinToString("") { "%02x".format(it) }
            return "android_${hex.take(24)}"
        }
    }

    override fun onNewToken(token: String) {
        super.onNewToken(token)
        val uid = Firebase.auth.currentUser?.uid ?: return
        if (token.length < 20) return
        runCatching {
            val db = FirebaseFirestore.getInstance(
                FirebaseApp.getInstance(),
                GramProhoriApp.FIRESTORE_DATABASE_ID
            )
            db.collection("members").document(uid)
                .collection("fcmTokens").document(tokenDocumentId(token))
                .set(
                    mapOf(
                        "uid" to uid,
                        "token" to token,
                        "platform" to "android",
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                )
        }
    }

    override fun onMessageReceived(message: RemoteMessage) {
        super.onMessageReceived(message)
        val data = message.data
        if (data.isEmpty()) return

        val alertId = data["alertId"] ?: System.currentTimeMillis().toString()
        val type = EmergencyType.fromKey(data["type"])
        val reporterName = data["reporterName"] ?: ""
        val village = data["village"] ?: ""
        val ward = data["ward"] ?: ""
        val latitude = data["latitude"]?.toDoubleOrNull() ?: 0.0
        val longitude = data["longitude"]?.toDoubleOrNull() ?: 0.0
        val hasGpsFix = data["hasGpsFix"]?.toBooleanStrictOrNull() ?: false

        // Acquire brief WakeLock so screen wakes reliably even when device is locked/dozing
        runCatching {
            val powerManager = getSystemService(Context.POWER_SERVICE) as PowerManager
            @Suppress("DEPRECATION")
            val wakeLock = powerManager.newWakeLock(
                PowerManager.FULL_WAKE_LOCK or PowerManager.ACQUIRE_CAUSES_WAKEUP or PowerManager.ON_AFTER_RELEASE,
                "GramProhori:EmergencyWakeLock"
            )
            wakeLock.acquire(15_000L)
        }

        val fullScreenIntent = Intent(this, LockScreenAlertActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra(LockScreenAlertActivity.EXTRA_ALERT_ID, alertId)
            putExtra(LockScreenAlertActivity.EXTRA_TYPE, type.key)
            putExtra(LockScreenAlertActivity.EXTRA_REPORTER, reporterName)
            putExtra(LockScreenAlertActivity.EXTRA_VILLAGE, village)
            putExtra(LockScreenAlertActivity.EXTRA_WARD, ward)
            putExtra(LockScreenAlertActivity.EXTRA_LAT, latitude)
            putExtra(LockScreenAlertActivity.EXTRA_LNG, longitude)
            putExtra(LockScreenAlertActivity.EXTRA_HAS_GPS, hasGpsFix)
        }

        val fullScreenPendingIntent = PendingIntent.getActivity(
            this,
            alertId.hashCode(),
            fullScreenIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val titleRes = when (type) {
            EmergencyType.THEFT_ROBBERY -> R.string.btn_theft
            EmergencyType.FIRE -> R.string.btn_fire
            EmergencyType.MEDICAL_OTHER -> R.string.btn_medical
        }

        val alarmSound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
            ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)

        val notification = NotificationCompat.Builder(this, GramProhoriApp.EMERGENCY_CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_dialog_alert)
            .setContentTitle("${getString(R.string.app_name)}: ${getString(titleRes)}")
            .setContentText("$village, $ward — $reporterName")
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setSound(alarmSound)
            .setVibrate(longArrayOf(0, 600, 300, 600, 300, 800))
            .setAutoCancel(true)
            .setContentIntent(fullScreenPendingIntent)
            .setFullScreenIntent(fullScreenPendingIntent, true)
            .build()

        val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        manager.notify(alertId.hashCode(), notification)
    }
}
