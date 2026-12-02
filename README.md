# 港硕回忆录 · 张可馨版主干 + L4 事件

一款以香港求学生活为背景的像素叙事网页游戏。原生 HTML / CSS / JavaScript，无需安装依赖。

> 版本：2026-12-02（以「张可馨版」为主干重建，接入 L4 室内事件，并支持双击 `file://` 直接玩）
> 线上地址：https://g-yibo1.github.io/0001/
> 流程：加载动画 → 主菜单 → 创建形象 → 办公室对白 → 选择宿舍 → 宿舍手帐 → 尖沙咀街道 → 街道事件

## 运行

**两种方式都支持：**

1. 直接双击 `index.html`（`file://`）—— 已打包成普通脚本，不需要本地服务器。
2. 启动静态服务器：

```bash
python -m http.server 8000
```

然后访问 `http://localhost:8000`。

> `file://` 下浏览器会把本地图片当作跨源资源，canvas 被标记为 tainted，
> 因此海面涟漪、行船、飘云等需要读像素的动效会自动降级为静态全景图；
> 街道玩法与四个事件不受影响。用本地服务器打开则是完整动效。

## 修改代码后必须重新打包

`index.html` 只加载 `assets/boot.js`，`game/` 下的源码不再被直接引用。
改完 `game/` 里任何文件，都要重新打包，并把 `index.html` 里的 `?v=` 加一：

```powershell
npx --yes esbuild@0.24.0 "game/boot.js" --bundle --format=iife --target=es2020 --outfile="assets/boot.js"
```

## 目录

- `index.html`：唯一入口
- `game/`：场景与玩法模块（开场、标题、办公室、宿舍、手帐、街道、街道事件层）—— 源码
- `assets/boot.js`：`game/` 打包产物，页面实际加载的脚本
- `styles/`：各场景样式
- `assets/`：美术与音画资源
  - `assets/levels/tsim-sha-tsui/`：尖沙咀维港全景与人物行走图
  - `assets/events/`：L4 事件素材（红茶、海港城、重庆迷境、加连威老道、来电）
  - `assets/room.css`、`assets/dialogue.css`、`assets/l4.css`：室内场景与木框对话条

## 操作

- **街道移动**：A / D 或 ← / →
- **室内移动**：WASD（含家具碰撞）
- **进入事件**：走到店铺招牌下方，招牌边缘高亮并出现「!」后按 **F**
- **推进对白**：点击对话条，或按空格
- **关闭事件**：Esc
- **打开手帐**：右侧 HUD 的手帐按钮（地图 / 成就）
- **返回标题**：F1

## 街道事件

| 事件 | 触发方式 | 呈现 |
|---|---|---|
| 红茶冰室 · 买单小突发事件 | 紅茶餐廳招牌高亮 + F | 全屏室内，15 位 NPC |
| 海港城迷踪 · 消失的现金 | 海港城招牌高亮 + F | 全屏室内（ZARA） |
| 重庆迷境 · 一门之隔，两个世界 | 重慶大廈招牌高亮 + F | 整屏插画 + 底部对话条，7 幕 |
| 加连威老道 · 恐怖传闻支线 | 街边纸团（金色脉冲）点击 | 整屏插画 + 底部对话条 |
| 陌生来电 · 反诈骗情景模拟 | 沿街行走超过 38% 后随机响起 | 手机来电画面 |

事件完成后写入 `localStorage['hong-kong-diary:events-done']`，再靠近会提示「已记录在手帐」。

## 说明

- 三个招牌的高亮矩形取自 `game/levels/tsim-sha-tsui/level-config.js` 的 `highlightedPlaques`，
  与全景图（4403×934）像素对齐。
- 街道事件层 `street-events.js` 每帧读 `streetLive`（由 `street.js` 导出）判断玩家与招牌的距离；
  `street.js` 仅新增这处导出与 `story-paused` 判断，其余逻辑未改。
- 室内事件复用了 `RoomEngine` / `StoryEngine`，对话统一为木框样式（左正文 / 右立绘与名牌）。

大型不透明场景图使用 WebP / PNG，人物透明素材保留 PNG。
