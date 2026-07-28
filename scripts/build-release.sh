#!/bin/bash
# 蛊真人修仙模拟器 - 正式打包脚本（release 签名 + GitHub Release）
# 流程：更新 assets → zipalign → apksigner 签名(v1+v2) → 上传 GitHub Release
#
# 使用方法：
#   1. 先构建基础 release APK（未签名）:
#        cd android-app && ./gradlew assembleRelease
#      或使用未签名的 app-release-unsigned.apk
#   2. 设置签名 keystore 与 GitHub Token:
#        export GITHUB_TOKEN="ghp_xxxxxxxxxxxxxxxxxxxx"
#        export RELEASE_KEYSTORE="/path/to/release.keystore"
#        export RELEASE_KEY_ALIAS="your_alias"
#        export RELEASE_STORE_PASS="your_store_password"
#        export RELEASE_KEY_PASS="your_key_password"
#        （若未设置 keystore，将回退使用 debug keystore）
#   3. 运行: bash scripts/build-release.sh
#
# 依赖：zip, zipalign, apksigner, gh（GitHub CLI）
# 环境变量：GITHUB_TOKEN（必需，用于上传 Release）

set -e

# ====== 路径配置 ======
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
ANDROID_DIR="$ROOT_DIR/android-app"
GAME_DIR="$ROOT_DIR/game"
RELEASE_DIR="$ROOT_DIR/release"
GRADLE_FILE="$ANDROID_DIR/app/build.gradle"

# 基础 APK（来自 gradlew assembleRelease 的产物，可能是 -unsigned）
BASE_APK_UNSIGNED="$ANDROID_DIR/app/build/outputs/apk/release/app-release-unsigned.apk"
BASE_APK_FALLBACK="$ANDROID_DIR/app/build/outputs/apk/release/app-release.apk"

# Debug keystore（回退用）
DEBUG_KEYSTORE="$HOME/.android/debug.keystore"
DEBUG_KEY_ALIAS="androiddebugkey"
DEBUG_KEY_PASS="android"
DEBUG_STORE_PASS="android"

# ====== 工具函数 ======
log()  { echo "[build-release] $*"; }
err()  { echo "[build-release] ✗ $*" >&2; }
ok()   { echo "[build-release] ✓ $*"; }

# ====== 1. 读取版本号 ======
log "=========================================="
log "  蛊真人修仙模拟器 - 正式打包（release）"
log "=========================================="

if [ ! -f "$GRADLE_FILE" ]; then
    err "未找到 build.gradle: $GRADLE_FILE"
    exit 1
fi

# 从 build.gradle 读取 versionName 与 versionCode
VERSION_NAME=$(grep -E "versionName" "$GRADLE_FILE" | head -n1 | sed -E 's/.*versionName[[:space:]]*"([^"]+)".*/\1/')
VERSION_CODE=$(grep -E "versionCode" "$GRADLE_FILE" | head -n1 | sed -E 's/.*versionCode[[:space:]]+([0-9]+).*/\1/')

if [ -z "$VERSION_NAME" ] || [ -z "$VERSION_CODE" ]; then
    err "无法从 build.gradle 读取版本号"
    err "  versionName=$VERSION_NAME  versionCode=$VERSION_CODE"
    exit 1
fi
ok "版本: versionName=$VERSION_NAME  versionCode=$VERSION_CODE"

VERSION_TAG="v$VERSION_NAME"
APK_NAME="蛊真人修仙模拟器-$VERSION_TAG.apk"
ALIGNED_APK="$RELEASE_DIR/${APK_NAME%.apk}-aligned.apk"
SIGNED_APK="$RELEASE_DIR/$APK_NAME"

# ====== 2. 环境与依赖检查 ======
log ""
log "[2/7] 检查依赖与环境 ..."

# 必需命令
for cmd in zip zipalign apksigner; do
    if ! command -v "$cmd" &>/dev/null; then
        err "未找到命令: $cmd"
        err "  zipalign / apksigner 通常位于 Android SDK build-tools 目录"
        exit 1
    fi
done
ok "zip / zipalign / apksigner 已就绪"

# 基础 APK
if [ -f "$BASE_APK_UNSIGNED" ]; then
    BASE_APK="$BASE_APK_UNSIGNED"
