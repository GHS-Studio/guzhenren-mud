#!/bin/bash
# Manual APK build script - no Gradle needed
# Uses Android SDK command-line tools directly
set -e

ANDROID_HOME="/workspace/android-sdk"
BUILD_TOOLS="$ANDROID_HOME/build-tools/30.0.3"
PLATFORM="$ANDROID_HOME/platforms/android-30"
AAPT2="$BUILD_TOOLS/aapt2"
D8="$BUILD_TOOLS/d8"
ZIPALIGN="$BUILD_TOOLS/zipalign"
APKSIGNER="$BUILD_TOOLS/apksigner"
ANDROID_JAR="$PLATFORM/android.jar"

PROJECT_DIR="/workspace/guzhenren-mud-1.5.0/android-app"
APP_DIR="$PROJECT_DIR/app/src/main"
GAME_DIR="/workspace/guzhenren-mud-1.5.0/game"
BUILD_DIR="$PROJECT_DIR/build-manual"
RELEASE_DIR="/workspace/guzhenren-mud-1.5.0/release"

DEBUG_KEYSTORE="$HOME/.android/debug.keystore"
DEBUG_KEY_ALIAS="androiddebugkey"
DEBUG_KEY_PASS="android"
DEBUG_STORE_PASS="android"

VERSION_NAME="1.5.0"
APK_NAME="蛊真人修仙模拟器-v${VERSION_NAME}.apk"

log() { echo "[apk-build] $*"; }
err() { echo "[apk-build] ✗ $*" >&2; }
ok()  { echo "[apk-build] ✓ $*"; }

log "=========================================="
log "  蛊真人修仙模拟器 - 手动 APK 打包"
log "=========================================="

# ====== 1. Clean build directory ======
log ""
log "[1/8] 清理构建目录 ..."
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR/classes"
mkdir -p "$BUILD_DIR/dex"
mkdir -p "$BUILD_DIR/assets/game"
mkdir -p "$BUILD_DIR/compiled_resources"
mkdir -p "$BUILD_DIR/gen"
ok "构建目录已创建"

# ====== 2. Compile Java ======
log ""
log "[2/8] 编译 Java 源码 ..."
JAVA_SRC="$APP_DIR/java/com/guzhenren/mud/MainActivity.java"
if [ ! -f "$JAVA_SRC" ]; then
    err "未找到 MainActivity.java: $JAVA_SRC"
    exit 1
fi

javac \
    -source 11 -target 11 \
    -classpath "$ANDROID_JAR" \
    -d "$BUILD_DIR/classes" \
    "$JAVA_SRC" 2>&1
ok "Java 编译完成"

