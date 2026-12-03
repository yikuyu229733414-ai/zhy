# 「高级网页设计I」期末大作业 · 知乎网站模仿 · 1 阶段规划

## 一、背景与目标

依据《高级网页设计I 期末试题（大作业）》与《三级项目实验指导书》，新建一个**独立、完整、可交付**的「知乎网站模仿」期末项目，放入新文件夹 **`da xiang mu/`**。1 阶段先搭好地基：**建目录、建规则、初始化项目、连通 MySQL 并用网页查看结果、下载图标与图片**。后续阶段再补齐全部页面、后台、LLM 与文档。

### 已确认的关键决策
| 项 | 取值 |
|---|---|
| 选题 | 知乎（沿用三级项目题材） |
| 端 | PC 端（不要求响应式） |
| 命名前缀 | **`zhy_`**（类名 / JS变量 / 数据库表名统一以本人姓名首字母开头） |
| 后端路径 | 路径 A：真实 Node/Express + 本地 MySQL |
| 存放目录 | `da xiang mu/` |
| 姓名/学号 | 张浩扬 / 24001010302（注释头与文档用） |

### 大作业硬性要求（最终需全部满足，1 阶段为此打基础）
- 前台页面 **≥ 8**（后台管理单独计），必含：首页(一级)、栏目/列表页(二级)、内容/详情页(三级, `?id=` 传参加载)、登录、注册、个人中心/我的。
- 前端接口 **≥ 5**，必做 **列表 / 详情 / 搜索**；主数据 JSON 驱动。
- JS 效果 **≥ 6**（覆盖 轮播图 / tab / onscroll / localStorage / 表单校验 / 搜索过滤 至少 3 种）。
- 动画 **≥ 3**（canvas / transition / animation 至少 2 种）。
- 登录注册：表单校验 + 登录态保持；密码加密(sha256 加盐)与图形验证码至少 1 项。
- 后台管理：登录注册 + **≥ 3 实体**增删改查(列表) + 搜索 + 分页 + 仪表盘图表 + 未登录鉴权拦截。
- **≥ 1 处 LLM 调用**支撑某功能。
- 资源全本地：**iconfont 字体 + 图片**，禁 CDN、禁 Vue/React/jQuery/Bootstrap/任何 CSS 框架与 UI 库。
- 文件头注释含姓名/学号/时间；类名变量风格统一；项目根有 `AGENTS.md`、提示词记录、数据库/接口文档。

---

## 二、项目架构（`da xiang mu/`）

```
da xiang mu/
├── AGENTS.md                # 规则：命名 zhy_、注释头、提示词日志、本地资源、禁CDN、本地运行
├── README.md                # 本地运行步骤（前后端如何启动）
├── zhy_prompt.md            # 提示词记录（追加写，禁止覆盖）
├── database.md              # 数据库文档（建库建表 + 测试数据，按执行顺序追加）
├── api.md                   # 接口文档（RESTful，统一 code/msg/data）
├── backend/
│   ├── package.json         # express, mysql2, dotenv, cors, multer(预留)
│   ├── .env                 # DB_HOST/DB_USER/DB_PASSWORD/DB_NAME, LLM_*(预留), PORT
│   ├── app.js               # Express 入口，端口 8303，express.static 托管 frontend/
│   ├── config/
│   │   └── zhy_db.js        # mysql2 连接池（读 .env，库名 zhy_zhihu）
│   ├── routes/              # zhy_questionRouter / zhy_userRouter / zhy_adminRouter / zhy_aiRouter ...
│   └── controllers/         # 与 routes 一一对应
└── frontend/
    ├── index.html           # 首页（一级）：banner 轮播 + 推荐/热榜问题流 + 话题侧栏
    ├── list.html            # 栏目/列表页（二级）：按话题筛选 + 搜索 + 分页的问题列表
    ├── detail.html          # 内容/详情页（三级）：?id= 加载问题+回答+评论+点赞收藏
    ├── login.html           # 登录
    ├── register.html        # 注册
    ├── profile.html         # 个人中心/我的：资料 + 我的提问/回答/收藏 + 设置
    ├── search.html          # 搜索结果页（搜索过滤 + 搜索历史 localStorage）
    ├── ask.html             # 提问页（发布问题，表单校验）
    ├── ai.html              # LLM 功能页（AI 问题摘要 / 智能问答）
    ├── admin/               # 后台管理（不计入 8 页）
    │   ├── admin.html       #   登录后进入：仪表盘 + 3 实体 CRUD
    │   └── (js/css 复用 zhy_ 前缀)
    ├── css/zhy_*.css
    ├── js/zhy_*.js
    ├── fonts/               # iconfont 字体(woff/ttf) + iconfont.css
    └── images/              # 知乎相关图片，英文/数字文件名
```

页面合计：前台 9 页（≥8 达标）+ 后台管理 1 页。

---

## 三、MySQL 表结构（库 `zhy_zhihu`，表名 `zhy_` 前缀）

