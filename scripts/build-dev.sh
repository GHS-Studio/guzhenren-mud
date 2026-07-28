#!/bin/bash
# 蛊真人修仙模拟器 - 测试打包脚本（debug 签名）
# 功能：将 game/ 目录打包进 APK 的 assets/game/，使用 debug keystore 签名
# 使用方法：
#   1. 先构建基础 APK:  cd android-app && ./gradlew assembleDebug
#   2. 运行本脚本:       bash scripts/build-dev.sh
#
# 依赖：zip, jarsigner(keytool), apksigner 或 zipalign（可选）

set -e

# ====== 配置 ======
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
ANDROID_DIR="$ROOT_DIR/android-app"
GAME_DIR="$ROOT_DIR/game"
RELEASE_DIR="$ROOT_DIR/release"

# 基础 APK（来自 gradlew assembleDebug 的产物）
BASE_APK="$ANDROID_DIR/app/build/outputs/apk/debug/app-debug.apk"
# 输出 APK 名称
OUTPUT_NAME="蛊真人修仙模拟器-debug.apk"
OUTPUT_APK="$RELEASE_DIR/$OUTPUT_NAME"

# Debug keystore（Android 默认 debug.keystore）
DEBUG_KEYSTORE="$HOME/.android/debug.keystore"
DEBUG_KEY_ALIAS="androiddebugkey"
DEBUG_KEY_PASS="android"
DEBUG_STORE_PASS="android"

# ====== 错误检查 ======
echo "=========================================="
echo "  蛊真人修仙模拟器 - 测试打包（debug）"
echo "=========================================="

# 检查基础 APK 是否存在
if [ ! -f "$BASE_APK" ]; then
    echo "✗ 未找到基础 APK: $BASE_APK"
    echo "  请先执行: cd android-app && ./gradlew assembleDebug"
    exit 1
fi
echo "✓ 基础 APK: $BASE_APK ($(du -h "$BASE_APK" | cut -f1))"

# 检查 game 目录
if [ ! -d "$GAME_DIR" ]; then
    echo "✗ 未找到游戏资源目录: $GAME_DIR"
    exit 1
fi
echo "✓ 游戏资源: $GAME_DIR"

# 检查 zip 命令
if ! command -v zip &>/dev/null; then
    echo "✗ 未找到 zip 命令，请先安装: sudo apt-get install zip"
    exit 1
fi

# 创建输出目录
mkdir -p "$RELEASE_DIR"

# ====== 复制基础 APK ======
echo ""
echo "[1/3] 复制基础 APK ..."
cp "$BASE_APK" "$OUTPUT_APK"
echo "  ✓ 已复制到: $OUTPUT_APK"

# ====== 更新 assets/game/ 目录 ======
echo ""
echo "[2/3] 更新 APK 内 assets/game/ 目录 ..."
# 删除旧资源（若存在），然后追加新资源
# 注意：zip -d 删除条目，zip -r 追加条目
(
    cd "$GAME_DIR"
    # 删除 APK 内旧的 assets/game/ 内容（忽略错误，可能本来就不存在）
    zip -d "$OUTPUT_APK" "assets/game/*" &>/dev/null || true
    # 将当前目录所有文件追加到 APK 的 assets/game/ 下
    zip -r "$OUTPUT_APK" . -j &>/dev/null
    # 上面 -j 会去掉路径，我们重新组织：先放入临时目录
)

# 更稳妥的方式：构建临时目录 assets/game/ 后整体打包
TMP_DIR="$(mktemp -d)"
mkdir -p "$TMP_DIR/assets/game"
cp -r "$GAME_DIR"/* "$TMP_DIR/assets/game/"
(
    cd "$TMP_DIR"
    zip -r "$OUTPUT_APK" "assets/game/" &>/dev/null
)
rm -rf "$TMP_DIR"
echo "  ✓ assets/game/ 已更新"

# ====== Debug 签名 ======
echo ""
echo "[3/3] Debug 签名 ..."

# 若 debug.keystore 不存在，则用 keytool 生成一个
if [ ! -f "$DEBUG_KEYSTORE" ]; then
    echo "  ! 未找到 debug.keystore，自动生成中..."
    mkdir -p "$(dirname "$DEBUG_KEYSTORE")"
    keytool -genkeypair \
        -keystore "$DEBUG_KEYSTORE" \
        -storepass "$DEBUG_STORE_PASS" \
        -keypass "$DEBUG_KEY_PASS" \
        -alias "$DEBUG_KEY_ALIAS" \
        -keyalg RSA -keysize 2048 -validity 10000 \
        -dname "CN=Android Debug,O=Android,C=US"
    echo "  ✓ 已生成: $DEBUG_KEYSTORE"
fi

# 使用 apksigner（首选）或 jarsigner 进行签名
if command -v apksigner &>/dev/null; then
    echo "  使用 apksigner 签名 ..."
    apksigner sign \
        --ks "$DEBUG_KEYSTORE" \
        --ks-pass "pass:$DEBUG_STORE_PASS" \
        --ks-key-alias "$DEBUG_KEY_ALIAS" \
        --key-pass "pass:$DEBUG_KEY_PASS" \
        --v1-signing-enabled true \
        --v2-signing-enabled true \
        "$OUTPUT_APK"
    echo "  ✓ apksigner 签名完成"
elif command -v jarsigner &>/dev/null; then
    echo "  使用 jarsigner 签名 ..."
    jarsigner -keystore "$DEBUG_KEYSTORE" \
        -storepass "$DEBUG_STORE_PASS" \
        -keypass "$DEBUG_KEY_PASS" \
        "$OUTPUT_APK" "$DEBUG_KEY_ALIAS" >/dev/null
    echo "  ✓ jarsigner 签名完成（仅 v1 签名）"
else
    echo "  ⚠ 未找到 apksigner / jarsigner，跳过签名（APK 可能无法安装）"
fi

# ====== 完成 ======
echo ""
echo "=========================================="
echo "  ✓ 测试打包完成！"
echo "  输出: $OUTPUT_APK"
echo "  大小: $(du -h "$OUTPUT_APK" | cut -f1)"
echo "=========================================="