# ====== 3. Convert to DEX ======
log ""
log "[3/8] 转换为 DEX ..."
CLASS_DIR="$BUILD_DIR/classes/com/guzhenren/mud"
CLASS_FILES=$(ls "$CLASS_DIR"/*.class 2>/dev/null)
if [ -z "$CLASS_FILES" ]; then
    err "没有找到编译后的 class 文件"
    exit 1
fi

$D8 --output "$BUILD_DIR/dex" --lib "$ANDROID_JAR" $CLASS_FILES 2>&1
ok "DEX 转换完成"

if [ ! -f "$BUILD_DIR/dex/classes.dex" ]; then
    err "DEX 文件未生成"
    exit 1
fi
ok "DEX 文件: $(du -h "$BUILD_DIR/dex/classes.dex" | cut -f1)"

# ====== 4. Copy game assets ======
log ""
log "[4/8] 复制游戏资源 ..."
if [ ! -d "$GAME_DIR" ]; then
    err "未找到游戏目录: $GAME_DIR"
    exit 1
fi
cp -r "$GAME_DIR"/* "$BUILD_DIR/assets/game/"
ok "游戏资源已复制"

# ====== 5. Compile resources with aapt2 ======
log ""
log "[5/8] 编译 Android 资源 ..."
RES_DIR="$APP_DIR/res"
MANIFEST="$APP_DIR/AndroidManifest.xml"

if [ ! -f "$MANIFEST" ]; then
    err "未找到 AndroidManifest.xml: $MANIFEST"
    exit 1
fi

# Compile all resource files
for res_file in $(find "$RES_DIR" -name "*.xml" -o -name "*.png" 2>/dev/null); do
    $AAPT2 compile "$res_file" -o "$BUILD_DIR/compiled_resources" 2>/dev/null || true
done

# Also compile the manifest
$AAPT2 compile "$MANIFEST" -o "$BUILD_DIR/compiled_resources" 2>/dev/null || true

# Collect all flat files
FLAT_FILES=$(find "$BUILD_DIR/compiled_resources" -name "*.flat" | tr '\n' ' ')

# ====== 6. Link resources into APK ======
log ""
log "[6/8] 链接资源并打包 APK ..."
APK_UNSIGNED="$BUILD_DIR/app-unsigned.apk"

$AAPT2 link \
    --manifest "$MANIFEST" \
    -I "$ANDROID_JAR" \
    -o "$APK_UNSIGNED" \
    --java "$BUILD_DIR/gen" \
    $FLAT_FILES 2>&1

if [ ! -f "$APK_UNSIGNED" ]; then
    err "APK 未生成"
    exit 1
fi
ok "APK 基础包: $APK_UNSIGNED"

# ====== 7. Add assets and DEX to APK ======
log ""
log "[7/8] 添加游戏资源和 DEX ..."

# Add assets/game/ to APK (correct path: assets/game/...)
(cd "$BUILD_DIR" && zip -r -0 "$APK_UNSIGNED" "assets/" 2>/dev/null)

# Add classes.dex to APK
(cd "$BUILD_DIR/dex" && zip -j -0 "$APK_UNSIGNED" "classes.dex" 2>/dev/null)

# Verify APK content
log "  APK 内容:"
zipinfo -1 "$APK_UNSIGNED" 2>/dev/null | head -20 || unzip -l "$APK_UNSIGNED" 2>/dev/null | head -20
ok "DEX 和资源已添加"

# ====== 8. Zipalign and Sign ======
log ""
log "[8/8] 对齐并签名 ..."

APK_ALIGNED="$BUILD_DIR/app-aligned.apk"
$ZIPALIGN -v -p 4 "$APK_UNSIGNED" "$APK_ALIGNED" >/dev/null 2>&1

# Generate debug keystore if needed
if [ ! -f "$DEBUG_KEYSTORE" ]; then
    log "  生成 debug keystore ..."
    mkdir -p "$(dirname "$DEBUG_KEYSTORE")"
    keytool -genkeypair \
        -keystore "$DEBUG_KEYSTORE" \
        -storepass "$DEBUG_STORE_PASS" \
        -keypass "$DEBUG_KEY_PASS" \
        -alias "$DEBUG_KEY_ALIAS" \
        -keyalg RSA -keysize 2048 -validity 10000 \
        -dname "CN=Android Debug,O=Android,C=US" 2>&1
fi

mkdir -p "$RELEASE_DIR"
FINAL_APK="$RELEASE_DIR/$APK_NAME"
cp "$APK_ALIGNED" "$FINAL_APK"

$APKSIGNER sign \
    --ks "$DEBUG_KEYSTORE" \
    --ks-pass "pass:$DEBUG_STORE_PASS" \
    --ks-key-alias "$DEBUG_KEY_ALIAS" \
    --key-pass "pass:$DEBUG_KEY_PASS" \
    --v1-signing-enabled true \
    --v2-signing-enabled true \
    "$FINAL_APK" 2>&1

# Verify signature
if $APKSIGNER verify --print-certs "$FINAL_APK" >/dev/null 2>&1; then
    ok "签名验证通过"
else
    err "签名验证失败"
    exit 1
fi

# ====== Done ======
log ""
log "=========================================="
log "  ✓ APK 打包完成！"
log "  输出: $FINAL_APK"
log "  大小: $(du -h "$FINAL_APK" | cut -f1)"
log "  版本: $VERSION_NAME (versionCode 7)"
log "=========================================="
