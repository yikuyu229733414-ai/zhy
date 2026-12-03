// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 17:22:10  模型：MiMo-V2.6-Pro  功能：后台管理控制器（仪表盘统计 / 用户、问题、回答三实体 CRUD + 搜索 + 分页），仅 admin 角色可调用
const zhy_pool = require('../config/zhy_db');
const { zhy_hashPassword } = require('../config/zhy_init');

function zhy_ok(zhy_res, zhy_msg, zhy_data) { zhy_res.json({ code: 0, msg: zhy_msg, data: zhy_data }); }
function zhy_fail(zhy_res, zhy_code, zhy_msg) { zhy_res.json({ code: zhy_code, msg: zhy_msg, data: null }); }

// 分页参数解析（page 默认 1，size 默认 10，最大 100）
function zhy_pageInfo(zhy_query) {
    var zhy_page = Math.max(1, parseInt(zhy_query.zhy_page || zhy_query.page, 10) || 1);
    var zhy_size = Math.min(100, Math.max(1, parseInt(zhy_query.zhy_size || zhy_query.size, 10) || 10));
    return { zhy_page: zhy_page, zhy_size: zhy_size, zhy_offset: (zhy_page - 1) * zhy_size };
}

// 管理员鉴权中间件：先 token 鉴权，再校验 role === 'admin'，否则 403
exports.zhy_adminAuth = async function (zhy_req, zhy_res, zhy_next) {
    try {
        var zhy_token = (zhy_req.headers['authorization'] || '').replace('Bearer ', '').trim();
        if (!zhy_token) { return zhy_fail(zhy_res, 401, '未登录：请先登录'); }
        var [zhy_rows] = await zhy_pool.query('SELECT id, username, nickname, avatar, bio, gender, role FROM zhy_user WHERE token = ?', [zhy_token]);
        if (zhy_rows.length === 0) { return zhy_fail(zhy_res, 401, '登录已失效：请重新登录'); }
        if (zhy_rows[0].role !== 'admin') { return zhy_fail(zhy_res, 403, '无权限：仅管理员可访问后台'); }
        zhy_req.zhy_user = zhy_rows[0];
        zhy_next();
    } catch (zhy_err) { zhy_fail(zhy_res, 401, '鉴权失败'); }
};

// ===== 仪表盘统计 =====
// GET /api/zhy/admin/stats
exports.zhy_stats = async function (zhy_req, zhy_res) {
    try {
        var [[zhy_u]] = await zhy_pool.query('SELECT COUNT(*) AS zhy_n FROM zhy_user');
        var [[zhy_q]] = await zhy_pool.query('SELECT COUNT(*) AS zhy_n FROM zhy_question');
        var [[zhy_a]] = await zhy_pool.query('SELECT COUNT(*) AS zhy_n FROM zhy_answer');
        var [[zhy_c]] = await zhy_pool.query('SELECT COUNT(*) AS zhy_n FROM zhy_comment');
        // 话题分布（柱状图数据）
        var [zhy_dist] = await zhy_pool.query(
            'SELECT t.name AS zhy_name, COUNT(q.id) AS zhy_count FROM zhy_topic t' +
            ' LEFT JOIN zhy_question q ON q.topic_id = t.id GROUP BY t.id, t.name ORDER BY zhy_count DESC'
        );
        // 最近 5 条提问（动态表）
        var [zhy_recent] = await zhy_pool.query(
            'SELECT q.id, q.title, q.views, q.votes, q.created_at, u.nickname AS author_name FROM zhy_question q' +
            ' LEFT JOIN zhy_user u ON u.id = q.author_id ORDER BY q.created_at DESC LIMIT 5'
        );
        zhy_ok(zhy_res, 'ok', {
            zhy_userCount: zhy_u.zhy_n, zhy_questionCount: zhy_q.zhy_n,
            zhy_answerCount: zhy_a.zhy_n, zhy_commentCount: zhy_c.zhy_n,
            zhy_topicDist: zhy_dist, zhy_recent: zhy_recent
        });
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '统计失败：' + zhy_err.message); }
};

