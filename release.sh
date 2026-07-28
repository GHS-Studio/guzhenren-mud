#!/bin/bash
# 蛊真人修仙模拟器 - GitHub 发布脚本
# 使用方法:
#   1. 确保已安装 gh CLI: https://cli.github.com/
#   2. 登录 GitHub: gh auth login
#   3. 运行此脚本: bash release.sh

set -e

REPO_NAME="guzhenren-mud"
VERSION="v1.0"
APK_NAME="蛊真人修仙模拟器-v1.0.apk"
APK_PATH="./${APK_NAME}"

echo "=========================================="
echo "  蛊真人修仙模拟器 - GitHub 发布"
echo "=========================================="

# 检查 APK 是否存在
if [ ! -f "$APK_PATH" ]; then
    echo "✗ 未找到 APK 文件: $APK_PATH"
    echo "请先构建 APK: cd android-app && gradle assembleDebug"
    exit 1
fi

echo "✓ APK 文件: $APK_PATH ($(du -h "$APK_PATH" | cut -f1))"

# 检查 gh 是否登录
if ! gh auth status &>/dev/null; then
    echo ""
    echo "✗ 未登录 GitHub，请先运行: gh auth login"
    echo ""
    echo "或者手动创建仓库并推送代码："
    echo "  1. 在 GitHub 上创建仓库: $REPO_NAME"
    echo "  2. git remote add origin https://github.com/你的用户名/${REPO_NAME}.git"
    echo "  3. git push -u origin master"
    echo "  4. 在 GitHub 创建 Release 并上传 APK"
    exit 1
fi

# 获取用户名
USERNAME=$(gh api user --jq '.login')
echo "✓ 当前用户: $USERNAME"

# 创建仓库（如果不存在）
REPO_EXISTS=$(gh repo view "$USERNAME/$REPO_NAME" &>/dev/null && echo "yes" || echo "no")
if [ "$REPO_EXISTS" = "no" ]; then
    echo ""
    echo "创建 GitHub 仓库: $USERNAME/$REPO_NAME"
    gh repo create "$REPO_NAME" --public --description "蛊真人 MUD 修仙模拟器 - 以蛊真人为背景的文字冒险游戏"
else
    echo "✓ 仓库已存在: $USERNAME/$REPO_NAME"
fi

# 添加远程仓库
if ! git remote get-url origin &>/dev/null; then
    git remote add origin "https://github.com/$USERNAME/${REPO_NAME}.git"
    echo "✓ 添加远程仓库 origin"
fi

# 推送代码
echo ""
echo "推送代码到 GitHub..."
git push -u origin master

# 创建 Release
echo ""
echo "创建 Release $VERSION ..."
gh release create "$VERSION" \
    "$APK_PATH" \
    --title "蛊真人修仙模拟器 $VERSION" \
    --notes "# 蛊真人修仙模拟器 $VERSION

## 游戏特色
- 🎮 **MUD 文字冒险**：从古月山寨开始的多分支剧情
- 🐛 **蛊虫系统**：收集、装备、融合，打造专属蛊虫组合
- ⚔️ **装备系统**：武器、防具、饰品三大槽位
- 🏔️ **九转修为**：从一转初阶到九转天尊的修行之路
- 💎 **九级空窍**：凡窍→灵窍→玄窍→地窍→天窍→...→混沌窍
- ☯️ **仙道杀招**：组合仙蛊释放强力杀招
- 🏰 **副本福地**：多样副本与神秘福地探索
- 🏆 **成就系统**：数十种成就等你解锁
- 📱 **Android APK**：直接安装到手机畅玩

## 安装说明
1. 下载 APK 文件到 Android 手机
2. 允许安装未知来源应用
3. 点击安装即可开始游戏

## 源码仓库
所有游戏代码均已开源，包含 HTML5 游戏引擎与 Android 打包工程。"

echo ""
echo "=========================================="
echo "  ✓ 发布成功！"
echo "  仓库: https://github.com/$USERNAME/$REPO_NAME"
echo "  下载: https://github.com/$USERNAME/$REPO_NAME/releases/tag/$VERSION"
echo "=========================================="
