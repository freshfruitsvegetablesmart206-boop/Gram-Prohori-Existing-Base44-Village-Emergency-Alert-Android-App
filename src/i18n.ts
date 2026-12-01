import { EmergencyType, Language } from './types';

interface Translations {
  appName: string;
  appSubtitle: string;
  navEmergency: string;
  navAlerts: string;
  navProfile: string;
  navAdmin: string;
  signInWithGoogle: string;
  signOut: string;
  authHeroTitle: string;
  authHeroDesc: string;
  authPrivacyNote: string;
  authZeroTextNote: string;
  registerTitle: string;
  registerSubtitle: string;
  fieldFullName: string;
  fieldFullNamePlaceholder: string;
  fieldVillage: string;
  fieldVillagePlaceholder: string;
  fieldWard: string;
  fieldWardPlaceholder: string;
  fieldPhone: string;
  fieldPhonePlaceholder: string;
  fieldPhonePrivacyHint: string;
  saveRegistration: string;
  saving: string;
  errNameLength: string;
  errVillageLength: string;
  errWardLength: string;
  errPhoneFormat: string;
  emergencySectionTitle: string;
  emergencySectionHint: string;
  emergencyNoTextRule: string;
  btnTheftTitle: string;
  btnTheftSub: string;
  btnFireTitle: string;
  btnFireSub: string;
  btnMedicalTitle: string;
  btnMedicalSub: string;
  confirmModalTitle: string;
  confirmModalLocationLabel: string;
  confirmModalCapturingGps: string;
  confirmModalGpsReady: string;
  confirmModalGpsFallback: string;
  confirmSendNow: string;
  confirmCancel: string;
  sendingAlert: string;
  alertSentSuccess: string;
  suspendedTitle: string;
  suspendedDesc: string;
  gpsLabel: string;
  gpsActive: string;
  gpsUnavailable: string;
  gpsRetry: string;
  feedTitle: string;
  feedFilterAll: string;
  feedFilterActive: string;
  feedFilterResolved: string;
  feedEmpty: string;
  statusActive: string;
  statusResolved: string;
  reportedBy: string;
  locationLabel: string;
  openInMaps: string;
  markResolved: string;
  deleteAlert: string;
  sirenActiveLabel: string;
  muteSiren: string;
  unmuteSiren: string;
  profileTitle: string;
  profilePrivatePhoneTitle: string;
  profilePrivatePhoneDesc: string;
  updateProfile: string;
  profileUpdated: string;
  roleSuperAdmin: string;
  roleMember: string;
  statusMemberActive: string;
  statusMemberSuspended: string;
  adminTitle: string;
  adminSubtitle: string;
  adminMembersCount: string;
  adminActiveAlertsCount: string;
  adminColMember: string;
  adminColLocation: string;
  adminColPhone: string;
  adminColStatus: string;
  adminColActions: string;
  adminSuspend: string;
  adminActivate: string;
  adminDeleteMember: string;
  adminConfirmDeleteTitle: string;
  adminConfirmDeleteBody: string;
  adminPhoneHidden: string;
  androidNoticeTitle: string;
  androidNoticeBody: string;
  justNow: string;
  errorTitle: string;
  errorRetry: string;
}