// ==================== 用户管理 ====================
// GET /api/zhy/admin/user/list?keyword=&zhy_page=&zhy_size=
exports.zhy_userList = async function (zhy_req, zhy_res) {
    try {
        var zhy_p = zhy_pageInfo(zhy_req.query);
        var zhy_kw = (zhy_req.query.keyword || zhy_req.query.zhy_keyword || '').trim();
        var zhy_where = '', zhy_params = [];
        if (zhy_kw) {
            zhy_where = ' WHERE u.username LIKE ? OR u.nickname LIKE ?';
            zhy_params = ['%' + zhy_kw + '%', '%' + zhy_kw + '%'];
        }
        var [[zhy_total]] = await zhy_pool.query('SELECT COUNT(*) AS zhy_n FROM zhy_user u' + zhy_where, zhy_params);
        var [zhy_rows] = await zhy_pool.query(
            'SELECT u.id, u.username, u.nickname, u.avatar, u.bio, u.gender, u.role, u.created_at,' +
            ' (SELECT COUNT(*) FROM zhy_question q WHERE q.author_id = u.id) AS question_count,' +
            ' (SELECT COUNT(*) FROM zhy_answer a WHERE a.author_id = u.id) AS answer_count' +
            ' FROM zhy_user u' + zhy_where + ' ORDER BY u.id ASC LIMIT ?, ?',
            zhy_params.concat([zhy_p.zhy_offset, zhy_p.zhy_size])
        );
        zhy_ok(zhy_res, 'ok', { zhy_list: zhy_rows, zhy_total: zhy_total.zhy_n, zhy_page: zhy_p.zhy_page, zhy_size: zhy_p.zhy_size });
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '查询失败：' + zhy_err.message); }
};

// POST /api/zhy/admin/user —— 新增用户
exports.zhy_userCreate = async function (zhy_req, zhy_res) {
    try {
        var zhy_b = zhy_req.body || {};
        var zhy_username = (zhy_b.zhy_username || '').trim();
        var zhy_password = zhy_b.zhy_password || '';
        var zhy_nickname = (zhy_b.zhy_nickname || '').trim() || zhy_username;
        var zhy_role = zhy_b.zhy_role === 'admin' ? 'admin' : 'user';
        if (!/^[A-Za-z0-9_一-龥]{3,20}$/.test(zhy_username)) { return zhy_fail(zhy_res, 1, '用户名须为 3~20 位字母、数字、中文或下划线'); }
        if (zhy_password.length < 6 || zhy_password.length > 20) { return zhy_fail(zhy_res, 1, '密码长度须为 6~20 位'); }
        var [zhy_exist] = await zhy_pool.query('SELECT id FROM zhy_user WHERE username = ?', [zhy_username]);
        if (zhy_exist.length > 0) { return zhy_fail(zhy_res, 1, '用户名已存在'); }
        var [zhy_r] = await zhy_pool.query(
            'INSERT INTO zhy_user (username, password, nickname, avatar, bio, gender, role) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [zhy_username, zhy_hashPassword(zhy_password), zhy_nickname, 'avatar_01.jpg', (zhy_b.zhy_bio || '').trim(), (zhy_b.zhy_gender || '').trim(), zhy_role]
        );
        zhy_ok(zhy_res, '用户创建成功', { zhy_id: zhy_r.insertId });
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '创建失败：' + zhy_err.message); }
};

