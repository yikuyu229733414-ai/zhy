// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 14:36:21  模型：MiMo-V2.6-Pro  功能：问题数据控制器（列表/详情/搜索/话题/回答），统一返回 {code, msg, data}
const zhy_pool = require('../config/zhy_db');

// 统一响应
function zhy_ok(zhy_res, zhy_msg, zhy_data) {
    zhy_res.json({ code: 0, msg: zhy_msg, data: zhy_data });
}
function zhy_fail(zhy_res, zhy_code, zhy_msg) {
    zhy_res.json({ code: zhy_code, msg: zhy_msg, data: null });
}

// 列表（搜索 + 分页）：GET /api/zhy/question/list?topic_id=&keyword=&page=&size=
exports.zhy_list = async function (zhy_req, zhy_res) {
    try {
        const zhy_topicId = parseInt(zhy_req.query.topic_id) || 0;
        const zhy_keyword = (zhy_req.query.keyword || '').trim();
        const zhy_page = Math.max(1, parseInt(zhy_req.query.page) || 1);
        const zhy_size = Math.min(50, Math.max(1, parseInt(zhy_req.query.size) || 10));
        const zhy_offset = (zhy_page - 1) * zhy_size;

        let zhy_where = ' WHERE 1=1';
        const zhy_params = [];
        if (zhy_topicId > 0) { zhy_where += ' AND q.topic_id = ?'; zhy_params.push(zhy_topicId); }
        if (zhy_keyword) {
            zhy_where += ' AND (q.title LIKE ? OR q.content LIKE ?)';
            const zhy_like = '%' + zhy_keyword + '%';
            zhy_params.push(zhy_like, zhy_like);
        }

        const zhy_base =
            ' FROM zhy_question q' +
            ' LEFT JOIN zhy_topic t ON t.id = q.topic_id' +
            ' LEFT JOIN zhy_user u ON u.id = q.author_id' + zhy_where;

        const [zhy_totalRows] = await zhy_pool.query('SELECT COUNT(*) AS zhy_n' + zhy_base, zhy_params);
        const [zhy_rows] = await zhy_pool.query(
            'SELECT q.id, q.title, q.content, q.views, q.votes, q.created_at,' +
            ' q.topic_id, t.name AS topic_name,' +
            ' q.author_id, u.nickname AS author_name, u.avatar AS author_avatar,' +
            ' (SELECT COUNT(*) FROM zhy_answer a WHERE a.question_id = q.id) AS answer_count' +
            zhy_base + ' ORDER BY q.created_at DESC LIMIT ? OFFSET ?',
            zhy_params.concat([zhy_size, zhy_offset])
        );

        zhy_ok(zhy_res, '查询成功', {
            zhy_list: zhy_rows, zhy_total: zhy_totalRows[0].zhy_n, zhy_page: zhy_page, zhy_size: zhy_size
        });
    } catch (zhy_err) {
        zhy_fail(zhy_res, 1, '查询失败：' + zhy_err.message);
    }
};

// 发布问题：POST /api/zhy/question（需登录）body: { zhy_title, zhy_content, zhy_topic_id }
exports.zhy_postQuestion = async function (zhy_req, zhy_res) {
    try {
        const zhy_b = zhy_req.body || {};
        const zhy_title = (zhy_b.zhy_title || '').trim();
        const zhy_content = (zhy_b.zhy_content || '').trim();
        const zhy_topicId = parseInt(zhy_b.zhy_topic_id) || 0;
        if (zhy_title.length < 5 || zhy_title.length > 100) { return zhy_fail(zhy_res, 1, '标题须为 5~100 个字'); }
        if (zhy_content.length > 2000) { return zhy_fail(zhy_res, 1, '问题描述不能超过 2000 字'); }
        if (zhy_topicId <= 0) { return zhy_fail(zhy_res, 1, '请选择话题'); }
        const [zhy_topic] = await zhy_pool.query('SELECT id FROM zhy_topic WHERE id = ?', [zhy_topicId]);
        if (zhy_topic.length === 0) { return zhy_fail(zhy_res, 1, '话题不存在'); }
        const [zhy_ret] = await zhy_pool.query(
            'INSERT INTO zhy_question (title, content, topic_id, author_id) VALUES (?, ?, ?, ?)',
            [zhy_title, zhy_content, zhy_topicId, zhy_req.zhy_user.id]
        );
        zhy_ok(zhy_res, '提问成功', { zhy_id: zhy_ret.insertId });
    } catch (zhy_err) {
        zhy_fail(zhy_res, 1, '提问失败：' + zhy_err.message);
    }
};

