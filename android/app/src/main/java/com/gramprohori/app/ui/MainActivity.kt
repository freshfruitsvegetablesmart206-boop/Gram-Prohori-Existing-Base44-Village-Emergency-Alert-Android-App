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
import android.os.PowerManager
import android.provider.Settings
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.appcompat.app.AppCompatDelegate
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.core.os.LocaleListCompat
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.core.view.WindowCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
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
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await

class MainActivity : AppCompatActivity() {

    private val repository = GramProhoriRepository()

    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)

        @Suppress("DEPRECATION")
        window.statusBarColor = android.graphics.Color.parseColor("#075E10")
        WindowCompat.getInsetsController(window, window.decorView).isAppearanceLightStatusBars = false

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
    var isEmailVerified by remember { mutableStateOf(auth.currentUser?.isEmailVerified == true) }
    var profile by remember { mutableStateOf<MemberProfile?>(null) }
    var loadingProfile by remember { mutableStateOf(false) }
    var alerts by remember { mutableStateOf<List<EmergencyAlert>>(emptyList()) }
    var emergencyContacts by remember { mutableStateOf(EmergencyContactsConfig()) }
    var dynamicContacts by remember { mutableStateOf<List<EmergencyContactItem>>(emptyList()) }
    var hasRemoteDynamicContacts by remember { mutableStateOf(false) }
    var selectedTab by remember { mutableIntStateOf(0) }
    var showAiAssistantScreen by remember { mutableStateOf(false) }
    var pendingEmergency by remember { mutableStateOf<EmergencyType?>(null) }
    var showOurVillageDialog by remember { mutableStateOf(false) }
    var showSupportDialog by remember { mutableStateOf(false) }
    var statusMessage by remember { mutableStateOf<String?>(null) }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    fun checkNotificationNeeded(): Boolean {
        val enabled = NotificationManagerCompat.from(context).areNotificationsEnabled()
        val granted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
        } else {
            true
        }
        return !enabled || !granted
    }

    fun checkBatteryNeeded(): Boolean {
        val pm = context.getSystemService(PowerManager::class.java) ?: return false
        return !pm.isIgnoringBatteryOptimizations(context.packageName)
    }

    fun checkFullScreenIntentNeeded(): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            return false
        }
        val nm = context.getSystemService(NotificationManager::class.java) ?: return false
        return !nm.canUseFullScreenIntent()
    }

    var needsNotificationPermission by remember { mutableStateOf(checkNotificationNeeded()) }
    var needsBatteryUnrestricted by remember { mutableStateOf(checkBatteryNeeded()) }
    var needsFullScreenIntentApproval by remember { mutableStateOf(checkFullScreenIntentNeeded()) }

    fun refreshDeviceReadiness() {
        needsNotificationPermission = checkNotificationNeeded()
        needsBatteryUnrestricted = checkBatteryNeeded()
        needsFullScreenIntentApproval = checkFullScreenIntentNeeded()
    }

    val lifecycleOwner = LocalLifecycleOwner.current
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) {
                refreshDeviceReadiness()
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    val permissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) {
        refreshDeviceReadiness()
    }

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

    // Observe own member profile live + sync backend custom claims
    DisposableEffect(firebaseUser?.uid, isEmailVerified) {
        val user = firebaseUser
        if (user == null || !isEmailVerified) {
            profile = null
            alerts = emptyList()
            scope.launch { runCatching { com.google.firebase.messaging.FirebaseMessaging.getInstance().unsubscribeFromTopic("gram_prohori_active").await() } }
            onDispose { }
        } else {
            loadingProfile = true
            scope.launch { runCatching { repository.syncSuperAdminClaim() } }
            val reg = repository.observeOwnProfile(user.uid) { nextProfile ->
                profile = nextProfile
                if (nextProfile != null) {
                    lang = nextProfile.preferredLang
                    if (nextProfile.isActive) {
                        scope.launch { runCatching { repository.syncFcmToken(user.uid) } }
                    } else {
                        scope.launch { runCatching { com.google.firebase.messaging.FirebaseMessaging.getInstance().unsubscribeFromTopic("gram_prohori_active").await() } }
                    }
                } else {
                    scope.launch { runCatching { com.google.firebase.messaging.FirebaseMessaging.getInstance().unsubscribeFromTopic("gram_prohori_active").await() } }
                }
                loadingProfile = false
            }
            onDispose { reg.remove() }
        }
    }

    // Observe emergency contacts & dynamic directory for all verified signed-in users
    DisposableEffect(firebaseUser?.uid, isEmailVerified) {
        if (firebaseUser == null || !isEmailVerified) {
            dynamicContacts = emptyList()
            hasRemoteDynamicContacts = false
            onDispose { }
        } else {
            val reg = repository.observeEmergencyContacts { emergencyContacts = it }
            val regList = repository.observeEmergencyContactsList { list, hasRemote ->
                dynamicContacts = list
                hasRemoteDynamicContacts = hasRemote
            }
            onDispose {
                reg.remove()
                regList.remove()
            }
        }
    }

    // Sync FCM token & subscribe alerts only when approved/active or Super Admin
    DisposableEffect(profile?.uid, profile?.status, isEmailVerified) {
        val current = profile
        if (current == null || !isEmailVerified || !current.isActive) {
            alerts = emptyList()
            onDispose { }
        } else {
            scope.launch { runCatching { repository.syncFcmToken(current.uid) } }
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
    val isStrictSuperAdmin =
        profile?.isSuperAdmin == true &&
        isEmailVerified &&
        firebaseUser?.email?.equals(GramProhoriApp.SUPER_ADMIN_EMAIL, ignoreCase = true) == true

    fun openPhoneDialer(phoneNumber: String) {
        val dialUri = Uri.parse("tel:${phoneNumber.trim()}")
        context.startActivity(Intent(Intent.ACTION_DIAL, dialUri))
    }

    fun openNotificationSettings() {
        val intent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).apply {
                putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
            }
        } else {
            Intent(
                Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                Uri.parse("package:${context.packageName}")
            )
        }
        runCatching { context.startActivity(intent) }
    }

    fun openBatterySettings() {
        val primary = Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)
        val fallback = Intent(
            Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
            Uri.parse("package:${context.packageName}")
        )
        runCatching { context.startActivity(primary) }.onFailure {
            runCatching { context.startActivity(fallback) }
        }
    }

    fun openFullScreenIntentSettings() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            val intent = Intent(
                Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT,
                Uri.parse("package:${context.packageName}")
            )
            runCatching { context.startActivity(intent) }
        }
    }

    fun performSignOut() {
        repository.signOut()
        firebaseUser = null
        isEmailVerified = false
        profile = null
        selectedTab = 0
        showAiAssistantScreen = false
    }

    val isMainDashboard = profile != null && isEmailVerified && profile!!.isActive
    val activeAlertsCount = alerts.count { it.status == "active" }

    Scaffold(
        topBar = {
            VillageCurvedHeader(
                isBn = isBn,
                onToggleLang = { switchLanguage() }
            )
        },
        bottomBar = {
            if (isMainDashboard) {
                VillageBottomNavigationBar(
                    isBn = isBn,
                    selectedTab = selectedTab,
                    isStrictSuperAdmin = isStrictSuperAdmin,
                    activeAlertsCount = activeAlertsCount,
                    onSelectTab = { nextTab ->
                        showAiAssistantScreen = false
                        if (nextTab == 3 && !isStrictSuperAdmin) {
                            selectedTab = 0
                        } else {
                            selectedTab = nextTab
                        }
                    }
                )
            }
        }
    ) { padding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color(0xFFF1F8EC))
                .padding(padding)
        ) {
            if (isMainDashboard && selectedTab == 0) {
                VillageSceneryBackground()
            }

            when {
                firebaseUser == null -> {
                    Box(modifier = Modifier.fillMaxSize().padding(16.dp)) {
                        AuthScreen(
                            isBn = isBn,
                            errorMessage = errorMessage,
                            repository = repository,
                            onSignedIn = {
                                errorMessage = null
                                firebaseUser = auth.currentUser
                                isEmailVerified = auth.currentUser?.isEmailVerified == true
                            },
                            onError = { errorMessage = it }
                        )
                    }
                }

                !isEmailVerified -> {
                    Box(modifier = Modifier.fillMaxSize().padding(16.dp)) {
                        EmailVerificationScreen(
                            isBn = isBn,
                            email = firebaseUser?.email.orEmpty(),
                            statusMessage = statusMessage,
                            errorMessage = errorMessage,
                            onResend = {
                                scope.launch {
                                    errorMessage = null
                                    runCatching { repository.sendEmailVerification() }
                                        .onSuccess {
                                            statusMessage = if (isBn) {
                                                "যাচাইকরণ ইমেইল পাঠানো হয়েছে। ইনবক্স পরীক্ষা করুন।"
                                            } else {
                                                "Verification email sent. Please check your inbox."
                                            }
                                        }
                                        .onFailure { errorMessage = it.message }
                                }
                            },
                            onRefresh = {
                                scope.launch {
                                    errorMessage = null
                                    runCatching { repository.reloadCurrentUser() }
                                        .onSuccess { verified ->
                                            isEmailVerified = verified
                                            if (!verified) {
                                                errorMessage = if (isBn) {
                                                    "ইমেইল এখনও যাচাই হয়নি।"
                                                } else {
                                                    "Email is not verified yet."
                                                }
                                            }
                                        }
                                        .onFailure { errorMessage = it.message }
                                }
                            },
                            onSignOut = { performSignOut() }
                        )
                    }
                }

                loadingProfile -> {
                    CircularProgressIndicator(modifier = Modifier.align(Alignment.Center))
                }

                profile == null -> {
                    Box(modifier = Modifier.fillMaxSize().padding(16.dp)) {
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
                            },
                            onSignOut = { performSignOut() }
                        )
                    }
                }

                profile!!.isPending -> {
                    Box(modifier = Modifier.fillMaxSize().padding(16.dp)) {
                        AccountGateScreen(
                            isBn = isBn,
                            title = if (isBn) "অ্যাডমিন অনুমোদনের অপেক্ষায়" else "Awaiting Super Admin Approval",
                            body = if (isBn) {
                                "আপনার নিবন্ধন জমা হয়েছে। সুপার অ্যাডমিন অনুমোদন করার পরই আপনি জরুরি সতর্কতা পাঠাতে ও পেতে পারবেন।"
                            } else {
                                "Your registration is submitted. Once the Super Admin approves your account, emergency buttons and push alerts will unlock automatically."
                            },
                            accentColor = Color(0xFFB45309),
                            onSignOut = { performSignOut() }
                        )
                    }
                }

                profile!!.isSuspended -> {
                    Box(modifier = Modifier.fillMaxSize().padding(16.dp)) {
                        AccountGateScreen(
                            isBn = isBn,
                            title = if (isBn) "অ্যাকাউন্ট স্থগিত করা হয়েছে" else "Account Suspended",
                            body = if (isBn) {
                                "সুপার অ্যাডমিন আপনার অ্যাকাউন্ট স্থগিত করেছেন। পুনরায় সক্রিয় করতে সুপার অ্যাডমিনের সাথে যোগাযোগ করুন।"
                            } else {
                                "Your account has been suspended by the Super Admin. Contact the Super Admin to restore access."
                            },
                            accentColor = Color(0xFFB91C1C),
                            onSignOut = { performSignOut() }
                        )
                    }
                }

                showAiAssistantScreen -> {
                    AiAssistantScreen(
                        isBn = isBn,
                        profile = profile!!,
                        isStrictSuperAdmin = isStrictSuperAdmin,
                        diagnosticsSummary = "androidSdk=${Build.VERSION.SDK_INT},notif=${!needsNotificationPermission},batteryUnrestricted=${!needsBatteryUnrestricted},fullScreen=${!needsFullScreenIntentApproval},status=${profile!!.status}",
                        repository = repository,
                        onBack = { showAiAssistantScreen = false }
                    )
                }

                selectedTab == 0 -> {
                    VillageHomeDashboard(
                        isBn = isBn,
                        profile = profile!!,
                        contacts = emergencyContacts,
                        dynamicContacts = dynamicContacts,
                        hasRemoteDynamicContacts = hasRemoteDynamicContacts,
                        statusMessage = statusMessage,
                        needsNotificationPermission = needsNotificationPermission,
                        onOpenNotificationSettings = { openNotificationSettings() },
                        needsBatteryUnrestricted = needsBatteryUnrestricted,
                        onOpenBatterySettings = { openBatterySettings() },
                        needsFullScreenIntentApproval = needsFullScreenIntentApproval,
                        onGrantFullScreenIntent = { openFullScreenIntentSettings() },
                        onSelectEmergency = { pendingEmergency = it },
                        onDialPhone = { openPhoneDialer(it) },
                        onOpenOurVillageInfo = { showOurVillageDialog = true },
                        onOpenSupportDialog = { showSupportDialog = true }
                    )
                }

                selectedTab == 1 -> {
                    Box(modifier = Modifier.fillMaxSize().padding(16.dp)) {
                        ProfileScreen(
                            isBn = isBn,
                            profile = profile!!,
                            email = firebaseUser?.email.orEmpty(),
                            repository = repository,
                            onSaved = {
                                scope.launch {
                                    profile = repository.getMemberProfile(profile!!.uid)
                                }
                            }
                        )
                    }
                }

                selectedTab == 2 -> {
                    Box(modifier = Modifier.fillMaxSize().padding(16.dp)) {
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
                }

                selectedTab == 3 && isStrictSuperAdmin -> {
                    Box(modifier = Modifier.fillMaxSize().padding(16.dp)) {
                        SuperAdminScreen(
                            isBn = isBn,
                            currentAdminUid = profile!!.uid,
                            repository = repository
                        )
                    }
                }

                else -> {
                    MoreOptionsAndContactsScreen(
                        isBn = isBn,
                        profile = profile!!,
                        contacts = emergencyContacts,
                        dynamicContacts = dynamicContacts,
                        hasRemoteDynamicContacts = hasRemoteDynamicContacts,
                        needsNotificationPermission = needsNotificationPermission,
                        onOpenNotificationSettings = { openNotificationSettings() },
                        needsBatteryUnrestricted = needsBatteryUnrestricted,
                        onOpenBatterySettings = { openBatterySettings() },
                        needsFullScreenIntentApproval = needsFullScreenIntentApproval,
                        onGrantFullScreenIntent = { openFullScreenIntentSettings() },
                        onOpenAiAssistant = { showAiAssistantScreen = true },
                        onToggleLang = { switchLanguage() },
                        onDialPhone = { openPhoneDialer(it) },
                        onGoToProfile = { selectedTab = 1 },
                        onSignOut = { performSignOut() }
                    )
                }
            }

            if (pendingEmergency != null && profile != null && profile!!.isActive) {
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
                                        val pushQueued = repository.sendZeroTextEmergencyAlert(
                                            profile = profile!!,
                                            type = selected,
                                            latitude = lat,
                                            longitude = lng,
                                            accuracyMeters = acc,
                                            hasGpsFix = hasFix
                                        )
                                        statusMessage = if (pushQueued) {
                                            if (isBn) "জরুরি সতর্কতা Push সার্ভারে পাঠানো হয়েছে। সব ফোনে পৌঁছেছে কি না পরীক্ষা করুন।"
                                            else "Emergency alert submitted to push gateway. Verify delivery on member devices."
                                        } else {
                                            if (isBn) "জরুরি সতর্কতা জমা হয়েছে, কিন্তু Push পাঠানো নিশ্চিত হয়নি। Admin-কে জানান।"
                                            else "Emergency alert saved, but push delivery was not confirmed. Notify the Admin."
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

            if (showOurVillageDialog && profile != null) {
                AlertDialog(
                    onDismissRequest = { showOurVillageDialog = false },
                    title = {
                        Text(
                            text = if (isBn) "আমাদের গ্রাম — মদন মোহন পুর" else "Our Village — Madan Mohan Pur",
                            fontWeight = FontWeight.Bold
                        )
                    },
                    text = {
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(
                                text = if (isBn) emergencyContacts.villageAddressBn else emergencyContacts.villageAddressEn,
                                fontSize = 14.sp
                            )
                            HorizontalDivider()
                            Text(
                                text = if (isBn) {
                                    "আপনার নিবন্ধিত এলাকা: ${profile!!.village}, ${profile!!.ward}"
                                } else {
                                    "Your registered area: ${profile!!.village}, ${profile!!.ward}"
                                },
                                fontWeight = FontWeight.SemiBold,
                                fontSize = 13.sp
                            )
                        }
                    },
                    confirmButton = {
                        Button(onClick = {
                            showOurVillageDialog = false
                            selectedTab = 1
                        }) {
                            Text(if (isBn) "আমার প্রোফাইল" else "My Profile")
                        }
                    },
                    dismissButton = {
                        TextButton(onClick = { showOurVillageDialog = false }) {
                            Text(if (isBn) "বন্ধ করুন" else "Close")
                        }
                    }
                )
            }

            if (showSupportDialog) {
                AlertDialog(
                    onDismissRequest = { showSupportDialog = false },
                    title = {
                        Text(
                            text = if (isBn) "অ্যাপ সাপোর্ট ও জরুরি কল" else "App Support & Direct Calls",
                            fontWeight = FontWeight.Bold
                        )
                    },
                    text = {
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(
                                text = if (isBn) {
                                    "যেকোনো জরুরি প্রয়োজনে সরাসরি নিচের নম্বরে কল করুন অথবা সব নম্বর দেখতে 'আরও' ট্যাব ব্যবহার করুন।"
                                } else {
                                    "Tap any number below to call directly, or open the 'More' tab for full settings."
                                },
                                fontSize = 13.sp
                            )
                            val supportDynamic = if (hasRemoteDynamicContacts) {
                                dynamicContacts
                            } else {
                                DEFAULT_DYNAMIC_EMERGENCY_CONTACTS
                            }
                            supportDynamic.take(4).forEach { item ->
                                OutlinedButton(
                                    onClick = { openPhoneDialer(item.phone) },
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Text("${contactCategoryShortLabel(item.category, isBn)}: ${item.phone}")
                                }
                            }
                            HorizontalDivider()
                            Button(
                                onClick = {
                                    showSupportDialog = false
                                    showAiAssistantScreen = true
                                },
                                modifier = Modifier.fillMaxWidth(),
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF075E10))
                            ) {
                                Text("Gram Prohori AI Assistant")
                            }
                        }
                    },
                    confirmButton = {
                        Button(onClick = {
                            showSupportDialog = false
                            selectedTab = 4
                        }) {
                            Text(if (isBn) "আরও সেটিংস" else "More Settings")
                        }
                    },
                    dismissButton = {
                        TextButton(onClick = { showSupportDialog = false }) {
                            Text(if (isBn) "বন্ধ করুন" else "Close")
                        }
                    }
                )
            }
        }
    }
}