// PUT /api/zhy/admin/user/:id —— 修改用户（昵称/简介/性别/角色/重置密码）
exports.zhy_userUpdate = async function (zhy_req, zhy_res) {
    try {
        var zhy_id = parseInt(zhy_req.params.id, 10);
        var zhy_b = zhy_req.body || {};
        var zhy_sets = [], zhy_params = [];
        if (zhy_b.zhy_nickname !== undefined) { zhy_sets.push('nickname = ?'); zhy_params.push(String(zhy_b.zhy_nickname).trim()); }
        if (zhy_b.zhy_bio !== undefined) { zhy_sets.push('bio = ?'); zhy_params.push(String(zhy_b.zhy_bio).trim()); }
        if (zhy_b.zhy_gender !== undefined) { zhy_sets.push('gender = ?'); zhy_params.push(String(zhy_b.zhy_gender).trim()); }
        if (zhy_b.zhy_role !== undefined) {
            if (zhy_b.zhy_role !== 'admin' && zhy_b.zhy_role !== 'user') { return zhy_fail(zhy_res, 1, '角色只能是 admin 或 user'); }
            if (zhy_id === zhy_req.zhy_user.id && zhy_b.zhy_role !== 'admin') { return zhy_fail(zhy_res, 1, '不能取消自己的管理员角色'); }
            zhy_sets.push('role = ?'); zhy_params.push(zhy_b.zhy_role);
        }
        if (zhy_b.zhy_password) {
            if (zhy_b.zhy_password.length < 6 || zhy_b.zhy_password.length > 20) { return zhy_fail(zhy_res, 1, '密码长度须为 6~20 位'); }
            zhy_sets.push('password = ?'); zhy_params.push(zhy_hashPassword(zhy_b.zhy_password));
        }
        if (zhy_sets.length === 0) { return zhy_fail(zhy_res, 1, '没有需要修改的内容'); }
        zhy_params.push(zhy_id);
        var [zhy_r] = await zhy_pool.query('UPDATE zhy_user SET ' + zhy_sets.join(', ') + ' WHERE id = ?', zhy_params);
        if (zhy_r.affectedRows === 0) { return zhy_fail(zhy_res, 1, '用户不存在'); }
        zhy_ok(zhy_res, '用户修改成功', null);
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '修改失败：' + zhy_err.message); }
};

// DELETE /api/zhy/admin/user/:id —— 删除用户（级联删除其提问/回答/评论）
exports.zhy_userDelete = async function (zhy_req, zhy_res) {
    try {
        var zhy_id = parseInt(zhy_req.params.id, 10);
        if (zhy_id === zhy_req.zhy_user.id) { return zhy_fail(zhy_res, 1, '不能删除当前登录的管理员账号'); }
        var [zhy_qids] = await zhy_pool.query('SELECT id FROM zhy_question WHERE author_id = ?', [zhy_id]);
        if (zhy_qids.length > 0) {
            var zhy_ids = zhy_qids.map(function (x) { return x.id; });
            await zhy_pool.query('DELETE FROM zhy_comment WHERE answer_id IN (SELECT id FROM zhy_answer WHERE question_id IN (?))', [zhy_ids]);
            await zhy_pool.query('DELETE FROM zhy_answer WHERE question_id IN (?)', [zhy_ids]);
            await zhy_pool.query('DELETE FROM zhy_question WHERE id IN (?)', [zhy_ids]);
        }
        var [zhy_aids] = await zhy_pool.query('SELECT id FROM zhy_answer WHERE author_id = ?', [zhy_id]);
        if (zhy_aids.length > 0) {
            var zhy_aidArr = zhy_aids.map(function (x) { return x.id; });
            await zhy_pool.query('DELETE FROM zhy_comment WHERE answer_id IN (?)', [zhy_aidArr]);
            await zhy_pool.query('DELETE FROM zhy_answer WHERE id IN (?)', [zhy_aidArr]);
        }
        await zhy_pool.query('DELETE FROM zhy_comment WHERE author_id = ?', [zhy_id]);
        var [zhy_r] = await zhy_pool.query('DELETE FROM zhy_user WHERE id = ?', [zhy_id]);
        if (zhy_r.affectedRows === 0) { return zhy_fail(zhy_res, 1, '用户不存在'); }
        zhy_ok(zhy_res, '用户及其内容已删除', null);
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '删除失败：' + zhy_err.message); }
};

