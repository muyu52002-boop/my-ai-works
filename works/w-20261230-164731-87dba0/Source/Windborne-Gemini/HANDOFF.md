# 逐风 · 破阵　开发交接

这份工程对应 2026 年 12 月 28 日的可玩版本。玩家关心的是模型近看的层次，以及关卡是否有值得练习的技巧。后续目标由新的任务决定。

## 先定位代码

先读 `work/build.py`。脚本按固定顺序拼接为同一个页面，多个文件共享同一组全局变量与函数。新增脚本时同时更新构建清单，避免名称冲突。构建脚本会跳过部分缺失文件，初次接手宜先运行根目录的 `python verify.py`。

| 改动方向 | `work/` 内的入口 | 需要一起检查 |
| --- | --- | --- |
| 启动、循环、输入、暂停与本地进度 | `app.js`、`core.js` | `startRun`、`goHome`、`renderFrame` 以及读写存档 |
| WebGL 2、模型与材质 | `render.js`、`crane.js`、`forge.js` | 折面、翼尖、装饰、工坊旋转与飞行时的背面轮廓 |
| 场景与生物 | `sky.js`、`land.js`、`landmarks.js`、`wild.js` | 三种光照下的远景层次和近景遮挡 |
| 飞行、路线、判定 | `route.js`、`trial.js` | `setupTrial`、`hazardETA`、`clearance`、`trialGuard` |
| 机关、苍龙与雷幕 | `machinery.js`、`dragon.js`、`storm.js` | 绘制位置、移动相位、预警和伤害时间保持一致 |
| 试炼面板、结算、个人影子 | `trial-ui.js`、`echo.js` | 失败重试、两档成绩、个人最快轨迹、分段时间 |
| 远征与战报 | `voyage.js`、`challenge.js` | 随机种子、三选一、续玩、八位航路码、PNG |
| 音乐与短片 | `audio.js`、`movie.js` | Web Audio 合成、乐曲回放、WebCodecs 编码和取消导出 |
| 页面与布局 | `main.html`、`title.svg`、`ui.css`、`trial.css`、`voyage.css`、`echo.css` | 桌面、手机横竖屏及触摸热区 |

云纹理为 `cl0.webp` 到 `cl6.webp`，航线卡片为 `card0.webp` 到 `card2.webp`，已随源文件提供。主体模型由代码生成，改造时从几何与绘制函数入手。`build.py` 将图片、样式、标题和脚本内联到同一个 HTML。`lab.js` 仅在测试构建中使用，`demo.html` 和 `demo.js` 保留给早期演示分支，本次未验证该分支。

## 玩法基准

| 航线 | 试炼目标 | 可练习的技巧 |
| --- | --- | --- |
| 晴岚屿 · 风车峡 | 18 个风环中至少通过 12 个，天险需 15 个 | 找移动闸门缺口、错开旋刃、在临撞前开盾 |
| 落霞关 · 追青鸾 | 抢在青鸾前冲线 | 跟随青色尾流恢复风力，择机加速超越 |
| 星潮海 · 伏苍龙 | 击碎 33 片龙鳞，天险为 42 片，随后抵达终点 | 穿环破 1 片，弹反龙珠破 3 片。龙息穿盾，要飞出红圈。雷幕对准中央星标。 |

破阵和天险分别有 4 点与 2 点耐久，盾持续 0.72 秒与 0.48 秒。完美弹反可重置冷却。每个组合最多 3 星，合计 18 星。纸鹤工坊可查看丹霞、竹影、流萤、望舒四套外观。

远征有倒计时、沙漏补时、双星机关和过关三选一。每三境有雷暴，从第四境起叠加集印、竞速或伏龙任务。航路码首位对应起点，后七位是种子。相同版本下用 `12610956` 可复查布局。变更随机调用顺序前检查种子复现和已有远征续玩。

## 构建与回归

原始包可先在根目录运行 `python verify.py`。之后所有命令均在 `work/` 执行。Windows 本次使用 Python 3.12。正式版只依赖标准库，其他平台若 Python 的命令名为 `python3`，相应替换即可。

```sh
python build.py
python build.py test
```

第一条生成 `../outputs/逐风.html`，第二条生成带辅助函数的 `run.html`。源文件采用 UTF-8，跨平台重建可能仅换行符不同。发布时使用第一条命令的产物。请保留 `windborne-v1.1` 存储键，给老数据中不存在的字段提供合理默认值。测试使用独立的浏览器上下文，避免影响日常存档。

### 快速检查

浏览器自动化单独用到 Node.js 和 Playwright。本次测试环境为 Node.js 26.13.0、Playwright 1.62.1。若环境中尚无 Playwright，可在 `work/` 执行 `npm install --no-save --package-lock=false playwright`。首次安装工具可能需要联网。测试脚本先查 `CHROME_PATH`，再找本机 Chrome 或 Edge，最后回退到 Playwright 的 Chromium。需要回退且尚未安装时可执行 `npx playwright install chromium`。视频导出测试优先使用具备相应硬件或软件编码能力的 Chrome 或 Edge。

```sh
node smoke.cjs
```

快速测试会在浏览器离线模式下打开正式版，检查工坊、三条航线、试炼起飞、护盾、暂停、航路码和刷新后续玩数据，同时检查脚本错误和外网请求。它不会替代完整通关和真机操作测试。

### 按改动选择测试

| 覆盖内容 | 命令 |
| --- | --- |
| 六组试炼模拟，查看胜负、星级和阶段截图 | `node trial-lab.cjs ../outputs/逐风.html checked 1440 810 all` |
| 天险龙战，脚本驱动浏览器鼠标输入 | `node real-trial.cjs ../outputs/逐风.html 2 boss edge hard` |
| 多境远征、加持和战报 | `node expedition-test.cjs ../outputs/逐风.html trip 1320 742 edge` |
| 360 条随机航段，比较三种控制策略 | `node random-paths.cjs ../outputs/逐风.html` |
| 航路码与不同视口布局复现 | `node route-code.cjs ../outputs/逐风.html` |
| 影子与触屏多指 | `node echo-test.cjs ../outputs/逐风.html replay touch` 和 `node multi.cjs ../outputs/逐风.html` |
| 键鼠、经典、漫游、手记、回放和视频导出 | `node accept.cjs ../outputs/逐风.html edge` |
| 检查上一项导出的 MP4 及音轨 | `node check-film.cjs acc-film.mp4 export edge` |
| 首页在 18 种视口的越界与重叠 | 先执行 `python build.py test`，再执行 `node layout.cjs` |

部分测试会在 `work/` 写入截图或短片，建议在解压副本中运行。查看日志和截图再判定成败，部分脚本只记录指标。手机场景通过浏览器模拟，真机的持续帧率、发热、触控手感及编码兼容性仍需单独验证。

### 开发包范围

本包包含可玩成品、全部游戏源码、构建所需素材和常用回归脚本。预告片、两张实机图、云纹理与预告制作工具、旧版兼容测试和对应的历史样本仅随完整工程提供。

## 下一轮可选方向

- 对比工坊近景和实际飞行镜头，先辨认纸鹤折面、龙身鳞片与机关边缘哪里最缺层次，改完用相同角度和画质比较。
- 为苍龙第二阶段尝试一种需要在走位和弹反之间选择的招式。先把预警、可躲范围和出招间隔做清楚，再对两种难度分别验证。
- 改动后复测老存档、离线启动和原有模式。交付时写明实际跑过的检查、失败项和未验证项。