@Composable
private fun AuthScreen(
    isBn: Boolean,
    errorMessage: String?,
    repository: GramProhoriRepository,
    onSignedIn: () -> Unit,
    onError: (String) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var isSignUp by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }

    val launcher = rememberLauncherForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        val task = GoogleSignIn.getSignedInAccountFromIntent(result.data)
        scope.launch {
            try {
                val account = task.getResult(ApiException::class.java)
                val idToken = account.idToken
                if (idToken.isNullOrBlank()) {
                    onError("Missing Google ID token. Check default_web_client_id in google-services.json.")
                    return@launch
                }
                val credential = GoogleAuthProvider.getCredential(idToken, null)
                Firebase.auth.signInWithCredential(credential).await()
                onSignedIn()
            } catch (e: Exception) {
                onError(e.message ?: "Google Sign-In failed")
            }
        }
    }

    Column(
        modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()),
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
            fontSize = 14.sp,
            color = Color(0xFF475569)
        )

        if (!errorMessage.isNullOrBlank()) {
            Spacer(Modifier.height(12.dp))
            Text(text = errorMessage, color = Color(0xFFB91C1C), fontSize = 13.sp)
        }

        Spacer(Modifier.height(20.dp))
        Button(
            onClick = {
                val webClientId = context.resources.getIdentifier(
                    "default_web_client_id",
                    "string",
                    context.packageName
                )
                if (webClientId == 0) {
                    onError("Firebase google-services.json is required for Google Sign-In.")
                    return@Button
                }
                val gso = GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
                    .requestEmail()
                    .requestIdToken(context.getString(webClientId))
                    .build()
                val client = GoogleSignIn.getClient(context, gso)
                launcher.launch(client.signInIntent)
            },
            modifier = Modifier.fillMaxWidth().height(52.dp),
            shape = RoundedCornerShape(14.dp),
            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0F172A))
        ) {
            Text(
                text = if (isBn) "গুগল দিয়ে লগইন করুন" else "Sign in with Google",
                fontWeight = FontWeight.Bold
            )
        }

        Spacer(Modifier.height(20.dp))
        HorizontalDivider()
        Spacer(Modifier.height(16.dp))

        Text(
            text = if (isBn) "অথবা ইমেইল ও পাসওয়ার্ড ব্যবহার করুন" else "Or use Email & Password",
            fontSize = 14.sp,
            fontWeight = FontWeight.SemiBold,
            color = Color(0xFF334155)
        )
        Spacer(Modifier.height(10.dp))

        OutlinedTextField(
            value = email,
            onValueChange = { email = it },
            label = { Text(if (isBn) "ইমেইল" else "Email") },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(Modifier.height(10.dp))
        OutlinedTextField(
            value = password,
            onValueChange = { password = it },
            label = { Text(if (isBn) "পাসওয়ার্ড" else "Password") },
            visualTransformation = PasswordVisualTransformation(),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(Modifier.height(14.dp))
        Button(
            onClick = {
                if (email.isBlank() || password.length < 6) {
                    onError(if (isBn) "সঠিক ইমেইল ও কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।" else "Enter a valid email and at least 6-character password.")
                    return@Button
                }
                busy = true
                scope.launch {
                    runCatching {
                        if (isSignUp) {
                            repository.registerWithEmail(email, password)
                        } else {
                            repository.signInWithEmail(email, password)
                        }
                        onSignedIn()
                    }.onFailure {
                        onError(it.message ?: "Authentication failed")
                    }
                    busy = false
                }
            },
            enabled = !busy,
            modifier = Modifier.fillMaxWidth().height(50.dp),
            shape = RoundedCornerShape(14.dp)
        ) {
            Text(
                text = if (isSignUp) {
                    if (isBn) "ইমেইল দিয়ে নিবন্ধন করুন" else "Create Account with Email"
                } else {
                    if (isBn) "ইমেইল দিয়ে লগইন করুন" else "Sign in with Email"
                },
                fontWeight = FontWeight.Bold
            )
        }
        TextButton(onClick = { isSignUp = !isSignUp }) {
            Text(
                text = if (isSignUp) {
                    if (isBn) "আগেই অ্যাকাউন্ট আছে? লগইন করুন" else "Already have an account? Sign in"
                } else {
                    if (isBn) "নতুন অ্যাকাউন্ট তৈরি করুন" else "Need an account? Register"
                }
            )
        }
    }
}