// ==================== 问题管理 ====================
// GET /api/zhy/admin/question/list?keyword=&zhy_page=&zhy_size=
exports.zhy_questionList = async function (zhy_req, zhy_res) {
    try {
        var zhy_p = zhy_pageInfo(zhy_req.query);
        var zhy_kw = (zhy_req.query.keyword || zhy_req.query.zhy_keyword || '').trim();
        var zhy_where = '', zhy_params = [];
        if (zhy_kw) {
            zhy_where = ' WHERE q.title LIKE ? OR q.content LIKE ?';
            zhy_params = ['%' + zhy_kw + '%', '%' + zhy_kw + '%'];
        }
        var [[zhy_total]] = await zhy_pool.query('SELECT COUNT(*) AS zhy_n FROM zhy_question q' + zhy_where, zhy_params);
        var [zhy_rows] = await zhy_pool.query(
            'SELECT q.id, q.title, q.content, q.views, q.votes, q.created_at, q.topic_id, q.author_id,' +
            ' t.name AS topic_name, u.nickname AS author_name,' +
            ' (SELECT COUNT(*) FROM zhy_answer a WHERE a.question_id = q.id) AS answer_count' +
            ' FROM zhy_question q LEFT JOIN zhy_topic t ON t.id = q.topic_id LEFT JOIN zhy_user u ON u.id = q.author_id' +
            zhy_where + ' ORDER BY q.id ASC LIMIT ?, ?',
            zhy_params.concat([zhy_p.zhy_offset, zhy_p.zhy_size])
        );
        zhy_ok(zhy_res, 'ok', { zhy_list: zhy_rows, zhy_total: zhy_total.zhy_n, zhy_page: zhy_p.zhy_page, zhy_size: zhy_p.zhy_size });
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '查询失败：' + zhy_err.message); }
};

// POST /api/zhy/admin/question —— 新增问题
exports.zhy_questionCreate = async function (zhy_req, zhy_res) {
    try {
        var zhy_b = zhy_req.body || {};
        var zhy_title = (zhy_b.zhy_title || '').trim();
        var zhy_content = (zhy_b.zhy_content || '').trim();
        var zhy_topic_id = parseInt(zhy_b.zhy_topic_id, 10) || 0;
        if (zhy_title.length < 5 || zhy_title.length > 100) { return zhy_fail(zhy_res, 1, '标题长度须为 5~100 字'); }
        if (zhy_content.length > 2000) { return zhy_fail(zhy_res, 1, '描述不能超过 2000 字'); }
        var [zhy_t] = await zhy_pool.query('SELECT id FROM zhy_topic WHERE id = ?', [zhy_topic_id]);
        if (zhy_t.length === 0) { return zhy_fail(zhy_res, 1, '话题不存在'); }
        var zhy_authorId = parseInt(zhy_b.zhy_author_id, 10) || zhy_req.zhy_user.id;
        var [zhy_r] = await zhy_pool.query(
            'INSERT INTO zhy_question (title, content, topic_id, author_id) VALUES (?, ?, ?, ?)',
            [zhy_title, zhy_content, zhy_topic_id, zhy_authorId]
        );
        zhy_ok(zhy_res, '问题创建成功', { zhy_id: zhy_r.insertId });
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '创建失败：' + zhy_err.message); }
};

