# 数据库文档（database.md）

<!-- 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 14:36:21  模型：MiMo-V2.6-Pro -->

## 概述
- 数据库：本地 MySQL（服务 `MySQL84`），库名 **`zhy_zhihu`**，字符集 `utf8mb4`（支持中文/emoji）。
- 建库建表与测试数据由后端启动时**幂等执行**（`backend/config/zhy_init.js`），无需手工建库。
- 凭据在 `backend/.env`（`DB_HOST/DB_USER/DB_PASSWORD/DB_NAME`），不入库、不提交。
- 表名统一 **`zhy_`** 前缀。

## 建库
```sql
CREATE DATABASE IF NOT EXISTS `zhy_zhihu` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 表结构

### zhy_user 用户
| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT PK AUTO_INCREMENT | 用户 ID |
| username | VARCHAR(50) UNIQUE | 登录名 |
| password | VARCHAR(64) | sha256(盐+明文) 密文，不存明文 |
| nickname | VARCHAR(50) | 昵称 |
| avatar | VARCHAR(255) | 头像（images 下英文文件名） |
| bio | VARCHAR(255) | 简介 |
| gender | VARCHAR(10) | 性别 |
| role | VARCHAR(10) | 'user' / 'admin' |
| token | VARCHAR(64) | 登录态令牌 |
| created_at | DATETIME | 注册时间 |

### zhy_topic 话题（栏目）
| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT PK | 话题 ID |
| name | VARCHAR(50) | 话题名 |
| description | VARCHAR(255) | 描述 |
| icon | VARCHAR(50) | 图标标识 |

### zhy_question 问题（列表/详情主数据）
| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT PK | 问题 ID（detail.html?id=） |
| title | VARCHAR(200) | 标题 |
| content | TEXT | 描述 |
| topic_id | INT | 所属话题 |
| author_id | INT | 作者 |
| views | INT | 浏览量 |
| votes | INT | 赞同数 |
| created_at | DATETIME | 发布时间 |

### zhy_answer 回答
| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT PK | 回答 ID |
| question_id | INT | 所属问题 |
| content | TEXT | 回答内容 |
| author_id | INT | 作者 |
| votes | INT | 赞同数 |
| created_at | DATETIME | 回答时间 |

### zhy_comment 评论
| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT PK | 评论 ID |
| answer_id | INT | 所属回答 |
| content | VARCHAR(500) | 评论内容 |
| author_id | INT | 作者 |
| created_at | DATETIME | 评论时间 |

### zhy_vote 点赞 / zhy_favorite 收藏
| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT PK | 主键 |
| user_id | INT | 用户 |
| target_type | VARCHAR(10) | 'question' / 'answer' |
| target_id | INT | 目标 ID |
| created_at | DATETIME | 时间 |
| 唯一键 | (user_id, target_type, target_id) | 防重复点赞/收藏 |

## 测试数据（种子，首次启动灌入）
- 话题 8：互联网、科技、职场、生活、教育、金融、数码、健康
- 用户 6：`admin/123456`（管理员）、`zhanghaoyang`、`liming`、`wangfang`、`chenjing`、`zhaolei`（均 `123456`）
- 问题 12：知乎风格问答（覆盖各话题，含浏览量/赞同数/时间）
- 回答 12、评论 6：用于详情页展示

## 执行顺序（留档）
1. `CREATE DATABASE zhy_zhihu`（幂等）
2. `CREATE TABLE IF NOT EXISTS` × 7（zhy_user / zhy_topic / zhy_question / zhy_answer / zhy_comment / zhy_vote / zhy_favorite）
3. 灌入种子数据（仅当 `zhy_question` 为空）
