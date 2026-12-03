// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 14:36:21  模型：MiMo-V2.6-Pro  功能：互动控制器（评论列表/发表回答/发表评论/点赞/收藏），供详情页交互
const zhy_pool = require('../config/zhy_db');

function zhy_ok(zhy_res, zhy_msg, zhy_data) { zhy_res.json({ code: 0, msg: zhy_msg, data: zhy_data }); }
function zhy_fail(zhy_res, zhy_code, zhy_msg) { zhy_res.json({ code: zhy_code, msg: zhy_msg, data: null }); }

// GET /api/zhy/comment/list?answer_id=  —— 某回答的评论
exports.zhy_commentList = async function (zhy_req, zhy_res) {
    try {
        var zhy_aid = parseInt(zhy_req.query.answer_id) || 0;
        if (zhy_aid <= 0) { return zhy_fail(zhy_res, 1, '参数错误'); }
        var [zhy_rows] = await zhy_pool.query(
            'SELECT c.id, c.answer_id, c.content, c.created_at, u.nickname AS author_name, u.avatar AS author_avatar' +
            ' FROM zhy_comment c LEFT JOIN zhy_user u ON u.id = c.author_id' +
            ' WHERE c.answer_id = ? ORDER BY c.created_at ASC',
            [zhy_aid]
        );
        zhy_ok(zhy_res, 'ok', { zhy_list: zhy_rows });
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '查询失败'); }
};

// POST /api/zhy/answer —— 发表回答（需登录）
exports.zhy_postAnswer = async function (zhy_req, zhy_res) {
    try {
        var zhy_b = zhy_req.body || {};
        var zhy_qid = parseInt(zhy_b.zhy_question_id) || 0;
        var zhy_content = (zhy_b.zhy_content || '').trim();
        if (zhy_qid <= 0 || !zhy_content) { return zhy_fail(zhy_res, 1, '问题 ID 与回答内容不能为空'); }
        await zhy_pool.query('INSERT INTO zhy_answer (question_id, content, author_id) VALUES (?, ?, ?)', [zhy_qid, zhy_content, zhy_req.zhy_user.id]);
        zhy_ok(zhy_res, '回答成功', null);
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '回答失败'); }
};

// POST /api/zhy/comment —— 发表评论（需登录）
exports.zhy_postComment = async function (zhy_req, zhy_res) {
    try {
        var zhy_b = zhy_req.body || {};
        var zhy_aid = parseInt(zhy_b.zhy_answer_id) || 0;
        var zhy_content = (zhy_b.zhy_content || '').trim();
        if (zhy_aid <= 0 || !zhy_content) { return zhy_fail(zhy_res, 1, '回答 ID 与评论内容不能为空'); }
        await zhy_pool.query('INSERT INTO zhy_comment (answer_id, content, author_id) VALUES (?, ?, ?)', [zhy_aid, zhy_content, zhy_req.zhy_user.id]);
        zhy_ok(zhy_res, '评论成功', null);
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '评论失败'); }
};

// POST /api/zhy/vote —— 点赞（需登录，防重复）
exports.zhy_postVote = async function (zhy_req, zhy_res) {
    try {
        var zhy_b = zhy_req.body || {};
        var zhy_type = zhy_b.zhy_target_type === 'answer' ? 'answer' : 'question';
        var zhy_id = parseInt(zhy_b.zhy_target_id) || 0;
        var zhy_uid = zhy_req.zhy_user.id;
        var zhy_table = zhy_type === 'answer' ? 'zhy_answer' : 'zhy_question';
        var [zhy_exist] = await zhy_pool.query('SELECT id FROM zhy_vote WHERE user_id = ? AND target_type = ? AND target_id = ?', [zhy_uid, zhy_type, zhy_id]);
        if (zhy_exist.length > 0) {
            // 已赞 → 取消
            await zhy_pool.query('DELETE FROM zhy_vote WHERE id = ?', [zhy_exist[0].id]);
            await zhy_pool.query('UPDATE ' + zhy_table + ' SET votes = GREATEST(votes - 1, 0) WHERE id = ?', [zhy_id]);
            return zhy_ok(zhy_res, '已取消点赞', { zhy_voted: 0 });
        }
        await zhy_pool.query('INSERT INTO zhy_vote (user_id, target_type, target_id) VALUES (?, ?, ?)', [zhy_uid, zhy_type, zhy_id]);
        await zhy_pool.query('UPDATE ' + zhy_table + ' SET votes = votes + 1 WHERE id = ?', [zhy_id]);
        zhy_ok(zhy_res, '点赞成功', { zhy_voted: 1 });
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '操作失败'); }
};

// POST /api/zhy/favorite —— 收藏（需登录，防重复）
exports.zhy_postFavorite = async function (zhy_req, zhy_res) {
    try {
        var zhy_b = zhy_req.body || {};
        var zhy_type = zhy_b.zhy_target_type === 'answer' ? 'answer' : 'question';
        var zhy_id = parseInt(zhy_b.zhy_target_id) || 0;
        var zhy_uid = zhy_req.zhy_user.id;
        var [zhy_exist] = await zhy_pool.query('SELECT id FROM zhy_favorite WHERE user_id = ? AND target_type = ? AND target_id = ?', [zhy_uid, zhy_type, zhy_id]);
        if (zhy_exist.length > 0) {
            await zhy_pool.query('DELETE FROM zhy_favorite WHERE id = ?', [zhy_exist[0].id]);
            return zhy_ok(zhy_res, '已取消收藏', { zhy_favorited: 0 });
        }
        await zhy_pool.query('INSERT INTO zhy_favorite (user_id, target_type, target_id) VALUES (?, ?, ?)', [zhy_uid, zhy_type, zhy_id]);
        zhy_ok(zhy_res, '收藏成功', { zhy_favorited: 1 });
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '操作失败'); }
};
