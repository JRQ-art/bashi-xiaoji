# 巴适小集 · 弘扬中国传统文化主题网站

> 前端课程期末考核作品 · 个人独立完成
> 作者：邱荣杰（学号 243817311721）
> 主题：弘扬中国传统文化（子标题：蜀地非遗与川味风物）
>
> **源码仓库：** https://github.com/JRQ-art/bashi-xiaoji
> **在线预览：** https://jrq-art.github.io/bashi-xiaoji/

一个纯手写的静态站点，把成都的非物质文化遗产（蜀锦、蜀绣、银花丝、盖碗茶）与川菜二十四味型、市井小吃组织成可浏览、可筛选、可下单的页面，用青绿、朱橙、宣纸米白三色重建新中式界面。全站不使用任何第三方前端框架。

## 目录结构

```
sl/
├── index.html          首页：轮播、分类筛选、商品卡片、城市寄语
├── culture.html        非遗文化：非遗一览表、蜀绣短片、盖碗茶三步
├── food.html           川味食单：味型表、小吃图集、担担面做法
├── about.html          关于：技术点对照表、作品演示、设计灵感
├── cart.html           购物车：数量增减、运费、结算与模拟支付
├── login.html          登录 / 注册：水墨长卷版式、找回密码弹层
├── ai.txt              全部素材提示词记录
├── images/             28 张配图（含非遗封面、演示视频封面）
├── css/                style.css / pages.css / auth.css / cart.css
├── js/                 script.js / pages.js / nav.js / auth.js / cart.js / bgm.js / video.js
├── audio/              ambient.wav（环境音）· lantingxu.flac（背景音乐）
└── video/              shuxiu.mp4（非遗短片）· demo.mp4（作品演示录屏）
```

## 技术点对照

| 考核项 | 实现位置 |
| --- | --- |
| 基本元素（标题/段落/图片/表格/列表） | 全站 |
| 超链接与导航 | 6 个页面导航互通，无空链、无死链 |
| CSS 选择器与盒模型 | `css/style.css` |
| Flex / Grid 布局 | 全站（80+ 处 Flex、4 处 Grid） |
| 表格 | `culture.html`、`food.html`、`about.html` |
| 无序列表 / 有序列表 | 导航与页脚用 `ul`；蜀绣工艺流程、盖碗茶三步、担担面五步用 `ol` |
| 表单控件 | `login.html`（登录/注册）、`cart.html`（结算）、首页搜索框 |
| 音频 | `about.html` 环境音 + 全站背景音乐（导航音符按钮） |
| 视频 | `culture.html` 非遗短片、`about.html` 作品演示 |
| 动画 | 8 组 `@keyframes` + 100+ 处 `transition` |
| JavaScript 交互 | 轮播、分类筛选、搜索、商品详情弹层、表单校验、localStorage 购物车与账号 |
| 无障碍细节 | `:focus-visible` 键盘焦点、`aria-label` / `role="dialog"`、`prefers-reduced-motion` 降级 |
| 响应式 | 992 / 768 / 480 三档断点，手机端汉堡菜单 |

## 本地预览

直接双击 `index.html` 可以浏览大部分功能；若浏览器限制了本地音频/视频，用一条命令起本地服务：

```bash
cd sl
python -m http.server 8123
# 打开 http://127.0.0.1:8123
```

## 部署到 GitHub Pages

本项目已发布，仓库与站点地址见文首。若要重新部署或换账号：

```bash
cd sl
git init
git add .
git commit -m "巴适小集：前端课程设计作品"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

推送后在仓库 **Settings → Pages** 中选择 `Deploy from a branch`，分支 `main`、目录 `/ (root)`，保存后等待 1–2 分钟，站点地址为：

```
https://<你的用户名>.github.io/<仓库名>/
```

> 注意：`audio/lantingxu.flac` 约 27MB，超过 GitHub 网页端单文件 25MB 的上传上限，请用上面的 `git push` 命令行方式提交，不要用网页拖拽上传。
> 若想减小仓库体积，可先转码为 MP3 再替换 `index.html` 等页面里的 `<audio id="bgm" src="...">`：
> `ffmpeg -i audio/lantingxu.flac -b:a 128k audio/lantingxu.mp3`

## 作品演示视频

要求：时长 3 分钟以内、压缩后 10MB 以内、嵌入网页。

1. 用系统录屏（Win + G）录制，按下面的顺序讲，控制在 3 分钟内。
2. 压缩（任选其一）：
   - 剪映导出时选 720P / 码率 1500kbps 左右；
   - 命令行：`ffmpeg -i demo.mov -vf scale=1280:-2 -c:v libx264 -crf 30 -preset slow -c:a aac -b:a 96k demo.mp4`
3. 把成片命名为 `demo.mp4` 放进 `video/` 目录，`about.html` 的「作品演示」卡片会自动可播（封面图 `images/demo-cover.jpg` 已是首页截图，可自行替换）。

建议分镜（总时长约 2 分 50 秒）：

| 时间 | 内容 | 讲什么 |
| --- | --- | --- |
| 0:00–0:20 | 首页首屏 | 主题、配色取自蜀锦与盖碗茶，三色体系 |
| 0:20–0:50 | 轮播 + 分类筛选 + 搜索 | 纯 JS 实现，无框架 |
| 0:50–1:20 | 非遗页 | 表格、有序列表、本地 MP4 视频、竖屏版式适配 |
| 1:20–1:45 | 川味食单 | 味型表、图片排版、hover 效果 |
| 1:45–2:20 | 加入购物车 → 购物车 → 结算 | localStorage、运费规则、表单校验、订单号生成 |
| 2:20–2:50 | 登录 / 注册 | 校验规则、找回密码弹层、页面不跳转 |

## 素材与版权

- 全站配图、水墨背景均为 AI 生成（豆包图像生成 / Seedream 5.5），提示词全部收录于 `ai.txt`。
- 非遗短片《蜀绣》来自哔哩哔哩（重庆市非遗保护中心），已本地化仅作教学演示。
- 背景音乐《兰亭序》为个人自购音频，仅用于课程作业演示，不作商业分发。
- 页面文字依据公开资料整理撰写。
