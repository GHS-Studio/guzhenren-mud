# ProGuard 规则
# WebView 项目基本无需混淆，保持默认即可
-keep class com.guzhenren.mud.** { *; }
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-dontwarn android.webkit.**
