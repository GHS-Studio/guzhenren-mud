# Git 提交规范（约定式提交）

本项目遵循 [约定式提交（Conventional Commits）](https://www.conventionalcommits.org/zh-hans/) 规范。
统一的提交信息格式便于自动生成变更日志、版本号管理，以及让团队协作更清晰。

## 一、提交信息格式

每条提交信息由 **头部**、**正文**、**脚注** 三部分组成：

```
<type>(<scope>): <subject>
<空行>
<body>
<空行>
<footer>
```

- **头部（必填）**：`<type>(<scope>): <subject>`
- **正文（选填）**：详细说明本次提交的动机、改动内容、与之前的差异。
- **脚注（选填）**：标注 BREAKING CHANGE 或关联的 Issue。

### 头部规则

- `type` 和 `subject` 之间紧跟一个冒号加一个空格 `: `。
- `scope` 为可选，用括号包裹，表示改动的作用域（如模块名）。
- `subject` 简短描述本次改动，使用祈使句（如「新增」「修复」），首字母不大写，结尾不加句号。
- 整个头部建议不超过 50 个字符。

## 二、type 类型说明

| type     | 含义                                       | 示例场景                                |
|----------|--------------------------------------------|-----------------------------------------|
| `feat`   | 新功能（feature）                          | 新增蛊虫、新副本、新装备槽位            |
| `fix`    | 修复 Bug                                   | 修复战斗结算错误、UI 显示异常           |
| `docs`   | 文档变更                                   | 更新 README、新增模板说明文档           |
| `style`  | 代码格式（不影响功能）                     | 缩进、空格、分号、重命名变量            |
| `refactor` | 重构（既非新增功能也非修复 Bug）         | 拆分大函数、调整文件结构                |
| `test`   | 新增或修改测试                             | 新增单元测试、调整测试用例              |
| `chore`  | 构建/工具/依赖等杂项                       | 修改打包脚本、更新依赖、调整 .gitignore |
| `perf`   | 性能优化                                   | 优化战斗循环、减少渲染开销              |
| `build`  | 构建系统或外部依赖变更                     | 修改 build.gradle、gradle 版本          |
| `ci`     | CI 配置变更                                | 修改 GitHub Actions 配置                |
| `revert` | 回滚某次提交                               | `revert: feat(xxx): ...`                |

## 三、scope 作用域（可选）

建议使用模块/目录名作为 scope，例如：

- `gu`：蛊虫相关
- `equip`：装备相关
- `battle`：战斗系统
- `ui`：界面相关
- `engine`：游戏引擎
- `story`：剧情相关
- `android`：Android 打包工程
- `build`：打包脚本
- `config`：配置文件

## 四、完整示例

### 1. 新功能

```
feat(gu): 新增「太阴仙蛊」及月流派仙蛊图鉴

- 在 GU_DATABASE 中新增 immortal_moon 蛊虫
- 月流派蛊虫图鉴增加仙蛊条目
- 调整月流派技能加成数值
```

### 2. 修复 Bug

```
fix(battle): 修复仙蛊装备后寿元未扣除的问题

仙蛊装备时 lifespanCost 未在每回合结算，导致寿元消耗失效。
现于回合结束时统一结算。
```

### 3. 文档

```
docs: 新增蛊虫与装备数据模板说明

- 新增 game/config/gu-template.json
- 新增 game/config/equip-template.json
```

### 4. 格式调整

```
style(engine): 统一缩进为 2 空格
```

### 5. 重构

```
refactor(battle): 拆分战斗结算逻辑为独立函数

将 doBattle 中超过 300 行的结算逻辑拆分为
calcDamage / applyEffects / settleTurn 三个函数，便于维护。
```

### 6. 测试

```
test(gu): 新增蛊虫 effects 字段的单元测试
```

### 7. 构建/工具

```
chore(build): 新增 release 打包脚本，支持 apksigner 签名与 GitHub 上传
```

### 8. 带脚注与 BREAKING CHANGE

```
feat(gu): 重构蛊虫 effects 字段结构

将 effects 从扁平字段改为对象结构。

BREAKING CHANGE: effects 字段由 atk/def 改为 {atk, def}，
旧存档需执行迁移脚本。
Closes #42
```

## 五、其他约定

1. **一次提交只做一件事**：避免在一个提交中混合多种类型的改动。
2. **使用祈使句**：`feat: 新增` 而不是 `feat: 新增了`。
3. **正文换行**：正文每行建议不超过 72 个字符。
4. **关联 Issue**：在脚注中使用 `Closes #issue`、`Fixes #issue`、`Refs #issue`。
5. **不兼容变更**：在脚注以 `BREAKING CHANGE:` 开头说明，会触发主版本号升级。
6. **中英文混排**：本项目描述使用中文，type/scope 使用英文小写。
