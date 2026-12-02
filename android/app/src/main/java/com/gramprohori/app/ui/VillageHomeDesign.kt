package com.gramprohori.app.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.BatteryAlert
import androidx.compose.material.icons.filled.Call
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Menu
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.NotificationsActive
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.SupportAgent
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.VerticalDivider
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.gramprohori.app.R
import com.gramprohori.app.model.DEFAULT_DYNAMIC_EMERGENCY_CONTACTS
import com.gramprohori.app.model.EmergencyContactCategory
import com.gramprohori.app.model.EmergencyContactItem
import com.gramprohori.app.model.EmergencyContactsConfig
import com.gramprohori.app.model.EmergencyType
import com.gramprohori.app.model.MemberProfile
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

private val ForestGreenDark = Color(0xFF075E10)
private val ForestGreenMid = Color(0xFF117F1B)
private val ForestGreenNav = Color(0xFF0A6614)
private val GoldAccent = Color(0xFFFACC15)
private val GoldText = Color(0xFFFDE047)
private val SagePillBg = Color(0xFFE6F4DD)
private val SageInfoBg = Color(0xFFF1F8EC)

@Composable
fun VillageSceneryBackground(modifier: Modifier = Modifier) {
    Canvas(modifier = modifier.fillMaxSize()) {
        val w = size.width
        val h = size.height

        // Sky to lush green rice field vertical backdrop
        drawRect(
            brush = Brush.verticalGradient(
                0.0f to Color(0xFF7DD3FC),
                0.18f to Color(0xFFBAE6FD),
                0.28f to Color(0xFF4ADE80),
                0.48f to Color(0xFF65A30D),
                0.75f to Color(0xFF84CC16),
                1.0f to Color(0xFFD9F99D)
            )
        )

        // Soft sunlit clouds in upper sky zone
        val cloudColor = Color.White.copy(alpha = 0.55f)
        drawCircle(cloudColor, radius = w * 0.14f, center = Offset(w * 0.22f, h * 0.12f))
        drawCircle(cloudColor, radius = w * 0.18f, center = Offset(w * 0.36f, h * 0.10f))
        drawCircle(cloudColor, radius = w * 0.15f, center = Offset(w * 0.72f, h * 0.11f))
        drawCircle(cloudColor, radius = w * 0.11f, center = Offset(w * 0.84f, h * 0.13f))

        // Distant lush green tree horizon
        val horizonY = h * 0.25f
        val treeLine = Path().apply {
            moveTo(0f, horizonY + 18f)
            quadraticTo(w * 0.10f, horizonY - 26f, w * 0.22f, horizonY - 4f)
            quadraticTo(w * 0.34f, horizonY - 34f, w * 0.48f, horizonY - 10f)
            quadraticTo(w * 0.62f, horizonY - 36f, w * 0.75f, horizonY - 12f)
            quadraticTo(w * 0.88f, horizonY - 30f, w, horizonY - 6f)
            lineTo(w, h * 0.34f)
            lineTo(0f, h * 0.34f)
            close()
        }
        drawPath(treeLine, color = Color(0xFF14532D).copy(alpha = 0.78f))

        // Tiny village tin-roof huts on the horizon
        val roofColor = Color(0xFF475569).copy(alpha = 0.75f)
        val wallColor = Color(0xFFE2E8F0).copy(alpha = 0.78f)
        drawRect(wallColor, topLeft = Offset(w * 0.16f, horizonY + 8f), size = androidx.compose.ui.geometry.Size(w * 0.08f, 20f))
        drawPath(
            Path().apply {
                moveTo(w * 0.145f, horizonY + 9f)
                lineTo(w * 0.20f, horizonY - 5f)
                lineTo(w * 0.255f, horizonY + 9f)
                close()
            },
            color = roofColor
        )
        drawRect(wallColor, topLeft = Offset(w * 0.83f, horizonY + 10f), size = androidx.compose.ui.geometry.Size(w * 0.09f, 22f))
        drawPath(
            Path().apply {
                moveTo(w * 0.815f, horizonY + 11f)
                lineTo(w * 0.875f, horizonY - 4f)
                lineTo(w * 0.935f, horizonY + 11f)
                close()
            },
            color = roofColor
        )

        // Flowing green rice field wave ridges
        val fieldWave1 = Path().apply {
            moveTo(0f, h * 0.30f)
            quadraticTo(w * 0.45f, h * 0.26f, w, h * 0.31f)
            lineTo(w, h)
            lineTo(0f, h)
            close()
        }
        drawPath(
            path = fieldWave1,
            brush = Brush.verticalGradient(
                colors = listOf(Color(0xFF4D7C0F).copy(alpha = 0.75f), Color(0xFFA3E635).copy(alpha = 0.88f)),
                startY = h * 0.30f,
                endY = h
            )
        )

        val fieldWave2 = Path().apply {
            moveTo(0f, h * 0.56f)
            quadraticTo(w * 0.50f, h * 0.50f, w, h * 0.58f)
            lineTo(w, h)
            lineTo(0f, h)
            close()
        }
        drawPath(
            path = fieldWave2,
            color = Color(0xFFECFCCB).copy(alpha = 0.24f)
        )
    }
}

