# 裂隙旅团：星火回廊

**[点击进入游戏](https://tanyeebin.github.io/StarRift/)**

从星港出发，在三个随机地牢中探索、收集武器和挑战首领。支持桌面浏览器，推荐用键盘和鼠标游玩。无需注册，角色解锁、金币和最快通关成绩保存在当前浏览器。

0.2.0 重绘了 11 名旅团成员和 56 件武器，并为九种地牢绘制了不同的地貌、石刻和灯光。在星港打开旅团成员和图鉴，可以放大查看像素细节。

## 第一次出发

进入星港后，选择免费骑士，点「进入裂隙」选一张星火。沿发光箭头穿过房门。击败首领后，走到房间中央按 E 进入下一层。若想练习第一场首领战，可指定种子 92，选择护盾 +4，沿北门前进。

| 操作 | 按键 |
|---|---|
| 移动 / 闪避 | WASD 或方向键 / Shift |
| 瞄准 / 主攻 | 鼠标 / 左键，蓄力武器按住再松开 |
| 武器技能 | 右键或空格 |
| 切换武器 | Q、滚轮、1 或 2 |
| 交互 / 地图 | E / M |
| 背包与融合 | B 或 Tab |
| 暂停、设置 | Esc |

刷新页面会中断本局。换浏览器或换站点前，请先在标题页设置中导出存档，再在新站点导入。

## 本地运行

推荐 Node.js 24 LTS 或兼容版本。Windows PowerShell 使用以下命令。

```powershell
npm.cmd ci
npm.cmd run dev
```

运行 `npm.cmd run build` 后使用 `npm.cmd run preview` 预览。部署时由静态 HTTP 服务提供整个 dist 目录。GitHub Pages 使用 gh-pages 分支根目录。

`npm.cmd run assets` 从 assets/source 重建原创像素图集和合成音频。使用 `npm.cmd run typecheck`、`npm.cmd test`、`npm.cmd run test:e2e` 和 `npm.cmd run audit:dist` 验证。浏览器测试使用本机 Chrome，开发模式加 `?train` 可进隔离演练。

游戏使用 Phaser 4.3.0、TypeScript 与 Vite。第三方运行库声明见 [THIRD_PARTY.txt](public/THIRD_PARTY.txt)。游戏源码、图形与音乐未额外授予开源许可。
