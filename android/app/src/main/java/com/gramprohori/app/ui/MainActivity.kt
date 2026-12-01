package com.gramprohori.app.ui

import android.Manifest
import android.annotation.SuppressLint
import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.appcompat.app.AppCompatDelegate
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.LocalHospital
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import androidx.core.os.LocaleListCompat
import com.google.android.gms.auth.api.signin.GoogleSignIn
import com.google.android.gms.auth.api.signin.GoogleSignInOptions
import com.google.android.gms.common.api.ApiException
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority
import com.google.firebase.Firebase
import com.google.firebase.auth.GoogleAuthProvider
import com.google.firebase.auth.auth
import com.gramprohori.app.GramProhoriApp
import com.gramprohori.app.data.GramProhoriRepository
import com.gramprohori.app.model.EmergencyAlert
import com.gramprohori.app.model.EmergencyType
import com.gramprohori.app.model.MemberProfile
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await

class MainActivity : AppCompatActivity() {

    private val repository = GramProhoriRepository()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        setContent {
            MaterialTheme {
                GramProhoriRootScreen(repository = repository)
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun GramProhoriRootScreen(repository: GramProhoriRepository) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val auth = remember { Firebase.auth }

    var lang by remember { mutableStateOf("bn") }
    var firebaseUser by remember { mutableStateOf(auth.currentUser) }
    var profile by remember { mutableStateOf<MemberProfile?>(null) }
    var loadingProfile by remember { mutableStateOf(false) }
    var alerts by remember { mutableStateOf<List<EmergencyAlert>>(emptyList()) }
    var selectedTab by remember { mutableIntStateOf(0) }
    var pendingEmergency by remember { mutableStateOf<EmergencyType?>(null) }
    var statusMessage by remember { mutableStateOf<String?>(null) }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    val permissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { }

    LaunchedEffect(Unit) {
        val perms = mutableListOf(
            Manifest.permission.ACCESS_FINE_LOCATION,
            Manifest.permission.ACCESS_COARSE_LOCATION
        )
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            perms.add(Manifest.permission.POST_NOTIFICATIONS)
        }
        permissionLauncher.launch(perms.toTypedArray())
    }

    LaunchedEffect(firebaseUser?.uid) {
        val user = firebaseUser
        if (user == null) {
            profile = null
            alerts = emptyList()
            return@LaunchedEffect
        }
        loadingProfile = true
        profile = repository.getMemberProfile(user.uid)
        if (profile != null) {
            lang = profile!!.preferredLang
            runCatching { repository.syncFcmToken(user.uid) }
        }
        loadingProfile = false
    }

    DisposableEffect(profile?.uid) {
        if (profile == null) {
            onDispose { }
        } else {
            val registration = repository.observeAlerts { next -> alerts = next }
            onDispose { registration.remove() }
        }
    }

    fun switchLanguage() {
        val next = if (lang == "bn") "en" else "bn"
        lang = next
        AppCompatDelegate.setApplicationLocales(LocaleListCompat.forLanguageTags(next))
    }

    val isBn = lang == "bn"
    val appTitle = if (isBn) "গ্রাম প্রহরী" else "Gram Prohori"
    val isStrictSuperAdmin =
        profile?.isSuperAdmin == true &&
        firebaseUser?.isEmailVerified == true &&
        firebaseUser?.email?.equals(GramProhoriApp.SUPER_ADMIN_EMAIL, ignoreCase = true) == true

    val needsFullScreenIntentApproval = remember(profile?.uid) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            !nm.canUseFullScreenIntent()
        } else {
            false
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(appTitle, fontWeight = FontWeight.Bold) },
                actions = {
                    TextButton(onClick = { switchLanguage() }) {
                        Text(if (isBn) "English" else "বাংলা", fontWeight = FontWeight.SemiBold)
                    }
                    if (firebaseUser != null) {
                        TextButton(onClick = {
                            repository.signOut()
                            firebaseUser = null
                            selectedTab = 0
                        }) {
                            Text(if (isBn) "লগআউট" else "Sign Out")
                        }
                    }
                }
            )
        },
        bottomBar = {
            if (profile != null) {
                NavigationBar {
                    NavigationBarItem(
                        selected = selectedTab == 0,
                        onClick = { selectedTab = 0 },
                        icon = { Icon(Icons.Default.Warning, contentDescription = null) },
                        label = { Text(if (isBn) "জরুরি" else "Emergency") }
                    )
                    NavigationBarItem(
                        selected = selectedTab == 1,
                        onClick = { selectedTab = 1 },
                        icon = { Icon(Icons.Default.LocalHospital, contentDescription = null) },
                        label = { Text(if (isBn) "সতর্কতা" else "Alerts") }
                    )
                    if (isStrictSuperAdmin) {
                        NavigationBarItem(
                            selected = selectedTab == 2,
                            onClick = { selectedTab = 2 },
                            icon = { Icon(Icons.Default.AdminPanelSettings, contentDescription = null) },
                            label = { Text(if (isBn) "অ্যাডমিন" else "Admin") }
                        )
                    }
                }
            }
        }
    ) { padding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color(0xFFFAFAF9))
                .padding(padding)
                .padding(16.dp)
        ) {
            when {
                firebaseUser == null -> {
                    GoogleSignInScreen(
                        isBn = isBn,
                        errorMessage = errorMessage,
                        onSignedIn = {
                            errorMessage = null
                            firebaseUser = auth.currentUser
                        },
                        onError = { errorMessage = it }
                    )
                }

                loadingProfile -> {
                    CircularProgressIndicator(modifier = Modifier.align(Alignment.Center))
                }

                profile == null -> {
                    RegistrationScreen(
                        isBn = isBn,
                        defaultName = firebaseUser?.displayName.orEmpty(),
                        errorMessage = errorMessage,
                        onSubmit = { name, village, ward, phone ->
                            scope.launch {
                                errorMessage = null
                                runCatching {
                                    repository.registerMember(
                                        uid = firebaseUser!!.uid,
                                        email = firebaseUser?.email,
                                        displayName = name,
                                        village = village,
                                        ward = ward,
                                        phone = phone,
                                        preferredLang = lang
                                    )
                                    profile = repository.getMemberProfile(firebaseUser!!.uid)
                                }.onFailure {
                                    errorMessage = it.message
                                }
                            }
                        }
                    )
                }

                selectedTab == 0 -> {
                    EmergencyButtonsScreen(
                        isBn = isBn,
                        profile = profile!!,
                        statusMessage = statusMessage,
                        needsFullScreenIntentApproval = needsFullScreenIntentApproval,
                        onGrantFullScreenIntent = {
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
                                val intent = Intent(
                                    Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT,
                                    Uri.parse("package:${context.packageName}")
                                )
                                context.startActivity(intent)
                            }
                        },
                        onSelectType = { pendingEmergency = it }
                    )
                }

                selectedTab == 1 -> {
                    AlertsListScreen(
                        isBn = isBn,
                        alerts = alerts,
                        currentProfile = profile!!,
                        isStrictSuperAdmin = isStrictSuperAdmin,
                        onResolve = { alertId ->
                            scope.launch {
                                repository.resolveAlert(alertId, profile!!.uid)
                            }
                        },
                        onDelete = { alertId ->
                            scope.launch {
                                repository.deleteAlertByAdmin(alertId)
                            }
                        }
                    )
                }

                selectedTab == 2 && isStrictSuperAdmin -> {
                    SuperAdminScreen(
                        isBn = isBn,
                        currentAdminUid = profile!!.uid,
                        repository = repository
                    )
                }
            }

            if (pendingEmergency != null && profile != null) {
                val type = pendingEmergency!!
                AlertDialog(
                    onDismissRequest = { pendingEmergency = null },
                    title = {
                        Text(
                            text = if (isBn) "জরুরি সতর্কতা নিশ্চিত করুন" else "Confirm Emergency Alert",
                            fontWeight = FontWeight.Bold
                        )
                    },
                    text = {
                        Text(
                            text = "${emergencyLabel(type, isBn)}\n${profile!!.village}, ${profile!!.ward}"
                        )
                    },
                    confirmButton = {
                        Button(
                            onClick = {
                                val selected = type
                                pendingEmergency = null
                                scope.launch {
                                    val (lat, lng, acc, hasFix) = fetchDeviceGps(context)
                                    runCatching {
                                        repository.sendZeroTextEmergencyAlert(
                                            profile = profile!!,
                                            type = selected,
                                            latitude = lat,
                                            longitude = lng,
                                            accuracyMeters = acc,
                                            hasGpsFix = hasFix
                                        )
                                        statusMessage = if (isBn) {
                                            "সতর্কতা সকল সদস্যের কাছে পাঠানো হয়েছে।"
                                        } else {
                                            "Emergency alert broadcast to all members."
                                        }
                                    }.onFailure {
                                        statusMessage = it.message
                                    }
                                }
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFB91C1C))
                        ) {
                            Text(if (isBn) "এখনই পাঠান" else "Send Now")
                        }
                    },
                    dismissButton = {
                        TextButton(onClick = { pendingEmergency = null }) {
                            Text(if (isBn) "বাতিল" else "Cancel")
                        }
                    }
                )
            }
        }
    }
}

