import { EmergencyType, Language } from './types';

interface Translations {
  appName: string;
  appSubtitle: string;
  navEmergency: string;
  navAlerts: string;
  navProfile: string;
  navAiAssistant: string;
  navAdmin: string;
  signInWithGoogle: string;
  signInWithEmail: string;
  createEmailAccount: string;
  switchToRegister: string;
  switchToSignIn: string;
  emailLabel: string;
  passwordLabel: string;
  orEmailDivider: string;
  verifyEmailTitle: string;
  verifyEmailDesc: string;
  verifyEmailRefresh: string;
  verifyEmailResend: string;
  verifyEmailSent: string;
  verifyEmailNotYet: string;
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
  pendingTitle: string;
  pendingDesc: string;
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
  statusMemberPending: string;
  statusMemberActive: string;
  statusMemberSuspended: string;
  adminTitle: string;
  adminSubtitle: string;
  adminMembersCount: string;
  adminPendingCount: string;
  adminActiveAlertsCount: string;
  adminColMember: string;
  adminColLocation: string;
  adminColPhone: string;
  adminColStatus: string;
  adminColActions: string;
  adminApprove: string;
  adminReject: string;
  adminSuspend: string;
  adminActivate: string;
  adminDeleteMember: string;
  adminConfirmDeleteTitle: string;
  adminConfirmDeleteBody: string;
  adminPhoneHidden: string;
  adminSettingsTitle: string;
  adminSettingsCommunityName: string;
  adminSettingsSiren: string;
  adminSettingsDefaultLang: string;
  adminSettingsSave: string;
  adminSettingsSaved: string;
  androidNoticeTitle: string;
  androidNoticeBody: string;
  justNow: string;
  errorTitle: string;
  errorRetry: string;
  contactsTitle: string;
  contactsAddressHeading: string;
  contactsCallNow: string;
  contactsFireHotlineTitle: string;
  contactsFireHotlineSub: string;
  contactsPoliceHotlineTitle: string;
  contactsPoliceHotlineSub: string;
  contactsAmbulanceHotlineTitle: string;
  contactsAmbulanceHotlineSub: string;
  contactsVerifiedLocalTitle: string;
  contactsPoliceLocalSub: string;
  contactsFireLocalSub: string;
  contactsAmbulanceLocalSub: string;
  contactsSecondaryAmbulanceTitle: string;
  adminContactsTitle: string;
  adminContactsPoliceLabel: string;
  adminContactsPolicePhone: string;
  adminContactsFireLabel: string;
  adminContactsFirePhone: string;
  adminContactsAmbulanceLabel: string;
  adminContactsAmbulancePhone: string;
  adminContactsSecondaryAmbulancePhone: string;
  adminContactsSave: string;
  adminContactsSaved: string;
  adminContactsInvalidPhone: string;
  aiTitle: string;
  aiSubtitle: string;
  aiRoleAdminBadge: string;
  aiRoleMemberBadge: string;
  aiInputPlaceholder: string;
  aiSendBtn: string;
  aiThinking: string;
  aiQuickPromptsLabel: string;
  aiSecurityNotice: string;
  issueSectionTitle: string;
  issueCategoryLabel: string;
  issueSummaryLabel: string;
  issueSummaryPlaceholder: string;
  issueDetailsLabel: string;
  issueDetailsPlaceholder: string;
  issueSubmitBtn: string;
  issueSubmittedSuccess: string;
  issueOwnHistoryTitle: string;
  issueEmpty: string;
  issueStatusOpen: string;
  issueStatusResolved: string;
  adminIssuesTitle: string;
  adminIssueNotePlaceholder: string;
  adminIssueResolveBtn: string;
  adminIssueReopenBtn: string;
  adminIssueDeleteBtn: string;
  contactsLastUpdatedLabel: string;
  contactsDefaultSyncedNote: string;
  contactsCatPolice: string;
  contactsCatFire: string;
  contactsCatAmbulance: string;
  contactsCatHospital: string;
  contactsCatOther: string;
  adminDynamicContactsTitle: string;
  adminDynamicContactsSubtitle: string;
  adminContactSeedDefaultsBtn: string;
  adminContactCategoryLabel: string;
  adminContactNameLabel: string;
  adminContactPhoneLabel: string;
  adminContactLocationLabel: string;
  adminContactOrderLabel: string;
  adminContactAddBtn: string;
  adminContactSaveEditBtn: string;
  adminContactCancelEditBtn: string;
  adminContactEditBtn: string;
  adminContactDeleteBtn: string;
  adminContactInvalidPhone: string;
  adminContactInvalidFields: string;
  adminContactSaved: string;
  adminContactDeleted: string;
}