elif [ -f "$BASE_APK_FALLBACK" ]; then
    BASE_APK="$BASE_APK_FALLBACK"
else
    err "未找到基础 release APK: $BASE_APK_UNSIGNED"
    err "  请先执行: cd android-app && ./gradlew assembleRelease"
    exit 1
fi
ok "基础 APK: $BASE_APK ($(du -h "$BASE_APK" | cut -f1))"

# 游戏资源
if [ ! -d "$GAME_DIR" ]; then
    err "未找到游戏资源目录: $GAME_DIR"
    exit 1
fi
ok "游戏资源: $GAME_DIR"

# 创建输出目录
mkdir -p "$RELEASE_DIR"

# ====== 3. 更新 assets/game/ ======
log ""
log "[3/7] 更新 APK 内 assets/game/ 目录 ..."

WORK_APK="$RELEASE_DIR/.work-${VERSION_TAG}.apk"
cp "$BASE_APK" "$WORK_APK"

# 构建临时目录 assets/game/ 后整体写入
TMP_DIR="$(mktemp -d)"
mkdir -p "$TMP_DIR/assets/game"
cp -r "$GAME_DIR"/* "$TMP_DIR/assets/game/"

(
    cd "$TMP_DIR"
    # 删除 APK 内旧资源（忽略错误）
    zip -d "$WORK_APK" "assets/game/*" &>/dev/null || true
    # 追加新资源
    zip -r "$WORK_APK" "assets/game/" &>/dev/null
)
rm -rf "$TMP_DIR"
ok "assets/game/ 已更新"

# ====== 4. zipalign 对齐 ======
log ""
log "[4/7] zipalign 4 字节对齐 ..."

rm -f "$ALIGNED_APK"
zipalign -v -p 4 "$WORK_APK" "$ALIGNED_APK" >/dev/null
rm -f "$WORK_APK"
ok "已对齐: $ALIGNED_APK"

# ====== 5. apksigner 签名（v1+v2）======
log ""
log "[5/7] apksigner 签名（v1+v2） ..."

# 选择 keystore
if [ -n "$RELEASE_KEYSTORE" ] && [ -f "$RELEASE_KEYSTORE" ]; then
    KS="$RELEASE_KEYSTORE"
    KS_ALIAS="${RELEASE_KEY_ALIAS:-release}"
    KS_STORE_PASS="${RELEASE_STORE_PASS:-}"
    KS_KEY_PASS="${RELEASE_KEY_PASS:-}"
    if [ -z "$KS_STORE_PASS" ] || [ -z "$KS_KEY_PASS" ]; then
        err "使用 release keystore 需同时设置 RELEASE_STORE_PASS 与 RELEASE_KEY_PASS"
        exit 1
    fi
    ok "使用 release keystore: $KS"
elif [ -f "$DEBUG_KEYSTORE" ]; then
    KS="$DEBUG_KEYSTORE"
    KS_ALIAS="$DEBUG_KEY_ALIAS"
    KS_STORE_PASS="$DEBUG_STORE_PASS"
    KS_KEY_PASS="$DEBUG_KEY_PASS"
    log "  ! 未设置 RELEASE_KEYSTORE，回退使用 debug keystore"
else
    err "未找到可用 keystore（release 或 debug），请设置 RELEASE_KEYSTORE 或先生成 debug.keystore"
    exit 1
fi

cp "$ALIGNED_APK" "$SIGNED_APK"
rm -f "$ALIGNED_APK"

apksigner sign \
    --ks "$KS" \
    --ks-pass "pass:$KS_STORE_PASS" \
    --ks-key-alias "$KS_ALIAS" \
    --key-pass "pass:$KS_KEY_PASS" \
    --v1-signing-enabled true \
    --v2-signing-enabled true \
    "$SIGNED_APK"
ok "已签名: $SIGNED_APK"

# 验证签名
if apksigner verify --print-certs "$SIGNED_APK" >/dev/null 2>&1; then
    ok "签名验证通过"
else
    err "签名验证失败"
    exit 1
fi

ok "输出: $SIGNED_APK ($(du -h "$SIGNED_APK" | cut -f1))"

# ====== 6. 检查 GITHUB_TOKEN ======
log ""
log "[6/7] 检查 GitHub Release 上传环境 ..."

if [ -z "$GITHUB_TOKEN" ]; then
    err "未设置环境变量 GITHUB_TOKEN，跳过上传步骤"
    err "  设置方法: export GITHUB_TOKEN='ghp_xxxxxxxxxxxx'"
    log ""
    log "=========================================="
    log "  ✓ 本地打包完成（未上传）"
    log "  输出: $SIGNED_APK"
    log "=========================================="
    exit 0
fi

if ! command -v gh &>/dev/null; then
    err "未找到 gh CLI，跳过上传。请安装: https://cli.github.com/"
    log ""
    log "=========================================="
    log "  ✓ 本地打包完成（未上传）"
    log "  输出: $SIGNED_APK"
    log "=========================================="
    exit 0
fi
ok "GITHUB_TOKEN 与 gh CLI 已就绪"

# ====== 7. 上传到 GitHub Release ======
log ""
log "[7/7] 上传到 GitHub Release ($VERSION_TAG) ..."

REPO_NAME="guzhenren-mud"

# 推送代码
if git rev-parse --is-inside-work-tree &>/dev/null; then
    log "  推送代码到 origin ..."
    git push -u origin HEAD 2>/dev/null || git push -u origin master 2>/dev/null || \
        log "  ! git push 失败/跳过（可能未配置远程）"
else
    log "  ! 当前目录不是 git 仓库，跳过 git push"
fi

# 获取当前用户
USERNAME=$(gh api user --jq '.login' 2>/dev/null || echo "")
if [ -z "$USERNAME" ]; then
    err "无法获取 GitHub 用户信息，请确认 GITHUB_TOKEN 有效"
    exit 1
fi
ok "GitHub 用户: $USERNAME"

# 若仓库不存在则创建
if ! gh repo view "$USERNAME/$REPO_NAME" &>/dev/null; then
    log "  创建仓库: $USERNAME/$REPO_NAME"
    gh repo create "$REPO_NAME" --public \
        --description "蛊真人 MUD 修仙模拟器 - 以蛊真人为背景的文字冒险游戏"
fi

# 添加远程（若不存在）
if git rev-parse --is-inside-work-tree &>/dev/null; then
    if ! git remote get-url origin &>/dev/null; then
        git remote add origin "https://github.com/$USERNAME/${REPO_NAME}.git"
        log "  已添加 remote origin"
    fi
fi

# 删除已存在的同名 Release / Tag（覆盖发布）
if gh release view "$VERSION_TAG" -R "$USERNAME/$REPO_NAME" &>/dev/null; then
    log "  发现已存在的 Release $VERSION_TAG，删除后重建 ..."
    gh release delete "$VERSION_TAG" -R "$USERNAME/$REPO_NAME" --yes --cleanup-tag 2>/dev/null || \
        gh release delete "$VERSION_TAG" -R "$USERNAME/$REPO_NAME" --yes
fi

# 创建并上传 Release
RELEASE_NOTES="# 蛊真人修仙模拟器 $VERSION_TAG

## 版本信息
- versionName: $VERSION_NAME
- versionCode: $VERSION_CODE

## 安装说明
1. 下载 APK 文件到 Android 手机
2. 允许安装未知来源应用
3. 点击安装即可开始游戏

## 游戏特色
- 🐛 蛊虫系统：收集、装备、融合
- ⚔️ 装备系统：武器/防具/饰品三大槽位
- 🏔️ 九转修为：从一转到九转的修行之路
- 💎 九级空窍：凡窍 → 混沌窍
- ☯️ 仙道杀招：组合仙蛊释放强力杀招
- 🏰 副本福地：多样副本与神秘福地探索
- 🏆 成就系统：数十种成就等你解锁

由 scripts/build-release.sh 自动构建。"

gh release create "$VERSION_TAG" \
    "$SIGNED_APK" \
    -R "$USERNAME/$REPO_NAME" \
    --title "蛊真人修仙模拟器 $VERSION_TAG" \
    --notes "$RELEASE_NOTES"

ok "Release 已创建: $VERSION_TAG"

# ====== 完成 ======
log ""
log "=========================================="
log "  ✓ 正式打包并发布完成！"
log "  APK:   $SIGNED_APK"
log "  仓库:  https://github.com/$USERNAME/$REPO_NAME"
log "  下载:  https://github.com/$USERNAME/$REPO_NAME/releases/tag/$VERSION_TAG"
log "=========================================="
