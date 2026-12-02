-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod
-keep class com.gramprohori.app.model.** { *; }
-keepclassmembers class com.gramprohori.app.model.** { *; }

# Keep Firebase Firestore & Play Services Auth / Location / Messaging classes
-keepattributes SourceFile,LineNumberTable
-keep class com.google.firebase.** { *; }
-dontwarn com.google.firebase.**
-keep class com.google.android.gms.** { *; }
-dontwarn com.google.android.gms.**