@Composable
fun VillageCurvedHeader(
    isBn: Boolean,
    onToggleLang: () -> Unit,
    modifier: Modifier = Modifier
) {
    BoxWithConstraints(modifier = modifier.fillMaxWidth()) {
        val isCompact = maxWidth < 390.dp
        val shieldWidth = if (isCompact) 76.dp else 90.dp
        val shieldHeight = if (isCompact) 86.dp else 100.dp
        val titleSize = if (isCompact) 22.sp else 26.sp
        val subtitleSize = if (isCompact) 15.5.sp else 18.sp
        val taglineSize = if (isCompact) 11.5.sp else 13.sp
        val pillHPad = if (isCompact) 7.dp else 10.dp

        // Curved deep green header canvas + golden swoosh ribbons
        Canvas(
            modifier = Modifier
                .fillMaxWidth()
                .height(if (isCompact) 136.dp else 148.dp)
        ) {
            val w = size.width
            val h = size.height
            val curveHeight = h - 22.dp.toPx()

            val headerPath = Path().apply {
                moveTo(0f, 0f)
                lineTo(w, 0f)
                lineTo(w, curveHeight)
                quadraticTo(w * 0.5f, h + 18.dp.toPx(), 0f, curveHeight)
                close()
            }
            drawPath(
                path = headerPath,
                brush = Brush.verticalGradient(
                    colors = listOf(ForestGreenDark, ForestGreenMid)
                )
            )

            // Bottom thin white/light green rim curve
            val rimPath = Path().apply {
                moveTo(0f, curveHeight)
                quadraticTo(w * 0.5f, h + 18.dp.toPx(), w, curveHeight)
            }
            drawPath(
                path = rimPath,
                color = Color(0xFFBBF7D0).copy(alpha = 0.65f),
                style = Stroke(width = 2.dp.toPx())
            )

            // Golden swoosh accents under title
            val goldRibbon = Path().apply {
                moveTo(w * 0.28f, h - 24.dp.toPx())
                quadraticTo(w * 0.44f, h - 18.dp.toPx(), w * 0.55f, h - 12.dp.toPx())
                quadraticTo(w * 0.68f, h - 18.dp.toPx(), w * 0.83f, h - 24.dp.toPx())
            }
            drawPath(
                path = goldRibbon,
                color = GoldAccent.copy(alpha = 0.90f),
                style = Stroke(width = 2.5.dp.toPx(), cap = StrokeCap.Round)
            )
        }

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(start = 8.dp, end = 8.dp, top = 8.dp),
            verticalAlignment = Alignment.Top
        ) {
            // Gram Prohori Shield Emblem
            Box(
                modifier = Modifier
                    .size(width = shieldWidth, height = shieldHeight)
                    .padding(top = 4.dp),
                contentAlignment = Alignment.Center
            ) {
                Image(
                    painter = painterResource(id = R.drawable.ic_gram_prohori_shield),
                    contentDescription = if (isBn) "গ্রাম প্রহরী লোগো" else "Gram Prohori Logo",
                    modifier = Modifier.fillMaxSize()
                )
                Text(
                    text = "Gram\nProhori",
                    color = Color.White,
                    fontSize = if (isCompact) 7.sp else 8.sp,
                    lineHeight = if (isCompact) 8.sp else 9.sp,
                    fontWeight = FontWeight.Bold,
                    textAlign = TextAlign.Center,
                    modifier = Modifier
                        .align(Alignment.BottomCenter)
                        .padding(bottom = if (isCompact) 14.dp else 17.dp)
                )
            }

            // Titles
            Column(
                modifier = Modifier
                    .weight(1f)
                    .padding(horizontal = 4.dp, vertical = 4.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = "গ্রাম প্রহরী",
                    color = Color.White,
                    fontSize = titleSize,
                    fontWeight = FontWeight.ExtraBold,
                    maxLines = 1
                )
                Text(
                    text = "Gram Prohori",
                    color = GoldText,
                    fontSize = subtitleSize,
                    fontWeight = FontWeight.ExtraBold,
                    maxLines = 1
                )
                Spacer(Modifier.height(2.dp))
                Text(
                    text = if (isBn) "নিরাপদ গ্রাম, নিরাপদ পরিবার" else "Safe Village, Safe Family",
                    color = Color.White.copy(alpha = 0.95f),
                    fontSize = taglineSize,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }

            // Top-Right Language Segmented Toggle (বাংলা | English)
            Surface(
                modifier = Modifier
                    .padding(top = 8.dp)
                    .clickable(onClick = onToggleLang),
                shape = RoundedCornerShape(50),
                border = BorderStroke(1.5.dp, Color.White),
                color = Color.White
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .background(if (isBn) ForestGreenNav else Color.White)
                            .padding(horizontal = pillHPad, vertical = 5.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = "বাংলা",
                            color = if (isBn) Color.White else ForestGreenDark,
                            fontSize = 10.5.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    Box(
                        modifier = Modifier
                            .background(if (!isBn) ForestGreenNav else Color.White)
                            .padding(horizontal = pillHPad, vertical = 5.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = "English",
                            color = if (!isBn) Color.White else ForestGreenDark,
                            fontSize = 10.5.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun VillageBottomNavigationBar(
    isBn: Boolean,
    selectedTab: Int,
    isStrictSuperAdmin: Boolean,
    activeAlertsCount: Int,
    onSelectTab: (Int) -> Unit
) {
    Surface(
        color = ForestGreenNav,
        shadowElevation = 10.dp,
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .navigationBarsPadding()
                .height(66.dp)
                .padding(horizontal = 4.dp),
            horizontalArrangement = Arrangement.SpaceEvenly,
            verticalAlignment = Alignment.CenterVertically
        ) {
            VillageNavItem(
                icon = Icons.Default.Home,
                label = if (isBn) "হোম" else "Home",
                selected = selectedTab == 0,
                onClick = { onSelectTab(0) },
                modifier = Modifier.weight(1f)
            )
            VillageNavItem(
                icon = Icons.Default.Groups,
                label = if (isBn) "সদস্য" else "Member",
                selected = selectedTab == 1,
                onClick = { onSelectTab(1) },
                modifier = Modifier.weight(1f)
            )
            VillageNavItem(
                icon = Icons.Default.Notifications,
                label = if (isBn) {
                    if (activeAlertsCount > 0) "সতর্কতা ($activeAlertsCount)" else "সতর্কতা ইতিহাস"
                } else {
                    if (activeAlertsCount > 0) "Alerts ($activeAlertsCount)" else "Alert History"
                },
                selected = selectedTab == 2,
                onClick = { onSelectTab(2) },
                modifier = Modifier.weight(1.15f)
            )
            if (isStrictSuperAdmin) {
                VillageNavItem(
                    icon = Icons.Default.AdminPanelSettings,
                    label = if (isBn) "অ্যাডমিন" else "Admin",
                    selected = selectedTab == 3,
                    onClick = { onSelectTab(3) },
                    modifier = Modifier.weight(1f)
                )
            }
            VillageNavItem(
                icon = Icons.Default.Menu,
                label = if (isBn) "আরও" else "More",
                selected = selectedTab == 4,
                onClick = { onSelectTab(4) },
                modifier = Modifier.weight(0.95f)
            )
        }
    }
}

@Composable
private fun VillageNavItem(
    icon: ImageVector,
    label: String,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier
            .fillMaxHeight()
            .clickable(onClick = onClick)
            .padding(top = 6.dp, bottom = 4.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Icon(
            imageVector = icon,
            contentDescription = label,
            tint = if (selected) Color.White else Color.White.copy(alpha = 0.82f),
            modifier = Modifier.size(23.dp)
        )
        Text(
            text = label,
            color = if (selected) Color.White else Color.White.copy(alpha = 0.86f),
            fontSize = 10.sp,
            fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
        Box(
            modifier = Modifier
                .width(38.dp)
                .height(3.dp)
                .clip(RoundedCornerShape(50))
                .background(if (selected) GoldAccent else Color.Transparent)
        )
    }
}

@Composable
fun VillageHomeDashboard(
    isBn: Boolean,
    profile: MemberProfile,
    contacts: EmergencyContactsConfig,
    dynamicContacts: List<EmergencyContactItem>,
    hasRemoteDynamicContacts: Boolean,
    statusMessage: String?,
    needsNotificationPermission: Boolean,
    onOpenNotificationSettings: () -> Unit,
    needsBatteryUnrestricted: Boolean,
    onOpenBatterySettings: () -> Unit,
    needsFullScreenIntentApproval: Boolean,
    onGrantFullScreenIntent: () -> Unit,
    onSelectEmergency: (EmergencyType) -> Unit,
    onDialPhone: (String) -> Unit,
    onOpenOurVillageInfo: () -> Unit,
    onOpenSupportDialog: () -> Unit
) {
    val visibleDynamic = if (hasRemoteDynamicContacts) {
        dynamicContacts
    } else {
        DEFAULT_DYNAMIC_EMERGENCY_CONTACTS
    }
    val latestUpdatedMs = maxOf(
        contacts.updatedAtMs,
        visibleDynamic.maxOfOrNull { it.updatedAtMs } ?: 0L
    )
    val lastUpdatedFormatted = formatUpdatedTimestamp(latestUpdatedMs, isBn)
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 12.dp, vertical = 6.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        // 1. Location Address Pill + "আমাদের গ্রাম" Pill
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Surface(
                modifier = Modifier
                    .weight(1f)
                    .shadow(4.dp, RoundedCornerShape(24.dp)),
                shape = RoundedCornerShape(24.dp),
                color = SagePillBg,
                border = BorderStroke(1.dp, Color.White.copy(alpha = 0.9f))
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 9.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.LocationOn,
                        contentDescription = null,
                        tint = ForestGreenDark,
                        modifier = Modifier.size(24.dp)
                    )
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = if (isBn) "মদন মোহন পুর, শোল্লা ইউনিয়ন" else "Madan Mohan Pur, Sholla Union",
                            fontSize = 12.5.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF0F172A),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = if (isBn) "নবাবগঞ্জ, ঢাকা, বাংলাদেশ" else "Nawabganj, Dhaka, Bangladesh",
                            fontSize = 11.5.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFF1E293B),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }
            }

            Surface(
                modifier = Modifier
                    .widthIn(min = 84.dp)
                    .shadow(4.dp, RoundedCornerShape(22.dp))
                    .clickable(onClick = onOpenOurVillageInfo),
                shape = RoundedCornerShape(22.dp),
                color = SagePillBg,
                border = BorderStroke(1.dp, Color.White.copy(alpha = 0.9f))
            ) {
                Column(
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Icon(
                        imageVector = Icons.Default.Home,
                        contentDescription = null,
                        tint = ForestGreenDark,
                        modifier = Modifier.size(20.dp)
                    )
                    Text(
                        text = if (isBn) "আমাদের\nগ্রাম" else "Our\nVillage",
                        fontSize = 10.5.sp,
                        lineHeight = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF0F172A),
                        textAlign = TextAlign.Center
                    )
                }
            }
        }

        if (needsNotificationPermission) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable(onClick = onOpenNotificationSettings),
                shape = RoundedCornerShape(14.dp),
                color = Color(0xFFFEF2F2),
                border = BorderStroke(1.dp, Color(0xFFDC2626))
            ) {
                Text(
                    text = if (isBn) {
                        "জরুরি পুশ অ্যালার্ম পেতে নোটিফিকেশন অনুমতি চালু করুন (ট্যাপ করুন)"
                    } else {
                        "Notifications are disabled — Tap to enable Emergency Push Alerts"
                    },
                    color = Color(0xFF991B1B),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)
                )
            }
        }

        if (needsBatteryUnrestricted) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable(onClick = onOpenBatterySettings),
                shape = RoundedCornerShape(14.dp),
                color = Color(0xFFFEF3C7),
                border = BorderStroke(1.dp, Color(0xFFD97706))
            ) {
                Text(
                    text = if (isBn) {
                        "অ্যাপ বন্ধ থাকলেও অ্যালার্ম পেতে ব্যাটারি Unrestricted করুন (ট্যাপ করুন)"
                    } else {
                        "Set Battery to Unrestricted for closed-app & lock-screen alarms (Tap)"
                    },
                    color = Color(0xFF92400E),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)
                )
            }
        }

        if (needsFullScreenIntentApproval) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable(onClick = onGrantFullScreenIntent),
                shape = RoundedCornerShape(14.dp),
                color = Color(0xFFFEF3C7),
                border = BorderStroke(1.dp, Color(0xFFD97706))
            ) {
                Text(
                    text = if (isBn) {
                        "লক-স্ক্রিন অ্যালার্ম অনুমতি চালু করুন (ট্যাপ করুন)"
                    } else {
                        "Tap to enable Lock-Screen Alarm Permission in Settings"
                    },
                    color = Color(0xFF92400E),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)
                )
            }
        }

        if (!statusMessage.isNullOrBlank()) {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                color = Color(0xFFECFDF5),
                border = BorderStroke(1.dp, Color(0xFF059669))
            ) {
                Text(
                    text = statusMessage,
                    color = Color(0xFF065F46),
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Bold,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)
                )
            }
        }

        // 2. Red Emergency Alert Banner Pill ("জরুরি সতর্কতা") with side alarm rays
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center
        ) {
            AlarmSideRays(isLeft = true)
            Spacer(Modifier.width(4.dp))
            Box(
                modifier = Modifier
                    .weight(1f)
                    .shadow(6.dp, RoundedCornerShape(50))
                    .clip(RoundedCornerShape(50))
                    .background(
                        Brush.verticalGradient(
                            colors = listOf(Color(0xFFEF4444), Color(0xFFB91C1C))
                        )
                    )
                    .border(2.dp, Color.White, RoundedCornerShape(50))
                    .padding(horizontal = 14.dp, vertical = 7.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.Center
                ) {
                    Image(
                        painter = painterResource(id = R.drawable.ic_alert_siren),
                        contentDescription = null,
                        modifier = Modifier.size(34.dp)
                    )
                    Spacer(Modifier.width(8.dp))
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(
                            text = if (isBn) "জরুরি সতর্কতা" else "Emergency Alert",
                            color = Color.White,
                            fontSize = 19.sp,
                            fontWeight = FontWeight.ExtraBold,
                            maxLines = 1
                        )
                        Text(
                            text = if (isBn) "একটি বাটন চাপুন, সবাইকে জানান" else "Tap one button to alert all",
                            color = Color.White.copy(alpha = 0.96f),
                            fontSize = 11.5.sp,
                            fontWeight = FontWeight.SemiBold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }
            }
            Spacer(Modifier.width(4.dp))
            AlarmSideRays(isLeft = false)
        }

        // 3. Three Large Side-by-Side Emergency Buttons (No Text Writing)
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            EmergencyGridCard(
                title = if (isBn) "চোর / ডাকাত" else "Theft /\nRobbery",
                iconRes = R.drawable.ic_btn_theft,
                topColor = Color(0xFFEF2323),
                bottomColor = Color(0xFFB91C1C),
                enabled = profile.isActive,
                onClick = { onSelectEmergency(EmergencyType.THEFT_ROBBERY) },
                modifier = Modifier.weight(1f)
            )
            EmergencyGridCard(
                title = if (isBn) "আগুন" else "Fire",
                iconRes = R.drawable.ic_btn_fire,
                topColor = Color(0xFFFB923C),
                bottomColor = Color(0xFFEA580C),
                enabled = profile.isActive,
                onClick = { onSelectEmergency(EmergencyType.FIRE) },
                modifier = Modifier.weight(1f)
            )
            EmergencyGridCard(
                title = if (isBn) "অসুস্থ /\nঅন্যান্য" else "Medical /\nOther",
                iconRes = R.drawable.ic_btn_medical,
                topColor = Color(0xFF0EA5E9),
                bottomColor = Color(0xFF1D4ED8),
                enabled = profile.isActive,
                onClick = { onSelectEmergency(EmergencyType.MEDICAL_OTHER) },
                modifier = Modifier.weight(1f)
            )
        }

        // 4. Emergency Contacts Section ("জরুরি যোগাযোগ") with Vehicle Cards + Dial Buttons
        Box(modifier = Modifier.fillMaxWidth()) {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 18.dp),
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 5.dp)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(start = 6.dp, end = 6.dp, top = 26.dp, bottom = 12.dp),
                    verticalAlignment = Alignment.Bottom
                ) {
                    EmergencyHotlineColumn(
                        illustrationRes = R.drawable.ic_vehicle_fire_truck,
                        label = if (isBn) "ফায়ার সার্ভিস" else "Fire Service",
                        number = "102",
                        btnTopColor = Color(0xFFEF4444),
                        btnBottomColor = Color(0xFFB91C1C),
                        onCall = { onDialPhone("102") },
                        modifier = Modifier.weight(1f)
                    )
                    VerticalDivider(
                        modifier = Modifier
                            .height(106.dp)
                            .padding(vertical = 4.dp),
                        color = Color(0xFFCBD5E1)
                    )
                    EmergencyHotlineColumn(
                        illustrationRes = R.drawable.ic_vehicle_police_car,
                        label = if (isBn) "পুলিশ" else "Police",
                        number = "999",
                        btnTopColor = Color(0xFF2563EB),
                        btnBottomColor = Color(0xFF1E3A8A),
                        onCall = { onDialPhone("999") },
                        modifier = Modifier.weight(1f)
                    )
                    VerticalDivider(
                        modifier = Modifier
                            .height(106.dp)
                            .padding(vertical = 4.dp),
                        color = Color(0xFFCBD5E1)
                    )
                    EmergencyHotlineColumn(
                        illustrationRes = R.drawable.ic_vehicle_ambulance,
                        label = if (isBn) "অ্যাম্বুলেন্স" else "Ambulance",
                        number = "999",
                        btnTopColor = Color(0xFF22C55E),
                        btnBottomColor = Color(0xFF15803D),
                        onCall = { onDialPhone("999") },
                        modifier = Modifier.weight(1f)
                    )
                }
            }

            // Centered Green "জরুরি যোগাযোগ" Pill Header
            Surface(
                modifier = Modifier
                    .align(Alignment.TopCenter)
                    .shadow(4.dp, RoundedCornerShape(50)),
                shape = RoundedCornerShape(50),
                color = ForestGreenNav,
                border = BorderStroke(1.5.dp, Color.White)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 22.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.Call,
                        contentDescription = null,
                        tint = Color.White,
                        modifier = Modifier.size(18.dp)
                    )
                    Text(
                        text = if (isBn) "জরুরি যোগাযোগ" else "Emergency Contacts",
                        color = Color.White,
                        fontSize = 15.5.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }

        // 5. Local Emergency Info + App Support Split Card (With Direct Dial Tap!)
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(18.dp),
            colors = CardDefaults.cardColors(containerColor = SageInfoBg),
            elevation = CardDefaults.cardElevation(defaultElevation = 4.dp)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Left: Local Emergency Info
                Column(
                    modifier = Modifier.weight(1.45f),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Surface(
                        shape = RoundedCornerShape(50),
                        color = ForestGreenNav
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.LocationOn,
                                contentDescription = null,
                                tint = Color.White,
                                modifier = Modifier.size(14.dp)
                            )
                            Text(
                                text = if (isBn) "স্থানীয় জরুরি তথ্য" else "Local Emergency Info",
                                color = Color.White,
                                fontSize = 11.5.sp,
                                fontWeight = FontWeight.Bold,
                                maxLines = 1
                            )
                        }
                    }

                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Image(
                            painter = painterResource(id = R.drawable.ic_station_building),
                            contentDescription = null,
                            modifier = Modifier.size(44.dp)
                        )
                        Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                            visibleDynamic.take(4).forEach { item ->
                                val shortCat = contactCategoryShortLabel(item.category, isBn)
                                LocalDialLine(
                                    label = "$shortCat: ${item.phone}",
                                    onClick = { onDialPhone(item.phone) }
                                )
                            }
                            if (lastUpdatedFormatted.isNotBlank()) {
                                Text(
                                    text = if (isBn) {
                                        "আপডেট: $lastUpdatedFormatted"
                                    } else {
                                        "Updated: $lastUpdatedFormatted"
                                    },
                                    fontSize = 9.5.sp,
                                    color = Color(0xFF475569),
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }
                    }
                }

                VerticalDivider(
                    modifier = Modifier
                        .height(86.dp)
                        .padding(horizontal = 8.dp),
                    color = ForestGreenDark.copy(alpha = 0.45f)
                )

                // Right: App Support
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(12.dp))
                        .clickable(onClick = onOpenSupportDialog)
                        .padding(6.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.Settings,
                        contentDescription = null,
                        tint = Color(0xFF15803D),
                        modifier = Modifier.size(34.dp)
                    )
                    Text(
                        text = if (isBn) "অ্যাপ সাপোর্ট" else "App Support",
                        color = Color(0xFF0F172A),
                        fontSize = 12.5.sp,
                        fontWeight = FontWeight.ExtraBold,
                        textAlign = TextAlign.Center
                    )
                    Text(
                        text = if (isBn) "সহায়তা প্রয়োজন হলে ট্যাপ করুন" else "Tap for help & direct dial",
                        color = Color(0xFF334155),
                        fontSize = 10.sp,
                        lineHeight = 12.sp,
                        textAlign = TextAlign.Center
                    )
                }
            }
        }

        // 6. Live Dynamic Emergency Directory (Police, Fire, Ambulance, Hospital, Other)
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(18.dp),
            colors = CardDefaults.cardColors(containerColor = Color.White),
            elevation = CardDefaults.cardElevation(defaultElevation = 3.dp)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(12.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = if (isBn) "যাচাইকৃত জরুরি ডিরেক্টরি" else "Verified Emergency Directory",
                        fontSize = 14.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = ForestGreenDark
                    )
                    if (lastUpdatedFormatted.isNotBlank()) {
                        Text(
                            text = if (isBn) "হালনাগাদ: $lastUpdatedFormatted" else "Updated: $lastUpdatedFormatted",
                            fontSize = 10.sp,
                            color = Color(0xFF64748B)
                        )
                    }
                }
                visibleDynamic.forEach { item ->
                    val accent = contactCategoryAccentColor(item.category)
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        color = SageInfoBg
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 10.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                Text(
                                    text = contactCategoryFullLabel(item.category, isBn),
                                    fontSize = 10.5.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = accent
                                )
                                Text(
                                    text = item.name,
                                    fontSize = 12.5.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF0F172A)
                                )
                                Text(
                                    text = "${item.location} · ${item.phone}",
                                    fontSize = 11.5.sp,
                                    color = Color(0xFF334155),
                                    fontWeight = FontWeight.SemiBold
                                )
                            }
                            Button(
                                onClick = { onDialPhone(item.phone) },
                                colors = ButtonDefaults.buttonColors(containerColor = accent),
                                shape = RoundedCornerShape(50),
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                            ) {
                                Icon(Icons.Default.Call, contentDescription = null, modifier = Modifier.size(14.dp))
                                Spacer(Modifier.width(4.dp))
                                Text(
                                    text = if (isBn) "কল করুন" else "CALL NOW",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }
                }
            }
        }

        Spacer(Modifier.height(6.dp))
    }
}