@Composable
private fun EmailVerificationScreen(
    isBn: Boolean,
    email: String,
    statusMessage: String?,
    errorMessage: String?,
    onResend: () -> Unit,
    onRefresh: () -> Unit,
    onSignOut: () -> Unit
) {
    Column(
        modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.Start
    ) {
        Text(
            text = if (isBn) "ইমেইল যাচাই করুন" else "Verify Your Email",
            fontSize = 24.sp,
            fontWeight = FontWeight.Bold
        )
        Spacer(Modifier.height(8.dp))
        Text(
            text = if (isBn) {
                "$email ঠিকানায় পাঠানো যাচাইকরণ লিংকে ক্লিক করুন, তারপর নিচের রিফ্রেশ বোতামে চাপুন।"
            } else {
                "Open the verification link sent to $email, then tap Refresh below."
            },
            fontSize = 14.sp,
            color = Color(0xFF475569)
        )
        if (!statusMessage.isNullOrBlank()) {
            Spacer(Modifier.height(10.dp))
            Text(text = statusMessage, color = Color(0xFF047857), fontSize = 13.sp)
        }
        if (!errorMessage.isNullOrBlank()) {
            Spacer(Modifier.height(10.dp))
            Text(text = errorMessage, color = Color(0xFFB91C1C), fontSize = 13.sp)
        }
        Spacer(Modifier.height(20.dp))
        Button(
            onClick = onRefresh,
            modifier = Modifier.fillMaxWidth().height(50.dp),
            shape = RoundedCornerShape(14.dp)
        ) {
            Text(if (isBn) "যাচাই সম্পন্ন — রিফ্রেশ করুন" else "I Have Verified — Refresh")
        }
        Spacer(Modifier.height(10.dp))
        OutlinedButton(
            onClick = onResend,
            modifier = Modifier.fillMaxWidth().height(50.dp),
            shape = RoundedCornerShape(14.dp)
        ) {
            Text(if (isBn) "যাচাইকরণ ইমেইল আবার পাঠান" else "Resend Verification Email")
        }
        Spacer(Modifier.height(10.dp))
        TextButton(onClick = onSignOut, modifier = Modifier.align(Alignment.CenterHorizontally)) {
            Text(if (isBn) "লগআউট" else "Sign Out")
        }
    }
}

