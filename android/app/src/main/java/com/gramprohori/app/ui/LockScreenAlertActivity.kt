package com.gramprohori.app.ui

import android.app.KeyguardManager
import android.content.Context
import android.content.Intent
import android.media.Ringtone
import android.media.RingtoneManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.gramprohori.app.R
import com.gramprohori.app.model.EmergencyType

class LockScreenAlertActivity : ComponentActivity() {

    companion object {
        const val EXTRA_ALERT_ID = "extra_alert_id"
        const val EXTRA_TYPE = "extra_type"
        const val EXTRA_REPORTER = "extra_reporter"
        const val EXTRA_VILLAGE = "extra_village"
        const val EXTRA_WARD = "extra_ward"
        const val EXTRA_LAT = "extra_lat"
        const val EXTRA_LNG = "extra_lng"
        const val EXTRA_HAS_GPS = "extra_has_gps"
    }

    private var ringtone: Ringtone? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableLockScreenVisibility()
        startAlarmRingtone()

        val type = EmergencyType.fromKey(intent.getStringExtra(EXTRA_TYPE))
        val reporter = intent.getStringExtra(EXTRA_REPORTER).orEmpty()
        val village = intent.getStringExtra(EXTRA_VILLAGE).orEmpty()
        val ward = intent.getStringExtra(EXTRA_WARD).orEmpty()
        val lat = intent.getDoubleExtra(EXTRA_LAT, 0.0)
        val lng = intent.getDoubleExtra(EXTRA_LNG, 0.0)
        val hasGps = intent.getBooleanExtra(EXTRA_HAS_GPS, false)

        val bgColor = when (type) {
            EmergencyType.THEFT_ROBBERY -> Color(0xFF9A3412)
            EmergencyType.FIRE -> Color(0xFF991B1B)
            EmergencyType.MEDICAL_OTHER -> Color(0xFF115E59)
        }

        val titleRes = when (type) {
            EmergencyType.THEFT_ROBBERY -> R.string.btn_theft
            EmergencyType.FIRE -> R.string.btn_fire
            EmergencyType.MEDICAL_OTHER -> R.string.btn_medical
        }

        setContent {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .background(bgColor)
                    .padding(24.dp),
                verticalArrangement = Arrangement.SpaceBetween,
                horizontalAlignment = Alignment.Start
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text(
                        text = stringResource(R.string.app_name),
                        color = Color.White.copy(alpha = 0.85f),
                        fontSize = 16.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                    Text(
                        text = stringResource(titleRes),
                        color = Color.White,
                        fontSize = 36.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = "$village, $ward",
                        color = Color.White,
                        fontSize = 22.sp,
                        fontWeight = FontWeight.Medium
                    )
                    if (reporter.isNotBlank()) {
                        Text(
                            text = reporter,
                            color = Color.White.copy(alpha = 0.9f),
                            fontSize = 18.sp
                        )
                    }
                    if (hasGps) {
                        Text(
                            text = "GPS: %.5f, %.5f".format(lat, lng),
                            color = Color.White.copy(alpha = 0.9f),
                            fontSize = 16.sp
                        )
                    }
                }

                Column(
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    if (hasGps) {
                        OutlinedButton(
                            onClick = {
                                val geoUri = Uri.parse("geo:$lat,$lng?q=$lat,$lng")
                                startActivity(Intent(Intent.ACTION_VIEW, geoUri))
                            },
                            modifier = Modifier.fillMaxWidth().height(56.dp),
                            shape = RoundedCornerShape(14.dp),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White)
                        ) {
                            Text(
                                text = stringResource(R.string.open_map),
                                fontSize = 16.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }

                    Button(
                        onClick = {
                            stopAlarmRingtone()
                            finish()
                        },
                        modifier = Modifier.fillMaxWidth().height(60.dp),
                        shape = RoundedCornerShape(14.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = Color.White,
                            contentColor = Color(0xFF0F172A)
                        )
                    ) {
                        Text(
                            text = stringResource(R.string.dismiss_alarm),
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
        }
    }

    private fun enableLockScreenVisibility() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true)
            setTurnScreenOn(true)
            val km = getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
            km.requestDismissKeyguard(this, null)
        } else {
            @Suppress("DEPRECATION")
            window.addFlags(
                WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                    WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON or
                    WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
            )
        }
    }

    private fun startAlarmRingtone() {
        val uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
            ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
        ringtone = RingtoneManager.getRingtone(applicationContext, uri)?.apply {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                isLooping = true
            }
            play()
        }
    }

    private fun stopAlarmRingtone() {
        runCatching { ringtone?.stop() }
        ringtone = null
    }

    override fun onDestroy() {
        stopAlarmRingtone()
        super.onDestroy()
    }
}
