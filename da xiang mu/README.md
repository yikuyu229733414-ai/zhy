# 知乎网站模仿（高级网页设计I 期末大作业）

PC 端「知乎网站模仿」。原生 HTML/CSS/JavaScript 前端 + Node.js/Express 后端 + 本地 MySQL 数据库。纯本地资源，无 CDN、无第三方框架。

- 姓名：张浩扬　学号：24001010302
- 选题：知乎（仿站类）　端：PC 端　后端路径：A（真实后端 + 真实数据库）

## 本地运行步骤
1. **准备数据库**：本机已运行 MySQL（服务名 `MySQL84`）。后端启动时会自动创建数据库 `zhy_zhihu`、建表并灌入示例数据，无需手动建库。
2. **安装依赖**：
   ```bash
   cd backend
   npm install
   ```
3. **启动后端**：
   ```bash
   node app.js
   ```
   或在 `da xiang mu` 目录双击 `run.bat`。启动后监听 `http://localhost:8303`，控制台会提示建库建表与种子数据完成。
4. **访问前端**：浏览器打开 `http://localhost:8303/index.html`（前端由后端 `express.static` 托管）。依赖接口的页面必须通过该地址访问，不要用 `file://` 双击打开。

## 数据库配置
凭据写在 `backend/.env`（已 `.gitignore`，不提交）：
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=root
DB_NAME=zhy_zhihu
PORT=8303
```

## 目录说明
- `backend/` —— Node/Express + MySQL（路由 `routes/zhy_*.js`，控制器 `controllers/zhy_*.js`）
- `frontend/` —— 静态前端（`css/`、`js/`、`fonts/` iconfont、`images/` 知乎图片）
- `api.md` —— 接口文档；`database.md` —— 数据库文档；`zhy_prompt.md` —— 提示词记录

## 提交物
源码（前端 + 后端）、README、接口/数据库文档、提示词记录、项目报告、演示视频、数据库导出文件。不提交 `node_modules` 与 `backend/.env`。
