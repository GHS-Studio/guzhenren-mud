# 蛊真人·修仙模拟器 — Android APK 构建说明

本项目把 HTML5 游戏（`app/src/main/assets/game/`）用 Android WebView 打包成可安装的 APK。
无任何原生插件依赖，纯离线运行，存档使用 WebView 的 localStorage。

## 一、项目结构
```
android-app/
├── build.gradle                    # 顶层构建
├── settings.gradle
├── gradle.properties
├── gradle/wrapper/                 # Gradle Wrapper（执行 gradle wrapper 生成）
└── app/
    ├── build.gradle                # 模块构建（AGP 8.2.0 / compileSdk 34 / minSdk 21）
    ├── proguard-rules.pro
    └── src/main/
        ├── AndroidManifest.xml
        ├── java/com/guzhenren/mud/MainActivity.java
        ├── assets/game/            # ★ 游戏本体（HTML5）
        │   ├── index.html
        │   ├── style.css
        │   ├── data.js             # 蛊虫/装备/副本/福地等数据
        │   ├── story.js            # MUD 多分支剧情树
        │   ├── engine.js           # 游戏引擎（战斗/融合/杀招/存档）
        │   └── ui.js               # UI 控制层
        └── res/                    # 图标、主题、字符串
```

## 二、环境要求
- JDK 17
- Android SDK（compileSdk 34，build-tools 34.x）
- Gradle 8.2（建议用 wrapper：`./gradlew`）

## 三、构建 APK

### 方式 A：命令行（推荐，CI 友好）
```bash
cd android-app
# 1. 生成 Gradle Wrapper（首次）
gradle wrapper --gradle-version 8.2

# 2. 配置 SDK 路径（写入 local.properties）
echo "sdk.dir=/path/to/Android/Sdk" > local.properties

# 3. Debug 构建
./gradlew assembleDebug
# 产物：app/build/outputs/apk/debug/app-debug.apk

# 4. Release 构建（需自备签名 keystore）
./gradlew assembleRelease
# 配置签名：在 app/build.gradle 的 signingConfigs 中加入
```

### 方式 B：Android Studio
1. `File → Open` 选择 `android-app` 目录
2. 等待 Gradle Sync 完成
3. `Build → Build Bundle(s)/APK(s) → Build APK(s)`
4. APK 输出于 `app/build/outputs/apk/debug/`

## 四、安装到设备
```bash
adb install -r app/build/outputs/apk/debug/app-debug.apk
```
或在手机上直接点击 APK 安装（需开启"未知来源应用安装"）。

## 五、Release 签名（发布前必做）
```bash
# 1. 生成 keystore（一次性）
keytool -genkey -v -keystore guzhenren.jks -keyalg RSA -keysize 2048 \
  -validity 36500 -alias guzhenren

# 2. 在 app/build.gradle 的 android{} 内加入：
#   signingConfigs {
#       release {
#           storeFile file('guzhenren.jks')
#           storePassword '***'
#           keyAlias 'guzhenren'
#           keyPassword '***'
#       }
#   }
# 并在 buildTypes.release 中加：signingConfig signingConfigs.release

# 3. ./gradlew assembleRelease
```

## 六、运行要求
- Android 5.0（API 21）及以上
- 无需联网，无任何权限申请
- 屏幕方向：竖屏（已锁定 portrait）

## 七、修改游戏内容
所有游戏数据与逻辑均在 `app/src/main/assets/game/` 下的 JS 文件中，
修改后重新构建 APK 即可生效，无需改动 Java 代码。

- 新增蛊虫/装备/副本/福地 → 编辑 `data.js`
- 新增剧情分支/结局 → 编辑 `story.js`（事件树结构）
- 调整战斗/融合/突破公式 → 编辑 `engine.js`
- 调整界面布局/样式 → 编辑 `ui.js` / `style.css`