const bn: Translations = {
  appName: 'গ্রাম প্রহরী',
  appSubtitle: 'বাংলাদেশ গ্রামীণ জরুরি সতর্কতা নেটওয়ার্ক',
  navEmergency: 'জরুরি',
  navAlerts: 'সতর্কতা',
  navProfile: 'প্রোফাইল',
  navAiAssistant: 'গ্রাম প্রহরী এআই সহায়ক',
  navAdmin: 'অ্যাডমিন',
  signInWithGoogle: 'গুগল দিয়ে লগইন করুন',
  signInWithEmail: 'ইমেইল দিয়ে লগইন করুন',
  createEmailAccount: 'ইমেইল দিয়ে নতুন অ্যাকাউন্ট খুলুন',
  switchToRegister: 'নতুন অ্যাকাউন্ট তৈরি করতে চান? নিবন্ধন করুন',
  switchToSignIn: 'আগেই অ্যাকাউন্ট আছে? লগইন করুন',
  emailLabel: 'ইমেইল ঠিকানা',
  passwordLabel: 'পাসওয়ার্ড',
  orEmailDivider: 'অথবা ইমেইল ও পাসওয়ার্ড দিয়ে',
  verifyEmailTitle: 'আপনার ইমেইল যাচাই করুন',
  verifyEmailDesc:
    'আপনার ইমেইল ঠিকানায় একটি যাচাইকরণ লিংক পাঠানো হয়েছে। লিংকটি নিশ্চিত করে নিচের রিফ্রেশ বোতামে চাপুন।',
  verifyEmailRefresh: 'যাচাই সম্পন্ন — রিফ্রেশ করুন',
  verifyEmailResend: 'যাচাইকরণ ইমেইল আবার পাঠান',
  verifyEmailSent: 'নতুন যাচাইকরণ ইমেইল পাঠানো হয়েছে।',
  verifyEmailNotYet: 'ইমেইল এখনও যাচাই হয়নি। অনুগ্রহ করে ইনবক্স বা স্প্যাম ফোল্ডার দেখুন।',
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
  alertSentSuccess: 'জরুরি সতর্কতা সকল অনুমোদিত সদস্যের কাছে পাঠানো হয়েছে।',
  pendingTitle: 'সুপার অ্যাডমিনের অনুমোদনের অপেক্ষায়',
  pendingDesc:
    'আপনার সদস্য নিবন্ধন সফলভাবে জমা হয়েছে। সুপার অ্যাডমিন অনুমোদন করলে জরুরি সতর্কতা বোতাম ও পুশ নোটিফিকেশন স্বয়ংক্রিয়ভাবে চালু হবে।',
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
  statusMemberPending: 'অনুমোদন বাকি',
  statusMemberActive: 'অনুমোদিত',
  statusMemberSuspended: 'স্থগিত',
  adminTitle: 'সুপার অ্যাডমিন ড্যাশবোর্ড',
  adminSubtitle: 'একক সুপার অ্যাডমিন নিয়ন্ত্রণ প্যানেল — সদস্য অনুমোদন, ফোন নম্বর যাচাই, সতর্কতা ও অ্যাপ সেটিংস',
  adminMembersCount: 'মোট সদস্য',
  adminPendingCount: 'অপেক্ষমান অনুমোদন',
  adminActiveAlertsCount: 'চলমান সতর্কতা',
  adminColMember: 'সদস্য',
  adminColLocation: 'গ্রাম ও ওয়ার্ড',
  adminColPhone: 'মোবাইল নম্বর',
  adminColStatus: 'অবস্থা',
  adminColActions: 'পদক্ষেপ',
  adminApprove: 'অনুমোদন করুন',
  adminReject: 'প্রত্যাখ্যান',
  adminSuspend: 'স্থগিত করুন',
  adminActivate: 'সক্রিয় করুন',
  adminDeleteMember: 'অ্যাকাউন্ট মুছুন',
  adminConfirmDeleteTitle: 'সদস্য অ্যাকাউন্ট মুছে ফেলবেন?',
  adminConfirmDeleteBody: 'এই সদস্যের প্রোফাইল ও ফোন নম্বর স্থায়ীভাবে মুছে যাবে।',
  adminPhoneHidden: 'অজানা',
  adminSettingsTitle: 'অ্যাপ সেটিংস (শুধু সুপার অ্যাডমিন)',
  adminSettingsCommunityName: 'কমিউনিটির নাম',
  adminSettingsSiren: 'নতুন সতর্কতায় জরুরি সাইরেন অ্যালার্ম চালু রাখুন',
  adminSettingsDefaultLang: 'ডিফল্ট ভাষা',
  adminSettingsSave: 'সেটিংস সংরক্ষণ করুন',
  adminSettingsSaved: 'অ্যাপ সেটিংস সংরক্ষিত হয়েছে।',
  androidNoticeTitle: 'অ্যান্ড্রয়েড অ্যাপ ও পুশ ডেলিভারি তথ্য',
  androidNoticeBody:
    'পূর্ণাঙ্গ অ্যান্ড্রয়েড কোটলিন সোর্স কোড (/android/) এবং FCM ক্লাউড ফাংশন (/firebase/functions/) প্রজেক্টে যুক্ত আছে। লক-স্ক্রিন পুশ নোটিফিকেশন ও আসল APK চালুর জন্য Android build ও Firebase Cloud Functions deploy সম্পন্ন করতে হবে।',
  justNow: 'এইমাত্র',
  errorTitle: 'একটি সমস্যা হয়েছে',
  errorRetry: 'পুনরায় চেষ্টা করুন',
  contactsTitle: 'জরুরি যোগাযোগ (সরাসরি কল)',
  contactsAddressHeading: 'মদন মোহন পুর জরুরি সেবা এলাকা',
  contactsCallNow: 'এখনই কল করুন',
  contactsFireHotlineTitle: 'ফায়ার সার্ভিস — ১০২',
  contactsFireHotlineSub: 'জাতীয় ফায়ার সার্ভিস হটলাইন',
  contactsPoliceHotlineTitle: 'পুলিশ — ৯৯৯',
  contactsPoliceHotlineSub: 'জাতীয় জরুরি পুলিশ সেবা',
  contactsAmbulanceHotlineTitle: 'অ্যাম্বুলেন্স — ৯৯৯',
  contactsAmbulanceHotlineSub: 'জাতীয় জরুরি অ্যাম্বুলেন্স সেবা',
  contactsVerifiedLocalTitle: 'যাচাইকৃত স্থানীয় ও নিকটস্থ নম্বর',
  contactsPoliceLocalSub: 'নবাবগঞ্জ থানা, ঢাকা (সরকারি নম্বর)',
  contactsFireLocalSub: 'ফায়ার সার্ভিস ও সিভিল ডিফেন্স (সরকারি)',
  contactsAmbulanceLocalSub: 'নবাবগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স',
  contactsSecondaryAmbulanceTitle: 'জরুরি স্বাস্থ্য ও অ্যাম্বুলেন্স (বিকল্প)',
  adminContactsTitle: 'স্থানীয় জরুরি নম্বর হালনাগাদ (শুধু সুপার অ্যাডমিন)',
  adminContactsPoliceLabel: 'নবাবগঞ্জ থানার নাম/লেবেল',
  adminContactsPolicePhone: 'নবাবগঞ্জ থানার সরাসরি নম্বর',
  adminContactsFireLabel: 'নিকটস্থ ফায়ার স্টেশনের নাম/লেবেল',
  adminContactsFirePhone: 'নিকটস্থ ফায়ার স্টেশনের সরাসরি নম্বর',
  adminContactsAmbulanceLabel: 'অ্যাম্বুলেন্স সেবাদাতার নাম/লেবেল',
  adminContactsAmbulancePhone: 'প্রাথমিক অ্যাম্বুলেন্স নম্বর',
  adminContactsSecondaryAmbulancePhone: 'বিকল্প অ্যাম্বুলেন্স / স্বাস্থ্য কমপ্লেক্স নম্বর',
  adminContactsSave: 'জরুরি নম্বর সংরক্ষণ করুন',
  adminContactsSaved: 'স্থানীয় জরুরি নম্বর সংরক্ষিত হয়েছে।',
  adminContactsInvalidPhone: 'সঠিক ফোন নম্বর লিখুন (শুধু সংখ্যা, + বা - ব্যবহার করুন)।',
  aiTitle: 'Gram Prohori AI Assistant (এআই সহায়ক)',
  aiSubtitle: 'অ্যাপ ব্যবহারের নিয়ম, জরুরি সতর্কতা, নোটিফিকেশন সেটিংস ও কারিগরি সমস্যার সমাধান জানুন',
  aiRoleAdminBadge: 'যাচাইকৃত সুপার অ্যাডমিন মোড',
  aiRoleMemberBadge: 'সাধারণ সদস্য মোড',
  aiInputPlaceholder: 'বাংলা বা ইংরেজিতে আপনার প্রশ্ন লিখুন...',
  aiSendBtn: 'জিজ্ঞাসা করুন',
  aiThinking: 'উত্তর তৈরি হচ্ছে...',
  aiQuickPromptsLabel: 'দ্রুত প্রশ্ন বেছে নিন:',
  aiSecurityNotice:
    'নিরাপত্তা নীতি: এআই সহায়ক কখনোই অ্যাডমিন অনুমতি ছাড়িয়ে কাজ করে না বা অন্য সদস্যদের গোপন ফোন নম্বর প্রকাশ করে না।',
  issueSectionTitle: 'কারিগরি সমস্যা রিপোর্ট করুন',
  issueCategoryLabel: 'সমস্যার ধরন',
  issueSummaryLabel: 'সংক্ষিপ্ত শিরোনাম',
  issueSummaryPlaceholder: 'যেমন: লক স্ক্রিনে অ্যালার্ম আসছে না',
  issueDetailsLabel: 'বিস্তারিত বিবরণ',
  issueDetailsPlaceholder: 'কখন ও কোন ফোনে সমস্যা হচ্ছে তা লিখুন...',
  issueSubmitBtn: 'রিপোর্ট পাঠান',
  issueSubmittedSuccess: 'আপনার কারিগরি সমস্যা রিপোর্ট সফলভাবে জমা হয়েছে।',
  issueOwnHistoryTitle: 'আপনার পাঠানো রিপোর্টসমূহ',
  issueEmpty: 'এখনো কোনো কারিগরি সমস্যা রিপোর্ট করা হয়নি।',
  issueStatusOpen: 'পর্যালোচনাধীন',
  issueStatusResolved: 'সমাধান হয়েছে',
  adminIssuesTitle: 'সদস্যদের কারিগরি সমস্যা রিপোর্ট (সুপার অ্যাডমিন)',
  adminIssueNotePlaceholder: 'সমাধানের মন্তব্য লিখুন (ঐচ্ছিক)',
  adminIssueResolveBtn: 'সমাধান চিহ্নিত করুন',
  adminIssueReopenBtn: 'পুনরায় খুলুন',
  adminIssueDeleteBtn: 'মুছুন',
  contactsLastUpdatedLabel: 'সর্বশেষ হালনাগাদ',
  contactsDefaultSyncedNote: 'যাচাইকৃত সরকারি প্রাথমিক নম্বর প্রদর্শিত হচ্ছে',
  contactsCatPolice: 'থানা / পুলিশ',
  contactsCatFire: 'ফায়ার সার্ভিস',
  contactsCatAmbulance: 'অ্যাম্বুলেন্স',
  contactsCatHospital: 'হাসপাতাল',
  contactsCatOther: 'অন্যান্য জরুরি',
  adminDynamicContactsTitle: 'ডায়নামিক জরুরি যোগাযোগ পরিচালনা (শুধু সুপার অ্যাডমিন)',
  adminDynamicContactsSubtitle:
    'এখান থেকে থানা, ফায়ার সার্ভিস, অ্যাম্বুলেন্স, হাসপাতাল ও অন্যান্য জরুরি নম্বর যোগ, পরিবর্তন বা মুছে ফেললে সকল সদস্যের ফোনে অ্যাপ আপডেট ছাড়াই স্বয়ংক্রিয়ভাবে তা আপডেট হয়ে যাবে।',
  adminContactSeedDefaultsBtn: 'নবাবগঞ্জের প্রাথমিক নম্বর লোড করুন',
  adminContactCategoryLabel: 'সেবার ধরন',
  adminContactNameLabel: 'প্রতিষ্ঠান বা ব্যক্তির নাম',
  adminContactPhoneLabel: 'ফোন নম্বর',
  adminContactLocationLabel: 'অবস্থান / এলাকা',
  adminContactOrderLabel: 'ক্রম (Order)',
  adminContactAddBtn: 'নতুন যোগাযোগ যোগ করুন',
  adminContactSaveEditBtn: 'পরিবর্তন সংরক্ষণ করুন',
  adminContactCancelEditBtn: 'বাতিল করুন',
  adminContactEditBtn: 'সম্পাদনা',
  adminContactDeleteBtn: 'মুছুন',
  adminContactInvalidPhone: 'সঠিক ফোন নম্বর দিন (যেমন: 017XXXXXXXX, 02223355555, বা 999)।',
  adminContactInvalidFields: 'নাম এবং অবস্থান কমপক্ষে ২ অক্ষরের হতে হবে।',
  adminContactSaved: 'জরুরি যোগাযোগ সংরক্ষিত হয়েছে এবং সকল সদস্যের কাছে লাইভ আপডেট হয়েছে।',
  adminContactDeleted: 'জরুরি যোগাযোগ মুছে ফেলা হয়েছে।',
};

