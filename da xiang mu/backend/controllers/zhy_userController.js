// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 14:36:21  模型：MiMo-V2.6-Pro  功能：用户控制器（图形验证码/注册/登录/当前用户/退出/我的内容），密码 sha256 加盐、token 鉴权
const zhy_crypto = require('crypto');
const zhy_pool = require('../config/zhy_db');
const { zhy_hashPassword } = require('../config/zhy_init');

function zhy_ok(zhy_res, zhy_msg, zhy_data) { zhy_res.json({ code: 0, msg: zhy_msg, data: zhy_data }); }
function zhy_fail(zhy_res, zhy_code, zhy_msg) { zhy_res.json({ code: zhy_code, msg: zhy_msg, data: null }); }

// ===== 图形验证码（内存 Map：captchaId -> {code, expire}）=====
const zhy_captchaMap = new Map();
function zhy_randomCode() {
    var zhy_chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var zhy_code = '';
    for (var zhy_i = 0; zhy_i < 4; zhy_i++) { zhy_code += zhy_chars.charAt(Math.floor(Math.random() * zhy_chars.length)); }
    return zhy_code;
}
function zhy_captchaSvg(zhy_code) {
    var zhy_colors = ['#e03131', '#1971c2', '#2f9e44', '#e8590c', '#9c36b5'];
    var zhy_charsHtml = '';
    for (var zhy_i = 0; zhy_i < zhy_code.length; zhy_i++) {
        var zhy_x = 14 + zhy_i * 30, zhy_y = 32 + Math.floor(Math.random() * 10 - 5);
        var zhy_rot = Math.floor(Math.random() * 30 - 15);
        var zhy_c = zhy_colors[Math.floor(Math.random() * zhy_colors.length)];
        zhy_charsHtml += '<text x="' + zhy_x + '" y="' + zhy_y + '" fill="' + zhy_c + '" font-size="28" font-family="Arial" font-weight="bold" transform="rotate(' + zhy_rot + ' ' + zhy_x + ' ' + zhy_y + ')">' + zhy_code.charAt(zhy_i) + '</text>';
    }
    var zhy_lines = '';
    for (var zhy_j = 0; zhy_j < 4; zhy_j++) {
        zhy_lines += '<line x1="' + Math.floor(Math.random() * 130) + '" y1="' + Math.floor(Math.random() * 48) + '" x2="' + Math.floor(Math.random() * 130) + '" y2="' + Math.floor(Math.random() * 48) + '" stroke="#c3cfdd" stroke-width="1"/>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="130" height="48"><rect width="130" height="48" fill="#f1f5f9"/>' + zhy_lines + zhy_charsHtml + '</svg>';
}
function zhy_checkCaptcha(zhy_id, zhy_code) {
    if (!zhy_id || !zhy_code) { return '请填写图形验证码'; }
    var zhy_item = zhy_captchaMap.get(zhy_id);
    zhy_captchaMap.delete(zhy_id);
    if (!zhy_item || Date.now() > zhy_item.expire) { return '验证码已过期，请刷新验证码'; }
    if (String(zhy_item.code).toUpperCase() !== String(zhy_code).trim().toUpperCase()) { return '图形验证码错误'; }
    return '';
}

// GET /api/zhy/user/captcha
exports.zhy_captcha = function (zhy_req, zhy_res) {
    var zhy_code = zhy_randomCode();
    var zhy_id = zhy_crypto.randomBytes(16).toString('hex');
    zhy_captchaMap.set(zhy_id, { code: zhy_code, expire: Date.now() + 5 * 60 * 1000 });
    zhy_ok(zhy_res, 'ok', { zhy_captchaId: zhy_id, zhy_captchaSvg: zhy_captchaSvg(zhy_code) });
};

// POST /api/zhy/user/register
exports.zhy_register = async function (zhy_req, zhy_res) {
    try {
        var zhy_b = zhy_req.body || {};
        var zhy_username = (zhy_b.zhy_username || '').trim();
        var zhy_nickname = (zhy_b.zhy_nickname || '').trim() || zhy_username;
        var zhy_password = zhy_b.zhy_password || '';
        if (!/^[A-Za-z0-9_一-龥]{3,20}$/.test(zhy_username)) { return zhy_fail(zhy_res, 1, '用户名须为 3~20 位字母、数字、中文或下划线'); }
        if (zhy_password.length < 6 || zhy_password.length > 20) { return zhy_fail(zhy_res, 1, '密码长度须为 6~20 位'); }
        var zhy_cerr = zhy_checkCaptcha(zhy_b.zhy_captchaId, zhy_b.zhy_captchaCode);
        if (zhy_cerr) { return zhy_fail(zhy_res, 1, zhy_cerr); }
        var [zhy_exist] = await zhy_pool.query('SELECT id FROM zhy_user WHERE username = ?', [zhy_username]);
        if (zhy_exist.length > 0) { return zhy_fail(zhy_res, 1, '用户名已存在'); }
        await zhy_pool.query(
            'INSERT INTO zhy_user (username, password, nickname, avatar, bio, gender, role) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [zhy_username, zhy_hashPassword(zhy_password), zhy_nickname, 'avatar_01.jpg', '', '', 'user']
        );
        zhy_ok(zhy_res, '注册成功', { zhy_username: zhy_username, zhy_nickname: zhy_nickname });
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '注册失败：' + zhy_err.message); }
};