@Composable
private fun GoogleSignInScreen(
    isBn: Boolean,
    errorMessage: String?,
    onSignedIn: () -> Unit,
    onError: (String) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    val launcher = rememberLauncherForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        val task = GoogleSignIn.getSignedInAccountFromIntent(result.data)
        scope.launch {
            try {
                val account = task.getResult(ApiException::class.java)
                val credential = GoogleAuthProvider.getCredential(account.idToken, null)
                Firebase.auth.signInWithCredential(credential).await()
                onSignedIn()
            } catch (e: Exception) {
                onError(e.message ?: "Google Sign-In failed")
            }
        }
    }

    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.Start
    ) {
        Text(
            text = if (isBn) "গ্রাম প্রহরী" else "Gram Prohori",
            fontSize = 32.sp,
            fontWeight = FontWeight.Bold
        )
        Spacer(Modifier.height(8.dp))
        Text(
            text = if (isBn) {
                "বাংলাদেশের গ্রামের জন্য এক-ট্যাপ জরুরি সতর্কতা অ্যাপ। সদস্যদের ফোন নম্বর সাধারণ সদস্যদের কাছে গোপন থাকে।"
            } else {
                "One-tap rural community emergency alert app for Bangladesh. Member phone numbers stay hidden from ordinary members."
            },
            fontSize = 15.sp,
            color = Color(0xFF475569)
        )
        if (!errorMessage.isNullOrBlank()) {
            Spacer(Modifier.height(12.dp))
            Text(text = errorMessage, color = Color(0xFFB91C1C), fontSize = 13.sp)
        }
        Spacer(Modifier.height(24.dp))
        Button(
            onClick = {
                val webClientId = context.resources.getIdentifier(
                    "default_web_client_id",
                    "string",
                    context.packageName
                )
                val gsoBuilder = GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
                    .requestEmail()
                if (webClientId != 0) {
                    gsoBuilder.requestIdToken(context.getString(webClientId))
                }
                val client = GoogleSignIn.getClient(context, gsoBuilder.build())
                launcher.launch(client.signInIntent)
            },
            modifier = Modifier.fillMaxWidth().height(54.dp),
            shape = RoundedCornerShape(14.dp),
            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0F172A))
        ) {
            Text(
                text = if (isBn) "গুগল দিয়ে লগইন করুন" else "Sign in with Google",
                fontWeight = FontWeight.Bold
            )
        }
    }
}

