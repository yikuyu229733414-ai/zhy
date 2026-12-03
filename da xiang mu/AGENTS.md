# AGENTS.md —— 知乎网站模仿（高级网页设计I 期末大作业）

本项目是《高级网页设计I》期末大作业「知乎网站模仿」。PC 端、原生 HTML/CSS/JavaScript 前端 + Node.js/Express 后端 + 本地 MySQL 数据库（后端路径 A）。**纯本地资源，禁止任何 CDN 在线引入。**

## 技术红线（试题硬性要求）
- 前端只用原生 HTML5 / CSS3 / JavaScript（ES6+）。
- **禁止**：Vue、React、jQuery、Bootstrap、任何 UI 组件库、任何 CSS 框架、**任何 CDN 在线引入的库**。
- **允许**：图表库（如 ECharts，须本地下载）、Swiper（本地）、iconfont 字体文件及配套 CSS（本地下载）、animate.css（本地）。
- 图片、图标、字体**全部本地**，放 `frontend/images/`、`frontend/fonts/`；**禁止使用带文字的截图充当页面图片**。
- 数据库：本地 MySQL（服务 MySQL84）。凭据写在 `backend/.env`，**不得写入代码、不得提交**。

## 命名与注释规范
1. **所有 CSS 类名 / ID、JS 变量与函数、数据库表名一律以 `zhy_` 开头**（本人姓名首字母），全项目风格统一。
   - 例：`zhy_nav`、`zhy_main`、`zhy_questionList`、表 `zhy_user` / `zhy_question`。
   - 路由文件 / 控制器文件也用 `zhy_` 前缀：`zhy_questionRouter.js`、`zhy_questionController.js`。
2. **每个新建 HTML / CSS / JS / 后端 JS 文件头部必须含注释**：
   - HTML 用：`<!-- 姓名：张浩扬  学号：24001010302  建立时间：yyyy-MM-dd HH:mm:ss  模型：MiMo-V2.6-Pro  功能：xxx -->`
   - JS / CSS / 后端用 `//` 或 `/* */` 同款信息首行注释。
3. **每次执行任务前，将本次任务信息追加写入 `zhy_prompt.md`**（不覆盖原有内容）。内容须含：当前时间、使用的模型、本次提示词原文。

## 目录结构
```
da xiang mu/
├── AGENTS.md / README.md / zhy_prompt.md / database.md / api.md
├── backend/          # Node/Express + MySQL（端口 8303）
│   ├── app.js / package.json / .env
│   ├── config/zhy_db.js
│   ├── routes/zhy_*.js
│   └── controllers/zhy_*.js
└── frontend/         # 静态前端（原生）
    ├── *.html        # 前台页面（≥8 页）
    ├── admin/        # 后台管理（单独计，不计入 8 页）
    ├── css/zhy_*.css / js/zhy_*.js
    ├── fonts/        # iconfont 字体 + iconfont.css
    └── images/       # 知乎相关图片（英文/数字命名，不带汉字）
```

## 本地运行
1. 后端：`cd backend && npm install && node app.js`（或双击 `run.bat`），监听 `http://localhost:8303`，启动时幂等建库建表并灌入示例数据。
2. 前端由后端 `express.static` 托管：浏览器打开 `http://localhost:8303/index.html` 等。
3. 也可直接用浏览器 `file://` 打开纯静态页，但**依赖接口的页面必须通过 http://localhost:8303 访问**。

## 文档与交付
- `README.md`：本地运行步骤；`api.md`：接口文档（统一 `{code, msg, data}`）；`database.md`：建库建表与测试数据；`zhy_prompt.md`：提示词记录。
- 提交源码 + 文档，**不提交 `node_modules`、`backend/.env`**。