| 表 | 关键字段 | 用途 |
|---|---|---|
| `zhy_user` | id, username(uniq), password(sha256加盐), nickname, avatar, bio, gender, role('user'/'admin'), token, created_at | 用户 / 登录注册 / 后台 |
| `zhy_topic` | id, name, description, icon | 话题 / 栏目分类（列表页筛选） |
| `zhy_question` | id, title, content, topic_id, author_id, views, votes, created_at | 问题（列表/详情主数据） |
| `zhy_answer` | id, question_id, content, author_id, votes, created_at | 回答 |
| `zhy_comment` | id, answer_id, content, author_id, created_at | 评论 |
| `zhy_vote` | id, user_id, target_type('question'/'answer'), target_id, created_at | 点赞/赞同 |
| `zhy_favorite` | id, user_id, target_type, target_id, created_at | 收藏 |

服务启动幂等建表 + 灌入知乎示例数据（话题、问题、回答、评论、用户）。

---

## 四、接口清单（`/api/zhy/*`，统一 `{code, msg, data}`）

**主数据（列表/详情/搜索 必做）**
- `GET  /api/zhy/question/list?topic_id=&keyword=&page=&size=` —— 列表（搜索 + 分页）
- `GET  /api/zhy/question/detail/:id` —— 详情（供 `detail.html?id=` 用）
- `GET  /api/zhy/search?keyword=` —— 搜索
- `GET  /api/zhy/topic/list` —— 栏目列表
- `GET  /api/zhy/answer/list?question_id=` —— 回答列表

**交互（可选加分）**
- `POST /api/zhy/question`、`/api/zhy/answer`、`/api/zhy/comment`、`/api/zhy/vote`、`/api/zhy/favorite`

**登录注册**
- `GET  /api/zhy/user/captcha`、`POST /register`、`POST /login`、`GET /me`、`POST /logout`

**LLM（≥1 项）**
- `POST /api/zhy/ai/summary`（问题摘要）或 `/api/zhy/ai/answer`

**后台管理（鉴权拦截中间件 `zhy_adminAuth`）**
- `GET  /api/zhy/admin/stats` —— 仪表盘（真实统计，Canvas 图表）
- `GET/POST/PUT/DELETE /api/zhy/admin/{user|question|answer}/...` —— 3 实体 CRUD + 搜索 + 分页

---

## 五、1 阶段实施步骤（本次交付）

1. **建目录与规则**：创建 `da xiang mu/` 及上述子目录；写 `AGENTS.md`（命名 `zhy_`、注释头模板 `姓名：张浩扬  建立时间：<时刻>  模型：MiMo-V2.6-Pro  功能：xxx`、追加写 `zhy_prompt.md`、资源全本地、禁 CDN、本地运行说明）；初始化 `zhy_prompt.md`、`README.md`。
2. **初始化后端骨架**：`backend/package.json`、`.env`、`app.js`(端口 8303, 静态托管)、`config/zhy_db.js`(mysql2 连接池)、`routes/`+`controllers/` 骨架；`npm install` 装 express/mysql2/dotenv/cors。
3. **链接数据库**：建库 `zhy_zhihu` + 第三节全部表 + 灌知乎示例数据（写入 `database.md` 留档）；后端启动幂等建表；实现 **列表 / 详情 / 搜索** 三个接口（`api.md` 留档）。
4. **查看结果（网页）**：写 `frontend/index.html`(首页骨架) + `frontend/list.html`，用 fetch 调列表/搜索接口把问题数据渲染到页面，**验证 DB → API → 网页 数据流跑通**（含搜索过滤、分页）。
5. **图标**：获取 iconfont 字体文件(woff/ttf)+`iconfont.css` 放 `frontend/fonts/`，在页面 ≥3 处引用。
6. **图片**：准备知乎相关图片（logo/banner/头像/封面）放 `frontend/images/`，**英文/数字命名**（如 `zhihu_logo.png`、`banner_01.jpg`、`avatar_01.png`），不带汉字、不用带文字截图。

> 命名统一 `zhy_`：CSS 类/ID、JS 变量、表名、路由文件、控制器文件均以 `zhy_` 开头。

---

## 六、后续阶段（概览，本次不做）
补齐 detail/login/register/profile/search/ask/ai 页面与交互、登录注册鉴权、后台 admin（仪表盘 + 3 实体 CRUD + 搜索分页 + 鉴权拦截）、LLM 功能、JS 效果(≥6)与动画(≥3)、README/接口文档/数据库文档、Git 发布、项目报告与演示视频。

---

## 七、验证方式
- `node backend/app.js` 启动无报错，控制台提示建表/种子完成、监听 8303。
- 浏览器开 `http://localhost:8303/list.html`：问题列表来自 MySQL 真实数据，搜索/分页可用。
- `http://localhost:8303/detail.html?id=1` 能按 id 加载对应问题（后续阶段完善，1 阶段先通接口）。
- 页面引用 iconfont 图标正常显示、图片正常加载（非裂图）。
- 核对：目录/规则/`zhy_` 命名/注释头/`zhy_prompt.md` 日志齐全；未引入任何 CDN/框架。

---

## 八、注意事项 / 待解决
- **iconfont 来源**：`iconfont.cn` 下载「字体文件+CSS」通常需登录建项目。若需登录，届时请你在浏览器登录或提供替代方案；否则我用可本地下载的开源 iconfont 字体满足「本地字体+CSS」要求。
- **图片来源**：知乎相关图（logo/头像/封面/横幅）用生成或合规图片，英文命名，避免带文字截图（试题禁止）。
- **不提交**：`node_modules`、`backend/.env` 密钥；仅源码 + 文档。