@Composable
private fun LocalDialLine(
    label: String,
    onClick: () -> Unit
) {
    Row(
        modifier = Modifier
            .clip(RoundedCornerShape(6.dp))
            .clickable(onClick = onClick)
            .padding(vertical = 1.dp, horizontal = 2.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(4.dp)
    ) {
        Icon(
            imageVector = Icons.Default.Call,
            contentDescription = null,
            tint = ForestGreenDark,
            modifier = Modifier.size(12.dp)
        )
        Text(
            text = label,
            color = Color(0xFF0F172A),
            fontSize = 10.8.sp,
            fontWeight = FontWeight.Bold,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

@Composable
private fun AlarmSideRays(isLeft: Boolean) {
    Canvas(modifier = Modifier.size(width = 20.dp, height = 34.dp)) {
        val stroke = 2.5.dp.toPx()
        val color = Color(0xFFDC2626)
        if (isLeft) {
            drawLine(color, Offset(size.width, 4f), Offset(4f, 0f), strokeWidth = stroke, cap = StrokeCap.Round)
            drawLine(color, Offset(size.width, size.height / 2f), Offset(0f, size.height / 2f), strokeWidth = stroke, cap = StrokeCap.Round)
            drawLine(color, Offset(size.width, size.height - 4f), Offset(4f, size.height), strokeWidth = stroke, cap = StrokeCap.Round)
        } else {
            drawLine(color, Offset(0f, 4f), Offset(size.width - 4f, 0f), strokeWidth = stroke, cap = StrokeCap.Round)
            drawLine(color, Offset(0f, size.height / 2f), Offset(size.width, size.height / 2f), strokeWidth = stroke, cap = StrokeCap.Round)
            drawLine(color, Offset(0f, size.height - 4f), Offset(size.width - 4f, size.height), strokeWidth = stroke, cap = StrokeCap.Round)
        }
    }
}

@Composable
private fun EmergencyGridCard(
    title: String,
    iconRes: Int,
    topColor: Color,
    bottomColor: Color,
    enabled: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .height(172.dp)
            .shadow(6.dp, RoundedCornerShape(20.dp))
            .clip(RoundedCornerShape(20.dp))
            .background(
                Brush.verticalGradient(
                    colors = if (enabled) listOf(topColor, bottomColor) else listOf(Color(0xFF94A3B8), Color(0xFF64748B))
                )
            )
            .border(2.dp, Color.White, RoundedCornerShape(20.dp))
            .clickable(enabled = enabled, onClick = onClick)
            .padding(horizontal = 6.dp, vertical = 12.dp)
    ) {
        Column(
            modifier = Modifier.fillMaxSize(),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Image(
                painter = painterResource(id = iconRes),
                contentDescription = title,
                modifier = Modifier
                    .size(66.dp)
                    .shadow(3.dp, CircleShape)
            )

            Text(
                text = title,
                color = Color.White,
                fontSize = 13.5.sp,
                lineHeight = 16.sp,
                fontWeight = FontWeight.ExtraBold,
                textAlign = TextAlign.Center,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis
            )

            Surface(
                modifier = Modifier.size(26.dp),
                shape = CircleShape,
                color = Color.White
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(
                        imageVector = Icons.Default.ChevronRight,
                        contentDescription = null,
                        tint = bottomColor,
                        modifier = Modifier.size(20.dp)
                    )
                }
            }
        }
    }
}

@Composable
private fun EmergencyHotlineColumn(
    illustrationRes: Int,
    label: String,
    number: String,
    btnTopColor: Color,
    btnBottomColor: Color,
    onCall: () -> Unit,
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier.padding(horizontal = 4.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(5.dp)
    ) {
        Image(
            painter = painterResource(id = illustrationRes),
            contentDescription = label,
            modifier = Modifier
                .fillMaxWidth()
                .height(48.dp)
        )
        Text(
            text = label,
            fontSize = 12.sp,
            fontWeight = FontWeight.ExtraBold,
            color = Color(0xFF0F172A),
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            textAlign = TextAlign.Center
        )
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(38.dp)
                .shadow(3.dp, RoundedCornerShape(50))
                .clip(RoundedCornerShape(50))
                .background(Brush.verticalGradient(listOf(btnTopColor, btnBottomColor)))
                .clickable(onClick = onCall),
            contentAlignment = Alignment.Center
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                Icon(
                    imageVector = Icons.Default.Call,
                    contentDescription = null,
                    tint = Color.White,
                    modifier = Modifier.size(16.dp)
                )
                Text(
                    text = number,
                    color = Color.White,
                    fontSize = 17.sp,
                    fontWeight = FontWeight.ExtraBold
                )
            }
        }
    }
}

