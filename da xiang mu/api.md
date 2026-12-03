# 接口文档（api.md）

<!-- 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 14:36:21  模型：MiMo-V2.6-Pro -->

- 基础地址：`http://localhost:8303/api/zhy`
- 统一响应：`{ "code": 0, "msg": "ok", "data": ... }`（`code=0` 成功，非 0 失败）
- 风格：接近 RESTful，GET 查询、URL 传参；数据由 MySQL 驱动。

## 主数据接口（必做：列表 / 详情 / 搜索）

### GET /question/list —— 问题列表（搜索 + 分页）
- 参数：`topic_id`（可选，话题过滤）、`keyword`（可选，标题/内容模糊搜索）、`page`（默认 1）、`size`（默认 10）
- 响应 `data`：
```json
{ "zhy_list": [ { "id":1, "title":"…", "content":"…", "views":0, "votes":0, "created_at":"…", "topic_id":2, "topic_name":"科技", "author_id":2, "author_name":"张浩扬", "author_avatar":"avatar_01.png", "answer_count":2 } ], "zhy_total": 12, "zhy_page": 1, "zhy_size": 10 }
```

### GET /question/detail/:id —— 问题详情（供 detail.html?id= 用）
- 参数：`id`（路径）
- 响应 `data`：单个问题对象（含 `topic_name`、`author_name`、`author_bio`），并自动 `views+1`。

### GET /search —— 搜索
- 参数：`keyword`（必填）
- 响应 `data`：`{ "zhy_list": [...], "zhy_total": n }`（按赞同/浏览排序，最多 30 条）

## 发布接口（需登录，Header: `Authorization: Bearer <token>`）

### POST /question —— 发布问题（供 ask.html 用）
- body：`{ "zhy_title": "…（5~100 字）", "zhy_content": "…（选填，≤2000 字）", "zhy_topic_id": 2 }`
- 响应 `data`：`{ "zhy_id": 13 }`（新问题 id，前端据此跳 `detail.html?id=`）
- 校验：标题长度、描述长度、话题必须存在；未登录返回 `code=401`。

## AI 接口（LLM 功能，供 ai.html 用）

### POST /ai/summary —— AI 智能摘要
- body：`{ "zhy_text": "…（必填，≤5000 字）" }`
- 响应 `data`：`{ "zhy_summary": "……摘要文本……", "zhy_model": "deepseek-ai/DeepSeek-V4-Flash" }`
- 说明：服务端调用硅基流动（SiliconFlow）大模型接口，密钥仅存于 `backend/.env`，不暴露给前端；60 秒超时保护。

## 支撑接口

### GET /topic/list —— 话题（栏目）列表
- 响应 `data`：`{ "zhy_list": [ { "id":1, "name":"互联网", "description":"…", "icon":"…" } ] }`

### GET /answer/list —— 某问题的回答列表
- 参数：`question_id`
- 响应 `data`：`{ "zhy_list": [ { "id":1, "question_id":1, "content":"…", "votes":0, "author_name":"…", "author_avatar":"…" } ] }`

## 后台管理接口（admin 后台，需管理员：Header `Authorization: Bearer <token>` 且 role=admin）
> 鉴权拦截：未登录返回 `code=401`；已登录但非管理员返回 `code=403`。

### GET /admin/stats —— 仪表盘统计
- 响应 `data`：`{ "zhy_userCount": 6, "zhy_questionCount": 12, "zhy_answerCount": 20, "zhy_commentCount": 8, "zhy_topicDist": [ { "zhy_name": "科技", "zhy_count": 3 } ], "zhy_recent": [ { "id":1, "title":"…", "views":0, "votes":0, "created_at":"…", "author_name":"…" } ] }`

### 用户管理
- `GET /admin/user/list` —— 参数 `keyword`（用户名/昵称模糊）、`zhy_page`、`zhy_size`；响应 `data`：`{ "zhy_list": [...], "zhy_total": n, "zhy_page": 1, "zhy_size": 10 }`（列表项含 `question_count`、`answer_count`）
- `POST /admin/user` —— body `{ "zhy_username", "zhy_password", "zhy_nickname", "zhy_role", "zhy_bio", "zhy_gender" }`；响应 `data`：`{ "zhy_id": 7 }`
- `PUT /admin/user/:id` —— body 可选 `zhy_nickname / zhy_bio / zhy_gender / zhy_role / zhy_password`（重置密码）
- `DELETE /admin/user/:id` —— 级联删除其提问/回答/评论；不能删除自己

### 问题管理
- `GET /admin/question/list` —— 参数 `keyword`（标题/内容模糊）、`zhy_page`、`zhy_size`；响应同上（列表项含 `topic_name`、`author_name`、`answer_count`）
- `POST /admin/question` —— body `{ "zhy_title", "zhy_content", "zhy_topic_id" }`；响应 `data`：`{ "zhy_id": 13 }`
- `PUT /admin/question/:id` —— body 可选 `zhy_title / zhy_content / zhy_topic_id`
- `DELETE /admin/question/:id` —— 级联删除其回答与评论

### 回答管理
- `GET /admin/answer/list` —— 参数 `keyword`（内容/所属问题标题模糊）、`zhy_page`、`zhy_size`；响应同上（列表项含 `question_title`、`author_name`）
- `POST /admin/answer` —— body `{ "zhy_content", "zhy_question_id" }`；响应 `data`：`{ "zhy_id": 21 }`
- `PUT /admin/answer/:id` —— body 可选 `zhy_content / zhy_question_id`
- `DELETE /admin/answer/:id` —— 级联删除其评论

## 前端调用示例
```js
const zhy_res = await fetch('/api/zhy/question/list?size=10');
const zhy_json = await zhy_res.json();
if (zhy_json.code === 0) { /* 渲染 zhy_json.data.zhy_list */ }
```
