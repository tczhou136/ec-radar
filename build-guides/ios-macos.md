# 择物集 — iOS / macOS 构建指南
## 要求
macOS Sonoma + Xcode 15.4+ + Node.js 20+
## 步骤
cd v3
node node_modules/@capacitor/cli/bin/capacitor sync ios
npx cap open ios
# Xcode → Archive → Distribute
## 构建脚本
# iOS Debug
xcodebuild -workspace ios/App/App.xcworkspace -scheme App -configuration Debug -destination 'platform=iOS Simulator,name=iPhone 15 Pro'
# iOS Release Archive
xcodebuild -workspace ios/App/App.xcworkspace -scheme App -configuration Release -archivePath build/App.xcarchive archive
# macOS Archive
xcodebuild -workspace ios/App/App.xcworkspace -scheme App -configuration Release -destination 'platform=macOS,arch=x86_64' -archivePath build/App-mac.xcarchive archive