// 详情：GET /api/zhy/question/detail/:id （供 detail.html?id= 用）
exports.zhy_detail = async function (zhy_req, zhy_res) {
    try {
        const zhy_id = parseInt(zhy_req.params.id) || 0;
        if (zhy_id <= 0) { return zhy_fail(zhy_res, 1, '参数错误'); }
        // 浏览量 +1
        await zhy_pool.query('UPDATE zhy_question SET views = views + 1 WHERE id = ?', [zhy_id]);
        const [zhy_rows] = await zhy_pool.query(
            'SELECT q.id, q.title, q.content, q.views, q.votes, q.created_at,' +
            ' q.topic_id, t.name AS topic_name,' +
            ' q.author_id, u.nickname AS author_name, u.avatar AS author_avatar, u.bio AS author_bio' +
            ' FROM zhy_question q' +
            ' LEFT JOIN zhy_topic t ON t.id = q.topic_id' +
            ' LEFT JOIN zhy_user u ON u.id = q.author_id' +
            ' WHERE q.id = ?',
            [zhy_id]
        );
        if (zhy_rows.length === 0) { return zhy_fail(zhy_res, 1, '问题不存在'); }
        zhy_ok(zhy_res, '查询成功', zhy_rows[0]);
    } catch (zhy_err) {
        zhy_fail(zhy_res, 1, '查询失败：' + zhy_err.message);
    }
};

// 搜索：GET /api/zhy/search?keyword=
exports.zhy_search = async function (zhy_req, zhy_res) {
    try {
        const zhy_keyword = (zhy_req.query.keyword || '').trim();
        if (!zhy_keyword) { return zhy_ok(zhy_res, '请输入关键词', { zhy_list: [], zhy_total: 0 }); }
        const zhy_like = '%' + zhy_keyword + '%';
        const [zhy_rows] = await zhy_pool.query(
            'SELECT q.id, q.title, q.content, q.views, q.votes, q.created_at, t.name AS topic_name, u.nickname AS author_name' +
            ' FROM zhy_question q' +
            ' LEFT JOIN zhy_topic t ON t.id = q.topic_id' +
            ' LEFT JOIN zhy_user u ON u.id = q.author_id' +
            ' WHERE q.title LIKE ? OR q.content LIKE ?' +
            ' ORDER BY q.votes DESC, q.views DESC LIMIT 30',
            [zhy_like, zhy_like]
        );
        zhy_ok(zhy_res, '搜索成功', { zhy_list: zhy_rows, zhy_total: zhy_rows.length });
    } catch (zhy_err) {
        zhy_fail(zhy_res, 1, '搜索失败：' + zhy_err.message);
    }
};

// 话题列表：GET /api/zhy/topic/list
exports.zhy_topicList = async function (zhy_req, zhy_res) {
    try {
        const [zhy_rows] = await zhy_pool.query('SELECT id, name, description, icon FROM zhy_topic ORDER BY id');
        zhy_ok(zhy_res, '查询成功', { zhy_list: zhy_rows });
    } catch (zhy_err) {
        zhy_fail(zhy_res, 1, '查询失败：' + zhy_err.message);
    }
};

// 回答列表：GET /api/zhy/answer/list?question_id=
exports.zhy_answerList = async function (zhy_req, zhy_res) {
    try {
        const zhy_qid = parseInt(zhy_req.query.question_id) || 0;
        if (zhy_qid <= 0) { return zhy_fail(zhy_res, 1, '参数错误'); }
        const [zhy_rows] = await zhy_pool.query(
            'SELECT a.id, a.question_id, a.content, a.votes, a.created_at, a.author_id, u.nickname AS author_name, u.avatar AS author_avatar, u.bio AS author_bio' +
            ' FROM zhy_answer a LEFT JOIN zhy_user u ON u.id = a.author_id' +
            ' WHERE a.question_id = ? ORDER BY a.votes DESC, a.created_at DESC',
            [zhy_qid]
        );
        zhy_ok(zhy_res, '查询成功', { zhy_list: zhy_rows });
    } catch (zhy_err) {
        zhy_fail(zhy_res, 1, '查询失败：' + zhy_err.message);
    }
};