// POST /api/zhy/user/login
exports.zhy_login = async function (zhy_req, zhy_res) {
    try {
        var zhy_b = zhy_req.body || {};
        var zhy_cerr = zhy_checkCaptcha(zhy_b.zhy_captchaId, zhy_b.zhy_captchaCode);
        if (zhy_cerr) { return zhy_fail(zhy_res, 1, zhy_cerr); }
        var [zhy_rows] = await zhy_pool.query('SELECT * FROM zhy_user WHERE username = ?', [(zhy_b.zhy_username || '').trim()]);
        if (zhy_rows.length === 0 || zhy_rows[0].password !== zhy_hashPassword(zhy_b.zhy_password || '')) {
            return zhy_fail(zhy_res, 1, '用户名或密码错误');
        }
        var zhy_token = zhy_crypto.randomBytes(24).toString('hex');
        await zhy_pool.query('UPDATE zhy_user SET token = ? WHERE id = ?', [zhy_token, zhy_rows[0].id]);
        zhy_ok(zhy_res, '登录成功', {
            zhy_token: zhy_token, zhy_username: zhy_rows[0].username,
            zhy_nickname: zhy_rows[0].nickname, zhy_role: zhy_rows[0].role
        });
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '登录失败：' + zhy_err.message); }
};

// 鉴权中间件：校验 Bearer token，挂载 req.zhy_user
exports.zhy_auth = async function (zhy_req, zhy_res, zhy_next) {
    try {
        var zhy_token = (zhy_req.headers['authorization'] || '').replace('Bearer ', '').trim();
        if (!zhy_token) { return zhy_fail(zhy_res, 401, '未登录：请先登录'); }
        var [zhy_rows] = await zhy_pool.query('SELECT id, username, nickname, avatar, bio, gender, role FROM zhy_user WHERE token = ?', [zhy_token]);
        if (zhy_rows.length === 0) { return zhy_fail(zhy_res, 401, '登录已失效：请重新登录'); }
        zhy_req.zhy_user = zhy_rows[0];
        zhy_next();
    } catch (zhy_err) { zhy_fail(zhy_res, 401, '鉴权失败'); }
};

// GET /api/zhy/user/me
exports.zhy_me = function (zhy_req, zhy_res) {
    var zhy_u = zhy_req.zhy_user;
    zhy_ok(zhy_res, 'ok', {
        zhy_id: zhy_u.id, zhy_username: zhy_u.username, zhy_nickname: zhy_u.nickname,
        zhy_avatar: zhy_u.avatar, zhy_bio: zhy_u.bio, zhy_gender: zhy_u.gender, zhy_role: zhy_u.role
    });
};

// POST /api/zhy/user/logout
exports.zhy_logout = async function (zhy_req, zhy_res) {
    try {
        var zhy_token = (zhy_req.headers['authorization'] || '').replace('Bearer ', '').trim();
        if (zhy_token) { await zhy_pool.query('UPDATE zhy_user SET token = "" WHERE token = ?', [zhy_token]); }
        zhy_ok(zhy_res, '已退出登录', null);
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '退出失败'); }
};

// GET /api/zhy/user/my/questions —— 我的提问
exports.zhy_myQuestions = async function (zhy_req, zhy_res) {
    try {
        var [zhy_rows] = await zhy_pool.query(
            'SELECT id, title, views, votes, created_at FROM zhy_question WHERE author_id = ? ORDER BY created_at DESC',
            [zhy_req.zhy_user.id]
        );
        zhy_ok(zhy_res, 'ok', { zhy_list: zhy_rows });
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '查询失败'); }
};

// GET /api/zhy/user/my/answers —— 我的回答
exports.zhy_myAnswers = async function (zhy_req, zhy_res) {
    try {
        var [zhy_rows] = await zhy_pool.query(
            'SELECT a.id, a.content, a.votes, a.created_at, q.id AS question_id, q.title AS question_title' +
            ' FROM zhy_answer a LEFT JOIN zhy_question q ON q.id = a.question_id WHERE a.author_id = ? ORDER BY a.created_at DESC',
            [zhy_req.zhy_user.id]
        );
        zhy_ok(zhy_res, 'ok', { zhy_list: zhy_rows });
    } catch (zhy_err) { zhy_fail(zhy_res, 1, '查询失败'); }
};