const bn: Translations = {
  appName: 'গ্রাম প্রহরী',
  appSubtitle: 'বাংলাদেশ গ্রামীণ জরুরি সতর্কতা নেটওয়ার্ক',
  navEmergency: 'জরুরি',
  navAlerts: 'সতর্কতা',
  navProfile: 'প্রোফাইল',
  navAdmin: 'অ্যাডমিন',
  signInWithGoogle: 'গুগল দিয়ে লগইন করুন',
  signOut: 'লগআউট',
  authHeroTitle: 'এক ট্যাপেই পুরো গ্রামে জরুরি সতর্কতা পৌঁছে দিন',
  authHeroDesc:
    'চোর-ডাকাত, আগুন বা অসুস্থতায় কোনো লেখা ছাড়াই দ্রুত গ্রামবাসী ও প্রহরী দলের কাছে অবস্থানসহ সতর্কবার্তা পাঠান।',
  authPrivacyNote: 'সদস্যদের ফোন নম্বর সাধারণ সদস্যদের কাছে সম্পূর্ণ গোপন থাকে।',
  authZeroTextNote: 'জরুরি মুহূর্তে কোনো টেক্সট লেখার ঝামেলা নেই — শুধু ৩টি বড় বোতাম।',
  registerTitle: 'সদস্য নিবন্ধন সম্পন্ন করুন',
  registerSubtitle: 'সতর্কবার্তা পাঠাতে ও পেতে আপনার গ্রাম ও মোবাইল নম্বর যুক্ত করুন।',
  fieldFullName: 'পূর্ণ নাম',
  fieldFullNamePlaceholder: 'যেমন: করিম মিয়া',
  fieldVillage: 'গ্রাম / পাড়া',
  fieldVillagePlaceholder: 'যেমন: শিবপুর পূর্বপাড়া',
  fieldWard: 'ওয়ার্ড / ইউনিয়ন',
  fieldWardPlaceholder: 'যেমন: ওয়ার্ড ৩, কালিগঞ্জ',
  fieldPhone: 'মোবাইল নম্বর (শুধু অ্যাডমিন দেখতে পারবেন)',
  fieldPhonePlaceholder: '017XXXXXXXX',
  fieldPhonePrivacyHint: 'নিরাপত্তার স্বার্থে আপনার মোবাইল নম্বর অন্য সাধারণ সদস্যদের দেখানো হবে না।',
  saveRegistration: 'নিবন্ধন সংরক্ষণ করুন',
  saving: 'সংরক্ষণ হচ্ছে...',
  errNameLength: 'নাম কমপক্ষে ২ অক্ষরের হতে হবে (সর্বোচ্চ ৮০)।',
  errVillageLength: 'গ্রাম বা পাড়ার নাম কমপক্ষে ২ অক্ষরের হতে হবে।',
  errWardLength: 'ওয়ার্ড বা ইউনিয়নের তথ্য লিখুন।',
  errPhoneFormat: 'সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 01712345678)।',
  emergencySectionTitle: 'জরুরি সতর্কতা পাঠান',
  emergencySectionHint: 'বিপদের ধরন নির্বাচন করুন — আপনার অবস্থান স্বয়ংক্রিয়ভাবে যুক্ত হবে।',
  emergencyNoTextRule: 'কোনো লেখা ছাড়াই সরাসরি এক ট্যাপে সতর্কতা পাঠানো হয়।',
  btnTheftTitle: 'চোর / ডাকাত',
  btnTheftSub: 'সন্দেহজনক অনুপ্রবেশ বা ডাকাতির জরুরি সংকেত',
  btnFireTitle: 'আগুন',
  btnFireSub: 'অগ্নিকাণ্ড — তাৎক্ষণিক সহায়তা ও পানি প্রয়োজন',
  btnMedicalTitle: 'অসুস্থ / অন্যান্য',
  btnMedicalSub: 'জরুরি চিকিৎসা, দুর্ঘটনা বা অন্যান্য বিপদ',
  confirmModalTitle: 'জরুরি সতর্কতা নিশ্চিত করুন',
  confirmModalLocationLabel: 'অবস্থান ও জিপিএস',
  confirmModalCapturingGps: 'জিপিএস অবস্থান নেওয়া হচ্ছে...',
  confirmModalGpsReady: 'সঠিক জিপিএস অবস্থান পাওয়া গেছে',
  confirmModalGpsFallback: 'জিপিএস পাওয়া যায়নি — নিবন্ধিত গ্রাম ও ওয়ার্ড পাঠানো হবে',
  confirmSendNow: 'এখনই সতর্কতা পাঠান',
  confirmCancel: 'বাতিল করুন',
  sendingAlert: 'সতর্কতা পাঠানো হচ্ছে...',
  alertSentSuccess: 'জরুরি সতর্কতা সকল নিবন্ধিত সদস্যের কাছে পাঠানো হয়েছে।',
  suspendedTitle: 'আপনার অ্যাকাউন্ট সাময়িকভাবে স্থগিত করা হয়েছে',
  suspendedDesc: 'অ্যাডমিন আপনার অ্যাকাউন্ট স্থগিত করেছেন। পুনরায় সক্রিয় করতে সুপার অ্যাডমিনের সাথে যোগাযোগ করুন।',
  gpsLabel: 'জিপিএস অবস্থান',
  gpsActive: 'জিপিএস সক্রিয়',
  gpsUnavailable: 'জিপিএস বন্ধ / অনুপলব্ধ',
  gpsRetry: 'আবার চেষ্টা করুন',
  feedTitle: 'সাম্প্রতিক জরুরি সতর্কতা',
  feedFilterAll: 'সবগুলো',
  feedFilterActive: 'চলমান',
  feedFilterResolved: 'সমাধান হয়েছে',
  feedEmpty: 'এই মুহূর্তে কোনো জরুরি সতর্কতা নেই।',
  statusActive: 'জরুরি চলমান',
  statusResolved: 'সমাধান হয়েছে',
  reportedBy: 'বার্তাদাতা',
  locationLabel: 'অবস্থান',
  openInMaps: 'মানচিত্রে দেখুন',
  markResolved: 'সমাধান চিহ্নিত করুন',
  deleteAlert: 'সতর্কতা মুছুন',
  sirenActiveLabel: 'জরুরি সাইরেন সক্রিয়',
  muteSiren: 'শব্দ বন্ধ করুন',
  unmuteSiren: 'শব্দ চালু করুন',
  profileTitle: 'সদস্য প্রোফাইল',
  profilePrivatePhoneTitle: 'ব্যক্তিগত ফোন নম্বর (গোপন)',
  profilePrivatePhoneDesc: 'এই নম্বরটি শুধুমাত্র আপনি এবং সুপার অ্যাডমিন দেখতে পারবেন।',
  updateProfile: 'তথ্য হালনাগাদ করুন',
  profileUpdated: 'প্রোফাইল সফলভাবে হালনাগাদ হয়েছে।',
  roleSuperAdmin: 'সুপার অ্যাডমিন',
  roleMember: 'নিবন্ধিত সদস্য',
  statusMemberActive: 'সক্রিয়',
  statusMemberSuspended: 'স্থগিত',
  adminTitle: 'সুপার অ্যাডমিন ড্যাশবোর্ড',
  adminSubtitle: 'একক সুপার অ্যাডমিন নিয়ন্ত্রণ প্যানেল — সদস্য ব্যবস্থাপনা ও ফোন নম্বর যাচাই',
  adminMembersCount: 'মোট সদস্য',
  adminActiveAlertsCount: 'চলমান সতর্কতা',
  adminColMember: 'সদস্য',
  adminColLocation: 'গ্রাম ও ওয়ার্ড',
  adminColPhone: 'মোবাইল নম্বর',
  adminColStatus: 'অবস্থা',
  adminColActions: 'পদক্ষেপ',
  adminSuspend: 'স্থগিত করুন',
  adminActivate: 'সক্রিয় করুন',
  adminDeleteMember: 'অ্যাকাউন্ট মুছুন',
  adminConfirmDeleteTitle: 'সদস্য অ্যাকাউন্ট মুছে ফেলবেন?',
  adminConfirmDeleteBody: 'এই সদস্যের প্রোফাইল ও ফোন নম্বর স্থায়ীভাবে মুছে যাবে।',
  adminPhoneHidden: 'অজানা',
  androidNoticeTitle: 'অ্যান্ড্রয়েড অ্যাপ ও লক-স্ক্রিন পুশ নোট',
  androidNoticeBody:
    'পূর্ণাঙ্গ অ্যান্ড্রয়েড কোটলিন সোর্স কোড (/android/) এবং FCM ক্লাউড ফাংশন (/firebase/functions/) প্রজেক্টে যুক্ত আছে। ওয়েব প্রিভিউয়ে রিয়েল-টাইম ফায়ারবেস ডাটাবেজ ও অডিও অ্যালার্ট সক্রিয় রয়েছে; আসল APK তৈরি ও লক-স্ক্রিন টেস্ট Android Studio ও প্রকৃত অ্যান্ড্রয়েড ডিভাইসে সম্পন্ন করতে হবে।',
  justNow: 'এইমাত্র',
  errorTitle: 'একটি সমস্যা হয়েছে',
  errorRetry: 'পুনরায় চেষ্টা করুন',
};

