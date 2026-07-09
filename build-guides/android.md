# 择物集 — Android 构建指南
## 环境要求
- JDK 17+
- Android SDK（API 36）
- Gradle Wrapper（cap sync android 自动生成）
## Debug APK
cd android
set JAVA_HOME=C:\Program Files\Microsoft\jdk-17.0.19.10-hotspot
set ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk
gradlew.bat assembleDebug
输出: android/app/build/outputs/apk/debug/app-debug.apk
## Release APK
cd android
set JAVA_HOME=C:\Program Files\Microsoft\jdk-17.0.19.10-hotspot
set ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk
gradlew.bat assembleRelease
输出: android/app/build/outputs/apk/release/app-release.apk
## 签名
证书: android/app/guizhong-release.keystore (alias: guizhong, pwd: guizhong2024)

