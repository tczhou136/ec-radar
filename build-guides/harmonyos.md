# 择物集 — HarmonyOS 构建指南
## 方案一：PWA（推荐）
将 frontend/ 部署到静态服务器，浏览器访问后添加到桌面。
## 方案二：WebView 壳工程
DevEco Studio → 创建 Empty Ability → 包名 com.guizhong.bijia
entry/src/main/ets/pages/index.ets:
@Entry @Component struct Index {
  @State url: string = 'http://YOUR_SERVER:8921'
  build() { Column() { Web({ src: this.url }).width('100%').height('100%') } }
}
配置 module.json5 添加 INTERNET 权限。
## 要求
DevEco Studio 5.0+ / HarmonyOS API 9+