// PUT /api/zhy/admin/question/:id —— 修改问题
exports.zhy_questionUpdate = async function (zhy_req, zhy_res) {
    try {
        var zhy_id = parseInt(zhy_req.params.id, 10);
        var zhy_b = zhy_req.body || {};
        var zhy_sets = [], zhy_params = [];
        if (zhy_b.zhy_title !== undefined) {
            var zhy_title = String(zhy_b.zhy_title).trim();
            if (zhy_title.length < 5 || zhy_title.length > 100) { return zhy_fail(zhy_res, 1, '标题长度须为 5~100 字'); }
            zhy_sets.push('title = ?'); zhy_params.push(zhy_title);
        }
        if (zhy_b.zhy_content !== undefined) {
            if (String(zhy_b.zhy_content).length > 2000) { return zhy_fail(zhy_res, 1, '描述不能超过 2000 字'); }
            zhy_sets.push('content = ?'); zhy_params.push(String(zhy_b.zhy_content).trim());
        }
        if (zhy_b.zhy_topic_id !== undefined) {
            var zhy_topicId = parseInt(zhy_b.zhy_topic_id, 10) || 0;
            var [zhy_t] = await zhy_pool.query('SELECT id FROM zhy_topic WHERE id = ?', [zhy_topicId]);
            if (zhy_t.length === 0) { return zhy_fail(zhy_res, 1, '话题不存在'); }
            zhy_sets.push('topic_id = ?'); zhy_params.push(zhy_topicId);
        }
        if (zhy_sets.length === 0) { return zhy_fail(zhy_res, 1, '没有需要修改的内容'); }
        zhy_params.push(zhy_id);
        var [zhy_r] = await zhy_pool.query('UPDATE zhy_question SET ' + zhy_sets.join(', ') + ' WHERE id = ?', zhy_params);
        if (zhy_r.affectedRows === 0) { return zhy_fail(zhy_res, 1, '问题不存在'); }
        zhy_ok(zhy_res, '问题修改成功', null);
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '修改失败：' + zhy_err.message); }
};

// DELETE /api/zhy/admin/question/:id —— 删除问题（级联删除其回答与评论）
exports.zhy_questionDelete = async function (zhy_req, zhy_res) {
    try {
        var zhy_id = parseInt(zhy_req.params.id, 10);
        await zhy_pool.query('DELETE FROM zhy_comment WHERE answer_id IN (SELECT id FROM zhy_answer WHERE question_id = ?)', [zhy_id]);
        await zhy_pool.query('DELETE FROM zhy_answer WHERE question_id = ?', [zhy_id]);
        var [zhy_r] = await zhy_pool.query('DELETE FROM zhy_question WHERE id = ?', [zhy_id]);
        if (zhy_r.affectedRows === 0) { return zhy_fail(zhy_res, 1, '问题不存在'); }
        zhy_ok(zhy_res, '问题及其回答已删除', null);
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '删除失败：' + zhy_err.message); }
};

// ==================== 回答管理 ====================
// GET /api/zhy/admin/answer/list?keyword=&zhy_page=&zhy_size=
exports.zhy_answerList = async function (zhy_req, zhy_res) {
    try {
        var zhy_p = zhy_pageInfo(zhy_req.query);
        var zhy_kw = (zhy_req.query.keyword || zhy_req.query.zhy_keyword || '').trim();
        var zhy_where = '', zhy_params = [];
        if (zhy_kw) {
            zhy_where = ' WHERE a.content LIKE ? OR q.title LIKE ?';
            zhy_params = ['%' + zhy_kw + '%', '%' + zhy_kw + '%'];
        }
        var [[zhy_total]] = await zhy_pool.query(
            'SELECT COUNT(*) AS zhy_n FROM zhy_answer a LEFT JOIN zhy_question q ON q.id = a.question_id' + zhy_where, zhy_params
        );
        var [zhy_rows] = await zhy_pool.query(
            'SELECT a.id, a.question_id, a.content, a.votes, a.created_at, a.author_id,' +
            ' q.title AS question_title, u.nickname AS author_name' +
            ' FROM zhy_answer a LEFT JOIN zhy_question q ON q.id = a.question_id LEFT JOIN zhy_user u ON u.id = a.author_id' +
            zhy_where + ' ORDER BY a.id ASC LIMIT ?, ?',
            zhy_params.concat([zhy_p.zhy_offset, zhy_p.zhy_size])
        );
        zhy_ok(zhy_res, 'ok', { zhy_list: zhy_rows, zhy_total: zhy_total.zhy_n, zhy_page: zhy_p.zhy_page, zhy_size: zhy_p.zhy_size });
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '查询失败：' + zhy_err.message); }
};