const en: Translations = {
  appName: 'Gram Prohori',
  appSubtitle: 'Bangladesh Rural Community Emergency Alert Network',
  navEmergency: 'Emergency',
  navAlerts: 'Alerts',
  navProfile: 'Profile',
  navAdmin: 'Admin',
  signInWithGoogle: 'Sign in with Google',
  signOut: 'Sign Out',
  authHeroTitle: 'Alert the entire village in one tap',
  authHeroDesc:
    'Broadcast Theft/Robbery, Fire, or Medical emergencies with live location to all registered community members — with zero text typing.',
  authPrivacyNote: 'Member phone numbers stay strictly hidden from ordinary members.',
  authZeroTextNote: 'No text-writing required during emergencies — three oversized one-tap buttons only.',
  registerTitle: 'Complete Member Registration',
  registerSubtitle: 'Add your village details and mobile number to send or receive community alerts.',
  fieldFullName: 'Full Name',
  fieldFullNamePlaceholder: 'e.g. Karim Mia',
  fieldVillage: 'Village / Para',
  fieldVillagePlaceholder: 'e.g. Shibpur Purbo Para',
  fieldWard: 'Ward / Union',
  fieldWardPlaceholder: 'e.g. Ward 3, Kaliganj',
  fieldPhone: 'Mobile Number (Visible to Super Admin Only)',
  fieldPhonePlaceholder: '017XXXXXXXX',
  fieldPhonePrivacyHint: 'For safety and privacy, ordinary members can never view your phone number.',
  saveRegistration: 'Complete Registration',
  saving: 'Saving...',
  errNameLength: 'Name must be between 2 and 80 characters.',
  errVillageLength: 'Village / Para must be at least 2 characters.',
  errWardLength: 'Please enter your Ward or Union.',
  errPhoneFormat: 'Enter a valid Bangladesh mobile number (e.g. 01712345678).',
  emergencySectionTitle: 'Send Emergency Alert',
  emergencySectionHint: 'Tap an emergency type — your GPS and village location attach automatically.',
  emergencyNoTextRule: 'Text-free reporting: strictly one-tap emergency categories only.',
  btnTheftTitle: 'Theft / Robbery',
  btnTheftSub: 'Intrusion, burglary, or highway robbery alert',
  btnFireTitle: 'Fire',
  btnFireSub: 'Active fire — immediate community rescue needed',
  btnMedicalTitle: 'Medical / Other',
  btnMedicalSub: 'Critical illness, accident, or urgent crisis',
  confirmModalTitle: 'Confirm Emergency Broadcast',
  confirmModalLocationLabel: 'Location & GPS Fix',
  confirmModalCapturingGps: 'Acquiring GPS coordinates...',
  confirmModalGpsReady: 'Live GPS coordinates locked',
  confirmModalGpsFallback: 'GPS unavailable — registered village & ward will be sent',
  confirmSendNow: 'Broadcast Alert Now',
  confirmCancel: 'Cancel',
  sendingAlert: 'Broadcasting...',
  alertSentSuccess: 'Emergency alert broadcast to all registered community members.',
  suspendedTitle: 'Account Suspended',
  suspendedDesc: 'Your membership has been suspended by the Super Admin. Contact the Super Admin to restore access.',
  gpsLabel: 'GPS Status',
  gpsActive: 'GPS Ready',
  gpsUnavailable: 'GPS Unavailable',
  gpsRetry: 'Refresh GPS',
  feedTitle: 'Community Alert Feed',
  feedFilterAll: 'All',
  feedFilterActive: 'Active',
  feedFilterResolved: 'Resolved',
  feedEmpty: 'No emergency alerts reported.',
  statusActive: 'Active Emergency',
  statusResolved: 'Resolved',
  reportedBy: 'Reported by',
  locationLabel: 'Location',
  openInMaps: 'Open Map',
  markResolved: 'Mark Resolved',
  deleteAlert: 'Delete Alert',
  sirenActiveLabel: 'Emergency Alarm Active',
  muteSiren: 'Mute Alarm',
  unmuteSiren: 'Enable Sound',
  profileTitle: 'Member Profile',
  profilePrivatePhoneTitle: 'Private Phone Number',
  profilePrivatePhoneDesc: 'Stored in an isolated Firestore record accessible only to you and the Super Admin.',
  updateProfile: 'Save Changes',
  profileUpdated: 'Profile updated successfully.',
  roleSuperAdmin: 'Super Admin',
  roleMember: 'Registered Member',
  statusMemberActive: 'Active',
  statusMemberSuspended: 'Suspended',
  adminTitle: 'Super Admin Dashboard',
  adminSubtitle: 'Single Super Admin control panel — manage members, view private phone numbers, and moderate alerts',
  adminMembersCount: 'Total Members',
  adminActiveAlertsCount: 'Active Alerts',
  adminColMember: 'Member',
  adminColLocation: 'Village & Ward',
  adminColPhone: 'Private Phone',
  adminColStatus: 'Status',
  adminColActions: 'Actions',
  adminSuspend: 'Suspend',
  adminActivate: 'Activate',
  adminDeleteMember: 'Delete Account',
  adminConfirmDeleteTitle: 'Delete Member Account?',
  adminConfirmDeleteBody: 'This permanently deletes the member profile and private phone record.',
  adminPhoneHidden: 'Unavailable',
  androidNoticeTitle: 'Android APK & Push Delivery Status',
  androidNoticeBody:
    'Complete native Android Kotlin source (/android/) and FCM Cloud Functions (/firebase/functions/) are included. This web companion uses live Firebase Auth & Firestore; APK compilation and real-device lock-screen FCM testing must be completed via Android Studio on physical Android devices.',
  justNow: 'Just now',
  errorTitle: 'Something went wrong',
  errorRetry: 'Try Again',
};

export const translations: Record<Language, Translations> = { bn, en };

export function getEmergencyLabel(type: EmergencyType, lang: Language): string {
  const t = translations[lang];
  switch (type) {
    case 'THEFT_ROBBERY':
      return t.btnTheftTitle;
    case 'FIRE':
      return t.btnFireTitle;
    case 'MEDICAL_OTHER':
      return t.btnMedicalTitle;
  }
}