@Composable
fun MoreOptionsAndContactsScreen(
    isBn: Boolean,
    profile: MemberProfile,
    contacts: EmergencyContactsConfig,
    dynamicContacts: List<EmergencyContactItem>,
    hasRemoteDynamicContacts: Boolean,
    needsNotificationPermission: Boolean,
    onOpenNotificationSettings: () -> Unit,
    needsBatteryUnrestricted: Boolean,
    onOpenBatterySettings: () -> Unit,
    needsFullScreenIntentApproval: Boolean,
    onGrantFullScreenIntent: () -> Unit,
    onOpenAiAssistant: () -> Unit,
    onToggleLang: () -> Unit,
    onDialPhone: (String) -> Unit,
    onGoToProfile: () -> Unit,
    onSignOut: () -> Unit
) {
    val visibleDynamic = if (hasRemoteDynamicContacts) {
        dynamicContacts
    } else {
        DEFAULT_DYNAMIC_EMERGENCY_CONTACTS
    }
    val latestUpdatedMs = maxOf(
        contacts.updatedAtMs,
        visibleDynamic.maxOfOrNull { it.updatedAtMs } ?: 0L
    )
    val lastUpdatedFormatted = formatUpdatedTimestamp(latestUpdatedMs, isBn)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text(
            text = if (isBn) "আরও ও সরাসরি জরুরি ডায়াল" else "More & Direct Emergency Dial",
            fontSize = 20.sp,
            fontWeight = FontWeight.Bold,
            color = Color(0xFF0F172A)
        )

        // Menu Item: Gram Prohori AI Assistant
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .clickable(onClick = onOpenAiAssistant),
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = ForestGreenDark),
            elevation = CardDefaults.cardElevation(defaultElevation = 4.dp)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Surface(
                    modifier = Modifier.size(44.dp),
                    shape = CircleShape,
                    color = Color.White.copy(alpha = 0.16f)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            imageVector = Icons.Default.SupportAgent,
                            contentDescription = "Gram Prohori AI Assistant",
                            tint = GoldText,
                            modifier = Modifier.size(26.dp)
                        )
                    }
                }
                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                    Text(
                        text = "Gram Prohori AI Assistant",
                        color = Color.White,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 16.sp
                    )
                    Text(
                        text = if (isBn) {
                            "অ্যাপ সহায়তা, সমস্যা সমাধান ও কারিগরি রিপোর্ট (বাংলা / English)"
                        } else {
                            "App guide, error troubleshooting & technical issue report"
                        },
                        color = Color.White.copy(alpha = 0.9f),
                        fontSize = 12.sp
                    )
                }
                Icon(
                    imageVector = Icons.Default.ChevronRight,
                    contentDescription = null,
                    tint = Color.White
                )
            }
        }

        // Push Notification & Battery Optimization Readiness Card
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = Color.White)
        ) {
            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = if (isBn) "পুশ অ্যালার্ম ও ব্যাটারি অবস্থা" else "Push Alarm & Battery Readiness",
                    fontWeight = FontWeight.Bold,
                    color = ForestGreenDark,
                    fontSize = 14.sp
                )
                ReadinessStatusRow(
                    label = if (isBn) "নোটিফিকেশন অনুমতি" else "Notification Permission",
                    isReady = !needsNotificationPermission,
                    actionText = if (isBn) "চালু করুন" else "Enable",
                    onFix = onOpenNotificationSettings
                )
                ReadinessStatusRow(
                    label = if (isBn) "ব্যাটারি সীমাহীন (Unrestricted)" else "Battery Unrestricted Mode",
                    isReady = !needsBatteryUnrestricted,
                    actionText = if (isBn) "ঠিক করুন" else "Configure",
                    onFix = onOpenBatterySettings
                )
                ReadinessStatusRow(
                    label = if (isBn) "লক-স্ক্রিন অ্যালার্ম অনুমতি" else "Lock-Screen Full Alarm",
                    isReady = !needsFullScreenIntentApproval,
                    actionText = if (isBn) "চালু করুন" else "Allow",
                    onFix = onGrantFullScreenIntent
                )
            }
        }

        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = Color.White)
        ) {
            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(
                    text = if (isBn) "মদন মোহন পুর ঠিকানা" else "Madan Mohan Pur Address",
                    fontWeight = FontWeight.Bold,
                    color = ForestGreenDark,
                    fontSize = 14.sp
                )
                Text(
                    text = if (isBn) contacts.villageAddressBn else contacts.villageAddressEn,
                    fontSize = 13.sp,
                    color = Color(0xFF334155)
                )
                HorizontalDivider(modifier = Modifier.padding(vertical = 4.dp))
                Text(
                    text = "${profile.displayName} (${profile.village}, ${profile.ward})",
                    fontSize = 13.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = Color(0xFF0F172A)
                )
                OutlinedButton(onClick = onGoToProfile, modifier = Modifier.fillMaxWidth()) {
                    Text(if (isBn) "প্রোফাইল ও ফোন নম্বর দেখুন" else "View / Edit My Profile")
                }
            }
        }

        // Live Dynamic Direct Call Cards
        if (lastUpdatedFormatted.isNotBlank()) {
            Text(
                text = if (isBn) {
                    "জরুরি যোগাযোগ হালনাগাদ: $lastUpdatedFormatted"
                } else {
                    "Contacts last updated: $lastUpdatedFormatted"
                },
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold,
                color = ForestGreenDark
            )
        }
        visibleDynamic.forEach { item ->
            val itemUpdated = formatUpdatedTimestamp(item.updatedAtMs, isBn)
            DirectDialActionRowCard(
                badge = contactCategoryFullLabel(item.category, isBn),
                title = item.name,
                subtitle = if (itemUpdated.isNotBlank()) "${item.location} · $itemUpdated" else item.location,
                phone = item.phone,
                accentColor = contactCategoryAccentColor(item.category),
                callText = if (isBn) "কল করুন" else "CALL NOW",
                onCall = { onDialPhone(item.phone) }
            )
        }

        OutlinedButton(
            onClick = onToggleLang,
            modifier = Modifier.fillMaxWidth().height(48.dp)
        ) {
            Text(
                if (isBn) "Switch Language to English" else "ভাষা বাংলায় পরিবর্তন করুন",
                fontWeight = FontWeight.Bold
            )
        }

        Button(
            onClick = onSignOut,
            modifier = Modifier.fillMaxWidth().height(48.dp),
            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFB91C1C))
        ) {
            Text(if (isBn) "লগআউট করুন" else "Sign Out", fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
private fun ReadinessStatusRow(
    label: String,
    isReady: Boolean,
    actionText: String,
    onFix: () -> Unit
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Row(
            modifier = Modifier.weight(1f),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Icon(
                imageVector = if (isReady) Icons.Default.CheckCircle else Icons.Default.NotificationsActive,
                contentDescription = null,
                tint = if (isReady) Color(0xFF15803D) else Color(0xFFD97706),
                modifier = Modifier.size(18.dp)
            )
            Text(
                text = label,
                fontSize = 13.sp,
                color = Color(0xFF1E293B),
                fontWeight = FontWeight.Medium
            )
        }
        if (isReady) {
            Text(
                text = "OK",
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF15803D)
            )
        } else {
            OutlinedButton(
                onClick = onFix,
                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp)
            ) {
                Text(text = actionText, fontSize = 12.sp, fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
private fun DirectDialActionRowCard(
    badge: String,
    title: String,
    subtitle: String,
    phone: String,
    accentColor: Color,
    callText: String,
    onCall: () -> Unit
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(14.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(text = badge, fontWeight = FontWeight.Bold, fontSize = 11.sp, color = accentColor)
                Text(text = title, fontWeight = FontWeight.Bold, fontSize = 13.5.sp, color = Color(0xFF0F172A))
                Text(text = subtitle, fontSize = 11.5.sp, color = Color(0xFF475569))
                Text(text = phone, fontWeight = FontWeight.ExtraBold, fontSize = 16.sp, color = accentColor)
            }
            Button(
                onClick = onCall,
                colors = ButtonDefaults.buttonColors(containerColor = accentColor),
                shape = RoundedCornerShape(50)
            ) {
                Icon(Icons.Default.Call, contentDescription = null, modifier = Modifier.size(16.dp))
                Spacer(Modifier.width(4.dp))
                Text(text = callText, fontWeight = FontWeight.Bold, fontSize = 12.sp)
            }
        }
    }
}

fun formatUpdatedTimestamp(updatedAtMs: Long, isBn: Boolean): String {
    if (updatedAtMs <= 0L) return ""
    return runCatching {
        val locale = if (isBn) Locale("bn", "BD") else Locale.US
        SimpleDateFormat("dd MMM yyyy, hh:mm a", locale).format(Date(updatedAtMs))
    }.getOrDefault("")
}

fun contactCategoryShortLabel(category: EmergencyContactCategory, isBn: Boolean): String = when (category) {
    EmergencyContactCategory.POLICE_STATION -> if (isBn) "থানা" else "Police"
    EmergencyContactCategory.FIRE_SERVICE -> if (isBn) "ফায়ার" else "Fire"
    EmergencyContactCategory.AMBULANCE -> if (isBn) "অ্যাম্বুলেন্স" else "Ambulance"
    EmergencyContactCategory.HOSPITAL -> if (isBn) "হাসপাতাল" else "Hospital"
    EmergencyContactCategory.OTHER -> if (isBn) "অন্যান্য" else "Other"
}

fun contactCategoryFullLabel(category: EmergencyContactCategory, isBn: Boolean): String = when (category) {
    EmergencyContactCategory.POLICE_STATION -> if (isBn) "থানা / পুলিশ" else "Police Station"
    EmergencyContactCategory.FIRE_SERVICE -> if (isBn) "ফায়ার সার্ভিস" else "Fire Service"
    EmergencyContactCategory.AMBULANCE -> if (isBn) "অ্যাম্বুলেন্স" else "Ambulance"
    EmergencyContactCategory.HOSPITAL -> if (isBn) "হাসপাতাল" else "Hospital"
    EmergencyContactCategory.OTHER -> if (isBn) "অন্যান্য জরুরি" else "Other Emergency"
}

fun contactCategoryAccentColor(category: EmergencyContactCategory): Color = when (category) {
    EmergencyContactCategory.POLICE_STATION -> Color(0xFF1D4ED8)
    EmergencyContactCategory.FIRE_SERVICE -> Color(0xFFB91C1C)
    EmergencyContactCategory.AMBULANCE -> Color(0xFF0F766E)
    EmergencyContactCategory.HOSPITAL -> Color(0xFF15803D)
    EmergencyContactCategory.OTHER -> Color(0xFFB45309)
}