@Composable
private fun AccountGateScreen(
    isBn: Boolean,
    title: String,
    body: String,
    accentColor: Color,
    onSignOut: () -> Unit
) {
    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.Start
    ) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(18.dp),
            colors = CardDefaults.cardColors(containerColor = Color.White)
        ) {
            Column(
                modifier = Modifier.padding(22.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text(text = title, fontSize = 22.sp, fontWeight = FontWeight.Bold, color = accentColor)
                Text(text = body, fontSize = 15.sp, color = Color(0xFF334155))
                Spacer(Modifier.height(6.dp))
                OutlinedButton(onClick = onSignOut, modifier = Modifier.fillMaxWidth()) {
                    Text(if (isBn) "লগআউট" else "Sign Out")
                }
            }
        }
    }
}

@Composable
private fun RegistrationScreen(
    isBn: Boolean,
    defaultName: String,
    errorMessage: String?,
    onSubmit: (String, String, String, String) -> Unit,
    onSignOut: () -> Unit
) {
    var name by remember { mutableStateOf(defaultName) }
    var village by remember { mutableStateOf("") }
    var ward by remember { mutableStateOf("") }
    var phone by remember { mutableStateOf("") }

    Column(
        modifier = Modifier.verticalScroll(rememberScrollState()),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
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
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
            modifier = Modifier.fillMaxWidth()
        )
        Button(
            onClick = { onSubmit(name, village, ward, phone) },
            modifier = Modifier.fillMaxWidth().height(52.dp),
            shape = RoundedCornerShape(14.dp)
        ) {
            Text(if (isBn) "নিবন্ধন সংরক্ষণ করুন" else "Save Registration", fontWeight = FontWeight.Bold)
        }
        TextButton(onClick = onSignOut, modifier = Modifier.align(Alignment.CenterHorizontally)) {
            Text(if (isBn) "লগআউট" else "Sign Out")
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
private fun ProfileScreen(
    isBn: Boolean,
    profile: MemberProfile,
    email: String,
    repository: GramProhoriRepository,
    onSaved: () -> Unit
) {
    val scope = rememberCoroutineScope()
    var name by remember(profile.uid) { mutableStateOf(profile.displayName) }
    var village by remember(profile.uid) { mutableStateOf(profile.village) }
    var ward by remember(profile.uid) { mutableStateOf(profile.ward) }
    var phone by remember(profile.uid) { mutableStateOf("") }
    var message by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(profile.uid) {
        phone = repository.getOwnPhone(profile.uid).orEmpty()
    }

    Column(
        modifier = Modifier.verticalScroll(rememberScrollState()),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text(
            text = if (isBn) "সদস্য প্রোফাইল" else "Member Profile",
            fontSize = 20.sp,
            fontWeight = FontWeight.Bold
        )
        Text(text = email, fontSize = 13.sp, color = Color(0xFF64748B))
        if (message != null) {
            Text(text = message!!, fontSize = 13.sp, color = Color(0xFF047857))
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
            label = { Text(if (isBn) "গোপন মোবাইল নম্বর" else "Private Phone Number") },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
            modifier = Modifier.fillMaxWidth()
        )
        Button(
            onClick = {
                scope.launch {
                    runCatching {
                        repository.updateOwnProfile(
                            uid = profile.uid,
                            displayName = name,
                            village = village,
                            ward = ward,
                            phone = phone,
                            preferredLang = profile.preferredLang
                        )
                        onSaved()
                        message = if (isBn) "প্রোফাইল সংরক্ষিত হয়েছে।" else "Profile updated."
                    }.onFailure {
                        message = it.message
                    }
                }
            },
            modifier = Modifier.fillMaxWidth().height(50.dp),
            shape = RoundedCornerShape(14.dp)
        ) {
            Text(if (isBn) "তথ্য সংরক্ষণ করুন" else "Save Changes", fontWeight = FontWeight.Bold)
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
    var issueReports by remember { mutableStateOf<List<IssueReport>>(emptyList()) }
    var issueNoteDrafts by remember { mutableStateOf<Map<String, String>>(emptyMap()) }
    var settings by remember { mutableStateOf(AppSettings()) }
    var contacts by remember { mutableStateOf(EmergencyContactsConfig()) }
    var settingsSavedMsg by remember { mutableStateOf<String?>(null) }
    var contactsSavedMsg by remember { mutableStateOf<String?>(null) }
    var confirmDelete by remember { mutableStateOf<MemberProfile?>(null) }

    var dynamicList by remember { mutableStateOf<List<EmergencyContactItem>>(emptyList()) }
    var hasRemoteDynamic by remember { mutableStateOf(false) }
    var editingContactId by remember { mutableStateOf<String?>(null) }
    var dcCategory by remember { mutableStateOf(EmergencyContactCategory.POLICE_STATION) }
    var dcName by remember { mutableStateOf("") }
    var dcPhone by remember { mutableStateOf("") }
    var dcLocation by remember { mutableStateOf("Madan Mohan Pur / Nawabganj, Dhaka") }
    var dcOrder by remember { mutableStateOf("10") }
    var dcMsg by remember { mutableStateOf<String?>(null) }
    var dcErr by remember { mutableStateOf<String?>(null) }
    var confirmDeleteContact by remember { mutableStateOf<EmergencyContactItem?>(null) }

    fun resetContactForm() {
        editingContactId = null
        dcCategory = EmergencyContactCategory.POLICE_STATION
        dcName = ""
        dcPhone = ""
        dcLocation = "Madan Mohan Pur / Nawabganj, Dhaka"
        dcOrder = (dynamicList.size + 1).toString()
    }

    fun reload() {
        scope.launch {
            runCatching { members = repository.fetchAllMembersWithPhonesForAdmin() }
            runCatching { issueReports = repository.fetchAllIssueReportsForAdmin() }
            runCatching { settings = repository.getAppSettings() }
            runCatching { contacts = repository.getEmergencyContacts() }
        }
    }

    LaunchedEffect(Unit) { reload() }

    DisposableEffect(Unit) {
        val reg = repository.observeEmergencyContactsList { items, remote ->
            dynamicList = items
            hasRemoteDynamic = remote
        }
        onDispose { reg.remove() }
    }

    LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item {
            Text(
                text = if (isBn) "সুপার অ্যাডমিন ড্যাশবোর্ড" else "Super Admin Dashboard",
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold
            )
        }

        // App Settings Card (Super Admin only)
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White)
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        text = if (isBn) "অ্যাপ সেটিংস (শুধু সুপার অ্যাডমিন)" else "App Settings (Super Admin Only)",
                        fontWeight = FontWeight.Bold,
                        fontSize = 16.sp
                    )
                    OutlinedTextField(
                        value = settings.communityName,
                        onValueChange = { settings = settings.copy(communityName = it) },
                        label = { Text(if (isBn) "কমিউনিটির নাম" else "Community Name") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(if (isBn) "জরুরি সাইরেন অ্যালার্ম" else "Emergency Alarm Siren", fontSize = 14.sp)
                        Switch(
                            checked = settings.sirenEnabled,
                            onCheckedChange = { settings = settings.copy(sirenEnabled = it) }
                        )
                    }
                    if (!settingsSavedMsg.isNullOrBlank()) {
                        Text(text = settingsSavedMsg!!, color = Color(0xFF047857), fontSize = 13.sp)
                    }
                    Button(
                        onClick = {
                            scope.launch {
                                runCatching {
                                    repository.saveAppSettingsByAdmin(settings)
                                    settingsSavedMsg = if (isBn) "সেটিংস সংরক্ষিত হয়েছে।" else "Settings saved."
                                }.onFailure { settingsSavedMsg = it.message }
                            }
                        },
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(if (isBn) "সেটিংস সংরক্ষণ করুন" else "Save App Settings")
                    }
                }
            }
        }

        // Dynamic Emergency Contacts Manager (Super Admin only — real-time sync to all members)
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White)
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        text = if (isBn) "ডায়নামিক জরুরি নম্বর পরিচালনা (শুধু সুপার অ্যাডমিন)" else "Dynamic Emergency Contacts Manager",
                        fontWeight = FontWeight.Bold,
                        fontSize = 16.sp,
                        color = Color(0xFF075E10)
                    )
                    Text(
                        text = if (isBn) {
                            "নতুন নম্বর যোগ, পরিবর্তন বা মুছে ফেললে কোনো APK আপডেট ছাড়াই সকল সদস্যের ফোনে সাথে সাথে আপডেট হবে।"
                        } else {
                            "Add, edit, or delete Police, Fire, Ambulance, Hospital, or Other contacts. Updates sync live to every member without reinstalling."
                        },
                        fontSize = 12.sp,
                        color = Color(0xFF475569)
                    )

                    if (!hasRemoteDynamic) {
                        OutlinedButton(
                            onClick = {
                                scope.launch {
                                    dcErr = null
                                    runCatching { repository.seedDefaultEmergencyContactsByAdmin() }
                                        .onSuccess { dcMsg = if (isBn) "নবাবগঞ্জের প্রাথমিক নম্বর ডাটাবেসে যুক্ত হয়েছে।" else "Verified Nawabganj defaults loaded." }
                                        .onFailure { dcErr = it.message }
                                }
                            },
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(if (isBn) "নবাবগঞ্জের প্রাথমিক নম্বর ডাটাবেসে লোড করুন" else "Load Verified Nawabganj Defaults")
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        listOf(
                            EmergencyContactCategory.POLICE_STATION,
                            EmergencyContactCategory.FIRE_SERVICE,
                            EmergencyContactCategory.AMBULANCE
                        ).forEach { cat ->
                            FilterChip(
                                selected = dcCategory == cat,
                                onClick = { dcCategory = cat },
                                label = { Text(contactCategoryShortLabel(cat, isBn), fontSize = 11.sp) }
                            )
                        }
                    }
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        listOf(
                            EmergencyContactCategory.HOSPITAL,
                            EmergencyContactCategory.OTHER
                        ).forEach { cat ->
                            FilterChip(
                                selected = dcCategory == cat,
                                onClick = { dcCategory = cat },
                                label = { Text(contactCategoryShortLabel(cat, isBn), fontSize = 11.sp) }
                            )
                        }
                    }

                    OutlinedTextField(
                        value = dcName,
                        onValueChange = { dcName = it },
                        label = { Text(if (isBn) "প্রতিষ্ঠান / ব্যক্তির নাম" else "Contact Name") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = dcPhone,
                        onValueChange = { dcPhone = it },
                        label = { Text(if (isBn) "ফোন নম্বর (যেমন 017XXXXXXXX)" else "Phone Number") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = dcLocation,
                        onValueChange = { dcLocation = it },
                        label = { Text(if (isBn) "অবস্থান / এলাকা" else "Location / Area") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = dcOrder,
                        onValueChange = { dcOrder = it },
                        label = { Text(if (isBn) "ক্রম (Order)" else "Display Order") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        modifier = Modifier.fillMaxWidth()
                    )

                    if (!dcErr.isNullOrBlank()) {
                        Text(text = dcErr!!, color = Color(0xFFB91C1C), fontSize = 12.5.sp)
                    }
                    if (!dcMsg.isNullOrBlank()) {
                        Text(text = dcMsg!!, color = Color(0xFF047857), fontSize = 12.5.sp)
                    }

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = {
                                scope.launch {
                                    dcErr = null
                                    dcMsg = null
                                    val orderInt = dcOrder.toIntOrNull() ?: 10
                                    runCatching {
                                        repository.saveEmergencyContactByAdmin(
                                            existingId = editingContactId,
                                            name = dcName,
                                            phone = dcPhone,
                                            category = dcCategory,
                                            location = dcLocation,
                                            displayOrder = orderInt
                                        )
                                    }.onSuccess {
                                        dcMsg = if (isBn) "জরুরি নম্বর সংরক্ষিত ও লাইভ আপডেট হয়েছে।" else "Contact saved & synced live."
                                        resetContactForm()
                                    }.onFailure { dcErr = it.message }
                                }
                            },
                            modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF075E10))
                        ) {
                            Text(
                                if (editingContactId != null) {
                                    if (isBn) "পরিবর্তন সংরক্ষণ" else "Save Changes"
                                } else {
                                    if (isBn) "যোগ করুন" else "Add Contact"
                                }
                            )
                        }
                        if (editingContactId != null) {
                            OutlinedButton(onClick = { resetContactForm() }) {
                                Text(if (isBn) "বাতিল" else "Cancel")
                            }
                        }
                    }

                    if (dynamicList.isNotEmpty()) {
                        HorizontalDivider(modifier = Modifier.padding(vertical = 4.dp))
                        dynamicList.forEach { item ->
                            val updatedText = formatUpdatedTimestamp(item.updatedAtMs, isBn)
                            Surface(
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(10.dp),
                                color = Color(0xFFF1F8EC)
                            ) {
                                Column(
                                    modifier = Modifier.padding(10.dp),
                                    verticalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    Text(
                                        text = "${contactCategoryFullLabel(item.category, isBn)} · #${item.displayOrder}",
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = contactCategoryAccentColor(item.category)
                                    )
                                    Text(text = item.name, fontWeight = FontWeight.Bold, fontSize = 13.5.sp)
                                    Text(text = "${item.phone} · ${item.location}", fontSize = 12.5.sp)
                                    if (updatedText.isNotBlank()) {
                                        Text(
                                            text = if (isBn) "আপডেট: $updatedText" else "Updated: $updatedText",
                                            fontSize = 10.5.sp,
                                            color = Color(0xFF64748B)
                                        )
                                    }
                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        OutlinedButton(onClick = {
                                            editingContactId = item.id
                                            dcCategory = item.category
                                            dcName = item.name
                                            dcPhone = item.phone
                                            dcLocation = item.location
                                            dcOrder = item.displayOrder.toString()
                                            dcErr = null
                                            dcMsg = null
                                        }) {
                                            Text(if (isBn) "সম্পাদনা" else "Edit", fontSize = 12.sp)
                                        }
                                        OutlinedButton(onClick = { confirmDeleteContact = item }) {
                                            Text(
                                                if (isBn) "মুছুন" else "Delete",
                                                color = Color(0xFFB91C1C),
                                                fontSize = 12.sp
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // Village Address & Legacy Contacts Summary Config (Super Admin only)
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White)
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        text = if (isBn) "গ্রামের ঠিকানা ও সংক্ষিপ্ত নম্বর কনফিগ" else "Village Address & Summary Contacts Config",
                        fontWeight = FontWeight.Bold,
                        fontSize = 16.sp
                    )
                    OutlinedTextField(
                        value = contacts.policeStationLabel,
                        onValueChange = { contacts = contacts.copy(policeStationLabel = it) },
                        label = { Text(if (isBn) "নবাবগঞ্জ থানার নাম/লেবেল" else "Police Station Label") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = contacts.policeStationPhone,
                        onValueChange = { contacts = contacts.copy(policeStationPhone = it) },
                        label = { Text(if (isBn) "নবাবগঞ্জ থানার সরাসরি নম্বর" else "Nawabganj Police Station Direct Phone") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = contacts.fireStationLabel,
                        onValueChange = { contacts = contacts.copy(fireStationLabel = it) },
                        label = { Text(if (isBn) "নিকটস্থ ফায়ার স্টেশনের নাম/লেবেল" else "Nearest Fire Station Label") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = contacts.fireStationPhone,
                        onValueChange = { contacts = contacts.copy(fireStationPhone = it) },
                        label = { Text(if (isBn) "নিকটস্থ ফায়ার স্টেশনের সরাসরি নম্বর" else "Nearest Fire Station Direct Phone") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = contacts.ambulanceLabel,
                        onValueChange = { contacts = contacts.copy(ambulanceLabel = it) },
                        label = { Text(if (isBn) "অ্যাম্বুলেন্স সেবাদাতার নাম/লেবেল" else "Ambulance Provider Label") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = contacts.ambulancePhone,
                        onValueChange = { contacts = contacts.copy(ambulancePhone = it) },
                        label = { Text(if (isBn) "প্রাথমিক অ্যাম্বুলেন্স নম্বর" else "Primary Ambulance Phone") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = contacts.secondaryAmbulancePhone,
                        onValueChange = { contacts = contacts.copy(secondaryAmbulancePhone = it) },
                        label = { Text(if (isBn) "বিকল্প অ্যাম্বুলেন্স / স্বাস্থ্য কমপ্লেক্স নম্বর" else "Secondary Ambulance Phone") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                        modifier = Modifier.fillMaxWidth()
                    )
                    if (!contactsSavedMsg.isNullOrBlank()) {
                        Text(text = contactsSavedMsg!!, color = Color(0xFF047857), fontSize = 13.sp)
                    }
                    Button(
                        onClick = {
                            scope.launch {
                                runCatching {
                                    repository.saveEmergencyContactsByAdmin(contacts)
                                    contactsSavedMsg = if (isBn) "জরুরি নম্বর সংরক্ষিত হয়েছে।" else "Emergency contacts updated."
                                }.onFailure { contactsSavedMsg = it.message }
                            }
                        },
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(if (isBn) "জরুরি নম্বর সংরক্ষণ করুন" else "Save Emergency Contacts")
                    }
                }
            }
        }

        items(members, key = { it.uid }) { member ->
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White)
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(
                        text = "${member.displayName} (${member.status.uppercase()})",
                        fontWeight = FontWeight.Bold,
                        fontSize = 16.sp
                    )
                    Text(text = "${member.village}, ${member.ward}", fontSize = 13.sp, color = Color(0xFF475569))
                    Text(
                        text = "${if (isBn) "ফোন" else "Phone"}: ${member.phone ?: "-"}",
                        fontSize = 13.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                    if (member.uid != currentAdminUid) {
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            if (member.isPending) {
                                Button(
                                    onClick = {
                                        scope.launch {
                                            repository.setMemberStatusByAdmin(member.uid, "active")
                                            reload()
                                        }
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF047857))
                                ) {
                                    Text(if (isBn) "অনুমোদন" else "Approve")
                                }
                                OutlinedButton(
                                    onClick = {
                                        scope.launch {
                                            repository.setMemberStatusByAdmin(member.uid, "suspended")
                                            reload()
                                        }
                                    }
                                ) {
                                    Text(if (isBn) "প্রত্যাখ্যান" else "Reject", color = Color(0xFFB45309))
                                }
                            } else {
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

        item {
            Text(
                text = if (isBn) "কারিগরি সমস্যা রিপোর্টসমূহ" else "Technical Issue Reports",
                fontWeight = FontWeight.Bold,
                fontSize = 18.sp,
                modifier = Modifier.padding(top = 6.dp)
            )
        }

        items(issueReports, key = { it.id }) { report ->
            val isResolved = report.status == "resolved"
            val noteText = issueNoteDrafts[report.id] ?: report.adminNote
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White)
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        text = "${report.summary} (${report.status.uppercase()})",
                        fontWeight = FontWeight.Bold,
                        fontSize = 15.sp,
                        color = if (isResolved) Color(0xFF047857) else Color(0xFFB45309)
                    )
                    Text(
                        text = "${report.reporterName} · ${report.platform} · ${report.category.key}",
                        fontSize = 12.sp,
                        color = Color(0xFF64748B)
                    )
                    Text(text = report.details, fontSize = 13.sp, color = Color(0xFF1E293B))
                    if (report.diagnostics.isNotBlank()) {
                        Text(text = report.diagnostics, fontSize = 11.sp, color = Color(0xFF475569))
                    }
                    OutlinedTextField(
                        value = noteText,
                        onValueChange = { issueNoteDrafts = issueNoteDrafts + (report.id to it) },
                        label = { Text(if (isBn) "অ্যাডমিন মন্তব্য" else "Admin Resolution Note") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = {
                                scope.launch {
                                    repository.updateIssueReportByAdmin(
                                        report.id,
                                        if (isResolved) "open" else "resolved",
                                        noteText
                                    )
                                    reload()
                                }
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF047857))
                        ) {
                            Text(
                                if (isResolved) {
                                    if (isBn) "পুনরায় খুলুন" else "Reopen"
                                } else {
                                    if (isBn) "সমাধান চিহ্নিত" else "Resolve"
                                }
                            )
                        }
                        OutlinedButton(onClick = {
                            scope.launch {
                                repository.deleteIssueReportByAdmin(report.id)
                                reload()
                            }
                        }) {
                            Text(if (isBn) "মুছুন" else "Delete", color = Color(0xFFB91C1C))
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

    if (confirmDeleteContact != null) {
        val targetContact = confirmDeleteContact!!
        AlertDialog(
            onDismissRequest = { confirmDeleteContact = null },
            title = { Text(if (isBn) "জরুরি যোগাযোগ মুছে ফেলবেন?" else "Delete Emergency Contact?") },
            text = { Text("${targetContact.name} (${targetContact.phone})") },
            confirmButton = {
                Button(
                    onClick = {
                        confirmDeleteContact = null
                        scope.launch {
                            runCatching { repository.deleteEmergencyContactByAdmin(targetContact.id) }
                                .onSuccess {
                                    dcMsg = if (isBn) "যোগাযোগ মুছে ফেলা হয়েছে।" else "Emergency contact deleted."
                                    if (editingContactId == targetContact.id) resetContactForm()
                                }
                                .onFailure { dcErr = it.message }
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFB91C1C))
                ) {
                    Text(if (isBn) "মুছুন" else "Delete")
                }
            },
            dismissButton = {
                TextButton(onClick = { confirmDeleteContact = null }) {
                    Text(if (isBn) "বাতিল" else "Cancel")
                }
            }
        )
    }
}

@Composable
private fun AiAssistantScreen(
    isBn: Boolean,
    profile: MemberProfile,
    isStrictSuperAdmin: Boolean,
    diagnosticsSummary: String,
    repository: GramProhoriRepository,
    onBack: () -> Unit
) {
    val scope = rememberCoroutineScope()
    var question by remember { mutableStateOf("") }
    var asking by remember { mutableStateOf(false) }
    var chatItems by remember { mutableStateOf<List<Pair<String, String>>>(emptyList()) }
    var aiError by remember { mutableStateOf<String?>(null) }

    var selectedCategory by remember { mutableStateOf(IssueCategory.PUSH_NOTIFICATION) }
    var issueSummary by remember { mutableStateOf("") }
    var issueDetails by remember { mutableStateOf("") }
    var submittingIssue by remember { mutableStateOf(false) }
    var issueMessage by remember { mutableStateOf<String?>(null) }
    var ownReports by remember { mutableStateOf<List<IssueReport>>(emptyList()) }

    fun reloadOwnReports() {
        scope.launch {
            runCatching { ownReports = repository.fetchOwnIssueReports(profile.uid) }
        }
    }

    LaunchedEffect(profile.uid) { reloadOwnReports() }

    fun askQuestion(textToSend: String) {
        val clean = textToSend.trim()
        if (clean.length < 2 || asking) return
        asking = true
        aiError = null
        chatItems = chatItems + ("user" to clean)
        question = ""
        scope.launch {
            runCatching {
                repository.askAiAssistant(
                    question = clean,
                    lang = if (isBn) "bn" else "en",
                    diagnostics = diagnosticsSummary
                )
            }.onSuccess { reply ->
                chatItems = chatItems + ("assistant" to reply.answer)
            }.onFailure { err ->
                aiError = err.message ?: "AI Assistant unavailable"
            }
            asking = false
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "Gram Prohori AI Assistant",
                fontSize = 20.sp,
                fontWeight = FontWeight.ExtraBold,
                color = Color(0xFF075E10)
            )
            OutlinedButton(onClick = onBack) {
                Text(if (isBn) "ফিরে যান" else "Back")
            }
        }

        Surface(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(12.dp),
            color = Color(0xFFFEF3C7),
            border = BorderStroke(1.dp, Color(0xFFD97706))
        ) {
            Text(
                text = if (isBn) {
                    "নিরাপত্তা নীতি: এআই সহায়ক কখনো অ্যাডমিন অনুমতি ছাড়িয়ে কাজ করে না বা অন্য সদস্যদের ফোন নম্বর দেখায় না।"
                } else {
                    "Security Policy: The AI Assistant never bypasses Super Admin authorization or exposes private phone numbers."
                },
                fontSize = 12.sp,
                color = Color(0xFF92400E),
                modifier = Modifier.padding(10.dp)
            )
        }

        val quickPrompts = if (isBn) {
            listOf(
                "লক স্ক্রিনে জরুরি পুশ অ্যালার্ম না এলে কী করব?",
                "জরুরি বাটন ও সদস্য অনুমোদন কীভাবে কাজ করে?"
            ) + if (isStrictSuperAdmin) listOf("সুপার অ্যাডমিন হিসেবে FCM ও সদস্য সমস্যা কীভাবে যাচাই করব?") else emptyList()
        } else {
            listOf(
                "How do I fix missing lock-screen push notifications?",
                "How do emergency buttons and member approval work?"
            ) + if (isStrictSuperAdmin) listOf("As Super Admin, how do I verify FCM push health?") else emptyList()
        }

        quickPrompts.forEach { prompt ->
            OutlinedButton(
                onClick = { askQuestion(prompt) },
                enabled = !asking,
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(text = prompt, fontSize = 12.sp)
            }
        }

        chatItems.forEach { (role, text) ->
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(
                    containerColor = if (role == "user") Color(0xFF0F172A) else Color.White
                )
            ) {
                Text(
                    text = text,
                    color = if (role == "user") Color.White else Color(0xFF0F172A),
                    fontSize = 13.5.sp,
                    modifier = Modifier.padding(12.dp)
                )
            }
        }

        if (asking) {
            LinearProgressIndicator(modifier = Modifier.fillMaxWidth())
        }
        if (!aiError.isNullOrBlank()) {
            Text(text = aiError!!, color = Color(0xFFB91C1C), fontSize = 12.5.sp)
        }

        OutlinedTextField(
            value = question,
            onValueChange = { question = it },
            label = { Text(if (isBn) "বাংলা বা ইংরেজিতে প্রশ্ন লিখুন" else "Ask in Bengali or English") },
            modifier = Modifier.fillMaxWidth()
        )
        Button(
            onClick = { askQuestion(question) },
            enabled = !asking && question.trim().length >= 2,
            modifier = Modifier.fillMaxWidth().height(48.dp),
            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF075E10))
        ) {
            Text(if (isBn) "এআই সহায়কের উত্তর জানুন" else "Ask Gram Prohori AI Assistant", fontWeight = FontWeight.Bold)
        }

        HorizontalDivider(modifier = Modifier.padding(vertical = 4.dp))

        Text(
            text = if (isBn) "কারিগরি সমস্যা রিপোর্ট করুন" else "Report a Technical Issue",
            fontSize = 17.sp,
            fontWeight = FontWeight.Bold
        )

        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            listOf(
                IssueCategory.PUSH_NOTIFICATION to (if (isBn) "পুশ অ্যালার্ম" else "Push"),
                IssueCategory.LOGIN_APPROVAL to (if (isBn) "লগইন" else "Login"),
                IssueCategory.LOCATION_GPS to "GPS",
                IssueCategory.OTHER to (if (isBn) "অন্যান্য" else "Other")
            ).forEach { (cat, label) ->
                FilterChip(
                    selected = selectedCategory == cat,
                    onClick = { selectedCategory = cat },
                    label = { Text(label, fontSize = 11.sp) }
                )
            }
        }

        OutlinedTextField(
            value = issueSummary,
            onValueChange = { issueSummary = it },
            label = { Text(if (isBn) "সমস্যার সংক্ষিপ্ত শিরোনাম" else "Issue Summary") },
            modifier = Modifier.fillMaxWidth()
        )
        OutlinedTextField(
            value = issueDetails,
            onValueChange = { issueDetails = it },
            label = { Text(if (isBn) "বিস্তারিত বিবরণ" else "Issue Details") },
            modifier = Modifier.fillMaxWidth(),
            minLines = 3
        )

        if (!issueMessage.isNullOrBlank()) {
            Text(text = issueMessage!!, color = Color(0xFF047857), fontSize = 13.sp)
        }

        Button(
            onClick = {
                submittingIssue = true
                issueMessage = null
                scope.launch {
                    runCatching {
                        repository.submitIssueReport(
                            reporterUid = profile.uid,
                            reporterName = profile.displayName,
                            category = selectedCategory,
                            summary = issueSummary,
                            details = issueDetails,
                            diagnostics = diagnosticsSummary
                        )
                    }.onSuccess {
                        issueSummary = ""
                        issueDetails = ""
                        issueMessage = if (isBn) "রিপোর্ট সফলভাবে জমা হয়েছে।" else "Technical issue report submitted."
                        reloadOwnReports()
                    }.onFailure { err ->
                        issueMessage = err.message
                    }
                    submittingIssue = false
                }
            },
            enabled = !submittingIssue,
            modifier = Modifier.fillMaxWidth().height(48.dp)
        ) {
            Text(if (isBn) "রিপোর্ট পাঠান" else "Submit Issue Report", fontWeight = FontWeight.Bold)
        }

        if (ownReports.isNotEmpty()) {
            Text(
                text = if (isBn) "আপনার পাঠানো রিপোর্ট" else "Your Submitted Reports",
                fontWeight = FontWeight.Bold,
                fontSize = 14.sp
            )
            ownReports.forEach { report ->
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White)
                ) {
                    Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(
                            text = "${report.summary} (${report.status.uppercase()})",
                            fontWeight = FontWeight.Bold,
                            fontSize = 13.sp
                        )
                        Text(text = report.details, fontSize = 12.sp, color = Color(0xFF475569))
                        if (report.adminNote.isNotBlank()) {
                            Text(
                                text = "${if (isBn) "অ্যাডমিন উত্তর" else "Admin"}: ${report.adminNote}",
                                fontSize = 12.sp,
                                color = Color(0xFF047857)
                            )
                        }
                    }
                }
            }
        }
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