const en: Translations = {
  appName: 'Gram Prohori',
  appSubtitle: 'Bangladesh Rural Community Emergency Alert Network',
  navEmergency: 'Emergency',
  navAlerts: 'Alerts',
  navProfile: 'Profile',
  navAiAssistant: 'Gram Prohori AI Assistant',
  navAdmin: 'Admin',
  signInWithGoogle: 'Sign in with Google',
  signInWithEmail: 'Sign in with Email',
  createEmailAccount: 'Create Account with Email',
  switchToRegister: 'New member? Create an email account',
  switchToSignIn: 'Already have an account? Sign in',
  emailLabel: 'Email Address',
  passwordLabel: 'Password',
  orEmailDivider: 'Or continue with Email & Password',
  verifyEmailTitle: 'Verify Your Email Address',
  verifyEmailDesc:
    'A verification link was sent to your email address. Click the link, then press Refresh below.',
  verifyEmailRefresh: 'I Have Verified — Refresh',
  verifyEmailResend: 'Resend Verification Email',
  verifyEmailSent: 'Verification email sent. Please check your inbox.',
  verifyEmailNotYet: 'Email is not verified yet. Please check your inbox or spam folder.',
  signOut: 'Sign Out',
  authHeroTitle: 'Alert the entire village in one tap',
  authHeroDesc:
    'Broadcast Theft/Robbery, Fire, or Medical emergencies with live location to all approved community members — with zero text typing.',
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
  alertSentSuccess: 'Emergency alert broadcast to all approved community members.',
  pendingTitle: 'Awaiting Super Admin Approval',
  pendingDesc:
    'Your member registration has been submitted. Once the Super Admin approves your account, emergency reporting and community alerts will unlock automatically.',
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
  statusMemberPending: 'Pending Approval',
  statusMemberActive: 'Approved',
  statusMemberSuspended: 'Suspended',
  adminTitle: 'Super Admin Dashboard',
  adminSubtitle: 'Single Super Admin control panel — approve registrations, view private phone numbers, moderate alerts, and configure app settings',
  adminMembersCount: 'Total Members',
  adminPendingCount: 'Pending Approvals',
  adminActiveAlertsCount: 'Active Alerts',
  adminColMember: 'Member',
  adminColLocation: 'Village & Ward',
  adminColPhone: 'Private Phone',
  adminColStatus: 'Status',
  adminColActions: 'Actions',
  adminApprove: 'Approve',
  adminReject: 'Reject',
  adminSuspend: 'Suspend',
  adminActivate: 'Activate',
  adminDeleteMember: 'Delete Account',
  adminConfirmDeleteTitle: 'Delete Member Account?',
  adminConfirmDeleteBody: 'This permanently deletes the member profile and private phone record.',
  adminPhoneHidden: 'Unavailable',
  adminSettingsTitle: 'App Settings (Super Admin Only)',
  adminSettingsCommunityName: 'Community Name',
  adminSettingsSiren: 'Enable emergency alarm sound for active alerts',
  adminSettingsDefaultLang: 'Default Language',
  adminSettingsSave: 'Save Settings',
  adminSettingsSaved: 'App settings saved.',
  androidNoticeTitle: 'Android APK & Push Delivery Status',
  androidNoticeBody:
    'Complete native Android Kotlin source (/android/) and FCM Cloud Functions (/firebase/functions/) are included. This web companion uses live Firebase Auth & Firestore; APK compilation and real-device lock-screen FCM testing require Android SDK build + Cloud Functions deployment.',
  justNow: 'Just now',
  errorTitle: 'Something went wrong',
  errorRetry: 'Try Again',
  contactsTitle: 'Emergency Contacts (Direct Call)',
  contactsAddressHeading: 'Madan Mohan Pur Service Area',
  contactsCallNow: 'CALL NOW',
  contactsFireHotlineTitle: 'Fire Service – 102',
  contactsFireHotlineSub: 'National Fire Service Hotline',
  contactsPoliceHotlineTitle: 'Police – 999',
  contactsPoliceHotlineSub: 'National Emergency Police Service',
  contactsAmbulanceHotlineTitle: 'Ambulance – 999',
  contactsAmbulanceHotlineSub: 'National Emergency Ambulance Service',
  contactsVerifiedLocalTitle: 'Verified Local & Nearest Station Contacts',
  contactsPoliceLocalSub: 'Nawabganj Police Station, Dhaka (Official)',
  contactsFireLocalSub: 'Fire Service & Civil Defence (Official)',
  contactsAmbulanceLocalSub: 'Nawabganj Upazila Health Complex',
  contactsSecondaryAmbulanceTitle: 'Emergency Health & Ambulance (Secondary)',
  adminContactsTitle: 'Update Local Emergency Contacts (Super Admin Only)',
  adminContactsPoliceLabel: 'Police Station Label',
  adminContactsPolicePhone: 'Nawabganj Police Station Direct Phone',
  adminContactsFireLabel: 'Nearest Fire Station Label',
  adminContactsFirePhone: 'Nearest Fire Station Direct Phone',
  adminContactsAmbulanceLabel: 'Ambulance Provider Label',
  adminContactsAmbulancePhone: 'Primary Ambulance Phone',
  adminContactsSecondaryAmbulancePhone: 'Secondary Ambulance Phone',
  adminContactsSave: 'Save Emergency Contacts',
  adminContactsSaved: 'Local emergency contacts saved.',
  adminContactsInvalidPhone: 'Enter valid phone numbers (digits, +, or - only, max 20 chars).',
  aiTitle: 'Gram Prohori AI Assistant',
  aiSubtitle: 'Get bilingual guidance on emergency alerts, app settings, and troubleshooting errors',
  aiRoleAdminBadge: 'Verified Super Admin Mode',
  aiRoleMemberBadge: 'Member Support Mode',
  aiInputPlaceholder: 'Ask a question in Bengali or English...',
  aiSendBtn: 'Ask Assistant',
  aiThinking: 'Analyzing...',
  aiQuickPromptsLabel: 'Quick troubleshooting prompts:',
  aiSecurityNotice:
    'Security Guardrail: The AI Assistant never bypasses Admin authorization and never accesses or reveals private member phone numbers.',
  issueSectionTitle: 'Report a Technical Issue',
  issueCategoryLabel: 'Issue Category',
  issueSummaryLabel: 'Short Summary',
  issueSummaryPlaceholder: 'e.g. Lock-screen alarm delayed on Xiaomi phone',
  issueDetailsLabel: 'Details',
  issueDetailsPlaceholder: 'Describe what happened and any error shown...',
  issueSubmitBtn: 'Submit Issue Report',
  issueSubmittedSuccess: 'Technical issue report submitted to the Super Admin.',
  issueOwnHistoryTitle: 'Your Submitted Issue Reports',
  issueEmpty: 'No technical issue reports submitted yet.',
  issueStatusOpen: 'Open',
  issueStatusResolved: 'Resolved',
  adminIssuesTitle: 'Technical Issue Reports (Super Admin Only)',
  adminIssueNotePlaceholder: 'Resolution note (optional)',
  adminIssueResolveBtn: 'Mark Resolved',
  adminIssueReopenBtn: 'Reopen',
  adminIssueDeleteBtn: 'Delete',
  contactsLastUpdatedLabel: 'Last updated',
  contactsDefaultSyncedNote: 'Showing verified baseline directory',
  contactsCatPolice: 'Police Station',
  contactsCatFire: 'Fire Service',
  contactsCatAmbulance: 'Ambulance',
  contactsCatHospital: 'Hospital',
  contactsCatOther: 'Other Emergency',
  adminDynamicContactsTitle: 'Dynamic Emergency Contacts Manager (Super Admin Only)',
  adminDynamicContactsSubtitle:
    'Add, edit, or delete Police Station, Fire Service, Ambulance, Hospital, and Other contacts. Every change syncs automatically to all members without reinstalling the APK.',
  adminContactSeedDefaultsBtn: 'Load Verified Nawabganj Defaults',
  adminContactCategoryLabel: 'Service Category',
  adminContactNameLabel: 'Contact Name',
  adminContactPhoneLabel: 'Phone Number',
  adminContactLocationLabel: 'Location / Area',
  adminContactOrderLabel: 'Display Order',
  adminContactAddBtn: 'Add Emergency Contact',
  adminContactSaveEditBtn: 'Save Contact Changes',
  adminContactCancelEditBtn: 'Cancel Edit',
  adminContactEditBtn: 'Edit',
  adminContactDeleteBtn: 'Delete',
  adminContactInvalidPhone: 'Enter a valid emergency phone number (digits, spaces, +, or -; 3-20 characters).',
  adminContactInvalidFields: 'Contact name and location must be at least 2 characters.',
  adminContactSaved: 'Emergency contact saved and synced live to all community members.',
  adminContactDeleted: 'Emergency contact removed.',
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