@Composable
private fun RegistrationScreen(
    isBn: Boolean,
    defaultName: String,
    errorMessage: String?,
    onSubmit: (String, String, String, String) -> Unit
) {
    var name by remember { mutableStateOf(defaultName) }
    var village by remember { mutableStateOf("") }
    var ward by remember { mutableStateOf("") }
    var phone by remember { mutableStateOf("") }

    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(
            text = if (isBn) "সদস্য নিবন্ধন সম্পন্ন করুন" else "Complete Member Registration",
            fontSize = 22.sp,
            fontWeight = FontWeight.Bold
        )
        if (!errorMessage.isNullOrBlank()) {
            Text(text = errorMessage, color = Color(0xFFB91C1C), fontSize = 13.sp)
        }
        OutlinedTextField(
            value = name,
            onValueChange = { name = it },
            label = { Text(if (isBn) "পূর্ণ নাম" else "Full Name") },
            modifier = Modifier.fillMaxWidth()
        )
        OutlinedTextField(
            value = village,
            onValueChange = { village = it },
            label = { Text(if (isBn) "গ্রাম / পাড়া" else "Village / Para") },
            modifier = Modifier.fillMaxWidth()
        )
        OutlinedTextField(
            value = ward,
            onValueChange = { ward = it },
            label = { Text(if (isBn) "ওয়ার্ড / ইউনিয়ন" else "Ward / Union") },
            modifier = Modifier.fillMaxWidth()
        )
        OutlinedTextField(
            value = phone,
            onValueChange = { phone = it },
            label = { Text(if (isBn) "মোবাইল নম্বর (শুধু অ্যাডমিন দেখবেন)" else "Mobile Number (Admin Only)") },
            modifier = Modifier.fillMaxWidth()
        )
        Button(
            onClick = { onSubmit(name, village, ward, phone) },
            modifier = Modifier.fillMaxWidth().height(52.dp),
            shape = RoundedCornerShape(14.dp)
        ) {
            Text(if (isBn) "নিবন্ধন সংরক্ষণ করুন" else "Save Registration", fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
private fun EmergencyButtonsScreen(
    isBn: Boolean,
    profile: MemberProfile,
    statusMessage: String?,
    needsFullScreenIntentApproval: Boolean,
    onGrantFullScreenIntent: () -> Unit,
    onSelectType: (EmergencyType) -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Text(
            text = if (isBn) "জরুরি সতর্কতা পাঠান (কোনো লেখা ছাড়া)" else "Send Emergency Alert (Zero Text)",
            fontSize = 20.sp,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = "${profile.village}, ${profile.ward}",
            fontSize = 14.sp,
            color = Color(0xFF475569)
        )

        if (needsFullScreenIntentApproval) {
            OutlinedButton(onClick = onGrantFullScreenIntent, modifier = Modifier.fillMaxWidth()) {
                Text(
                    text = if (isBn) {
                        "লক-স্ক্রিন অ্যালার্ম অনুমতি চালু করুন (সেটিংস)"
                    } else {
                        "Enable Lock-Screen Alarm Permission (Settings)"
                    }
                )
            }
        }

        if (!profile.isActive) {
            Text(
                text = if (isBn) "আপনার অ্যাকাউন্ট স্থগিত করা হয়েছে।" else "Your account is suspended.",
                color = Color(0xFFB91C1C),
                fontWeight = FontWeight.Bold
            )
        }

        if (statusMessage != null) {
            Text(text = statusMessage, color = Color(0xFF047857), fontWeight = FontWeight.SemiBold)
        }

        EmergencyActionCard(
            title = if (isBn) "চোর / ডাকাত" else "Theft / Robbery",
            subtitle = if (isBn) "সন্দেহজনক অনুপ্রবেশ বা ডাকাতি" else "Burglary or robbery alert",
            containerColor = Color(0xFFC2410C),
            enabled = profile.isActive,
            onClick = { onSelectType(EmergencyType.THEFT_ROBBERY) }
        )

        EmergencyActionCard(
            title = if (isBn) "আগুন" else "Fire",
            subtitle = if (isBn) "অগ্নিকাণ্ড — জরুরি সহায়তা প্রয়োজন" else "Active fire — immediate help needed",
            containerColor = Color(0xFFB91C1C),
            enabled = profile.isActive,
            onClick = { onSelectType(EmergencyType.FIRE) }
        )

        EmergencyActionCard(
            title = if (isBn) "অসুস্থ / অন্যান্য" else "Medical / Other",
            subtitle = if (isBn) "জরুরি চিকিৎসা বা অন্যান্য বিপদ" else "Critical illness, accident, or other crisis",
            containerColor = Color(0xFF0F766E),
            enabled = profile.isActive,
            onClick = { onSelectType(EmergencyType.MEDICAL_OTHER) }
        )
    }
}

@Composable
private fun EmergencyActionCard(
    title: String,
    subtitle: String,
    containerColor: Color,
    enabled: Boolean,
    onClick: () -> Unit
) {
    Button(
        onClick = onClick,
        enabled = enabled,
        modifier = Modifier.fillMaxWidth().height(110.dp),
        shape = RoundedCornerShape(18.dp),
        colors = ButtonDefaults.buttonColors(containerColor = containerColor)
    ) {
        Column(
            modifier = Modifier.fillMaxWidth(),
            horizontalAlignment = Alignment.Start,
            verticalArrangement = Arrangement.Center
        ) {
            Text(text = title, fontSize = 24.sp, fontWeight = FontWeight.Bold, color = Color.White)
            Spacer(Modifier.height(4.dp))
            Text(text = subtitle, fontSize = 13.sp, color = Color.White.copy(alpha = 0.9f))
        }
    }
}

@Composable
private fun AlertsListScreen(
    isBn: Boolean,
    alerts: List<EmergencyAlert>,
    currentProfile: MemberProfile,
    isStrictSuperAdmin: Boolean,
    onResolve: (String) -> Unit,
    onDelete: (String) -> Unit
) {
    val context = LocalContext.current
    LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        items(alerts, key = { it.id }) { alert ->
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(
                        text = emergencyLabel(alert.type, isBn),
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        color = if (alert.status == "active") Color(0xFFB91C1C) else Color(0xFF0F172A)
                    )
                    Text(
                        text = "${alert.village}, ${alert.ward} · ${alert.reporterName}",
                        fontSize = 14.sp,
                        color = Color(0xFF475569)
                    )
                    if (alert.hasGpsFix) {
                        TextButton(onClick = {
                            val uri = Uri.parse("geo:${alert.latitude},${alert.longitude}?q=${alert.latitude},${alert.longitude}")
                            context.startActivity(Intent(Intent.ACTION_VIEW, uri))
                        }) {
                            Text(if (isBn) "মানচিত্রে দেখুন" else "Open Map")
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        if (alert.status == "active" && (isStrictSuperAdmin || alert.reporterUid == currentProfile.uid)) {
                            OutlinedButton(onClick = { onResolve(alert.id) }) {
                                Text(if (isBn) "সমাধান চিহ্নিত করুন" else "Mark Resolved")
                            }
                        }
                        if (isStrictSuperAdmin) {
                            OutlinedButton(onClick = { onDelete(alert.id) }) {
                                Text(if (isBn) "মুছুন" else "Delete", color = Color(0xFFB91C1C))
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun SuperAdminScreen(
    isBn: Boolean,
    currentAdminUid: String,
    repository: GramProhoriRepository
) {
    val scope = rememberCoroutineScope()
    var members by remember { mutableStateOf<List<MemberProfile>>(emptyList()) }
    var confirmDelete by remember { mutableStateOf<MemberProfile?>(null) }

    fun reload() {
        scope.launch {
            runCatching { members = repository.fetchAllMembersWithPhonesForAdmin() }
        }
    }

    LaunchedEffect(Unit) { reload() }

    LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item {
            Text(
                text = if (isBn) "সুপার অ্যাডমিন ড্যাশবোর্ড" else "Super Admin Dashboard",
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold
            )
        }
        items(members, key = { it.uid }) { member ->
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White)
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(text = member.displayName, fontWeight = FontWeight.Bold, fontSize = 16.sp)
                    Text(text = "${member.village}, ${member.ward}", fontSize = 13.sp, color = Color(0xFF475569))
                    Text(
                        text = "${if (isBn) "ফোন" else "Phone"}: ${member.phone ?: "-"}",
                        fontSize = 13.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                    if (member.uid != currentAdminUid) {
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            OutlinedButton(onClick = {
                                scope.launch {
                                    val next = if (member.isActive) "suspended" else "active"
                                    repository.setMemberStatusByAdmin(member.uid, next)
                                    reload()
                                }
                            }) {
                                Text(
                                    if (member.isActive) {
                                        if (isBn) "স্থগিত" else "Suspend"
                                    } else {
                                        if (isBn) "সক্রিয়" else "Activate"
                                    }
                                )
                            }
                            Button(
                                onClick = { confirmDelete = member },
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFB91C1C))
                            ) {
                                Text(if (isBn) "মুছুন" else "Delete")
                            }
                        }
                    }
                }
            }
        }
    }

    if (confirmDelete != null) {
        val target = confirmDelete!!
        AlertDialog(
            onDismissRequest = { confirmDelete = null },
            title = { Text(if (isBn) "সদস্য মুছে ফেলবেন?" else "Delete Member?") },
            text = { Text("${target.displayName} (${target.village})") },
            confirmButton = {
                Button(
                    onClick = {
                        confirmDelete = null
                        scope.launch {
                            repository.deleteMemberByAdmin(target.uid)
                            reload()
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFB91C1C))
                ) {
                    Text(if (isBn) "মুছুন" else "Delete")
                }
            },
            dismissButton = {
                TextButton(onClick = { confirmDelete = null }) {
                    Text(if (isBn) "বাতিল" else "Cancel")
                }
            }
        )
    }
}

private fun emergencyLabel(type: EmergencyType, isBn: Boolean): String = when (type) {
    EmergencyType.THEFT_ROBBERY -> if (isBn) "চোর / ডাকাত" else "Theft / Robbery"
    EmergencyType.FIRE -> if (isBn) "আগুন" else "Fire"
    EmergencyType.MEDICAL_OTHER -> if (isBn) "অসুস্থ / অন্যান্য" else "Medical / Other"
}

@SuppressLint("MissingPermission")
private suspend fun fetchDeviceGps(context: Context): GpsResult {
    val fineGranted = ContextCompat.checkSelfPermission(
        context,
        Manifest.permission.ACCESS_FINE_LOCATION
    ) == PackageManager.PERMISSION_GRANTED
    val coarseGranted = ContextCompat.checkSelfPermission(
        context,
        Manifest.permission.ACCESS_COARSE_LOCATION
    ) == PackageManager.PERMISSION_GRANTED
    if (!fineGranted && !coarseGranted) {
        return GpsResult(0.0, 0.0, 0.0, false)
    }

    return runCatching {
        val client = LocationServices.getFusedLocationProviderClient(context)
        val loc = client.getCurrentLocation(Priority.PRIORITY_HIGH_ACCURACY, null).await()
            ?: client.lastLocation.await()
        if (loc != null) {
            GpsResult(loc.latitude, loc.longitude, loc.accuracy.toDouble(), true)
        } else {
            GpsResult(0.0, 0.0, 0.0, false)
        }
    }.getOrDefault(GpsResult(0.0, 0.0, 0.0, false))
}

private data class GpsResult(
    val latitude: Double,
    val longitude: Double,
    val accuracyMeters: Double,
    val hasGpsFix: Boolean
)