// POST /api/zhy/admin/answer —— 新增回答
exports.zhy_answerCreate = async function (zhy_req, zhy_res) {
    try {
        var zhy_b = zhy_req.body || {};
        var zhy_content = (zhy_b.zhy_content || '').trim();
        var zhy_questionId = parseInt(zhy_b.zhy_question_id, 10) || 0;
        if (zhy_content.length < 2 || zhy_content.length > 5000) { return zhy_fail(zhy_res, 1, '回答内容须为 2~5000 字'); }
        var [zhy_q] = await zhy_pool.query('SELECT id FROM zhy_question WHERE id = ?', [zhy_questionId]);
        if (zhy_q.length === 0) { return zhy_fail(zhy_res, 1, '问题不存在'); }
        var zhy_authorId = parseInt(zhy_b.zhy_author_id, 10) || zhy_req.zhy_user.id;
        var [zhy_r] = await zhy_pool.query(
            'INSERT INTO zhy_answer (question_id, content, author_id) VALUES (?, ?, ?)',
            [zhy_questionId, zhy_content, zhy_authorId]
        );
        zhy_ok(zhy_res, '回答创建成功', { zhy_id: zhy_r.insertId });
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '创建失败：' + zhy_err.message); }
};

// PUT /api/zhy/admin/answer/:id —— 修改回答
exports.zhy_answerUpdate = async function (zhy_req, zhy_res) {
    try {
        var zhy_id = parseInt(zhy_req.params.id, 10);
        var zhy_b = zhy_req.body || {};
        var zhy_sets = [], zhy_params = [];
        if (zhy_b.zhy_content !== undefined) {
            var zhy_content = String(zhy_b.zhy_content).trim();
            if (zhy_content.length < 2 || zhy_content.length > 5000) { return zhy_fail(zhy_res, 1, '回答内容须为 2~5000 字'); }
            zhy_sets.push('content = ?'); zhy_params.push(zhy_content);
        }
        if (zhy_b.zhy_question_id !== undefined) {
            var zhy_questionId = parseInt(zhy_b.zhy_question_id, 10) || 0;
            var [zhy_q] = await zhy_pool.query('SELECT id FROM zhy_question WHERE id = ?', [zhy_questionId]);
            if (zhy_q.length === 0) { return zhy_fail(zhy_res, 1, '问题不存在'); }
            zhy_sets.push('question_id = ?'); zhy_params.push(zhy_questionId);
        }
        if (zhy_sets.length === 0) { return zhy_fail(zhy_res, 1, '没有需要修改的内容'); }
        zhy_params.push(zhy_id);
        var [zhy_r] = await zhy_pool.query('UPDATE zhy_answer SET ' + zhy_sets.join(', ') + ' WHERE id = ?', zhy_params);
        if (zhy_r.affectedRows === 0) { return zhy_fail(zhy_res, 1, '回答不存在'); }
        zhy_ok(zhy_res, '回答修改成功', null);
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '修改失败：' + zhy_err.message); }
};

// DELETE /api/zhy/admin/answer/:id —— 删除回答（级联删除评论）
exports.zhy_answerDelete = async function (zhy_req, zhy_res) {
    try {
        var zhy_id = parseInt(zhy_req.params.id, 10);
        await zhy_pool.query('DELETE FROM zhy_comment WHERE answer_id = ?', [zhy_id]);
        var [zhy_r] = await zhy_pool.query('DELETE FROM zhy_answer WHERE id = ?', [zhy_id]);
        if (zhy_r.affectedRows === 0) { return zhy_fail(zhy_res, 1, '回答不存在'); }
        zhy_ok(zhy_res, '回答及其评论已删除', null);
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '删除失败：' + zhy_err.message); }
};
