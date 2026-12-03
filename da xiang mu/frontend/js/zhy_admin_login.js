// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 17:32:00  模型：MiMo-V2.6-Pro  功能：后台登录页交互（图形验证码 + 表单校验 + 仅 admin 角色放行）
(function () {
    'use strict';
    var zhy_API = '/api/zhy/user';
    var zhy_captchaId = '';

    function zhy_showMsg(zhy_t, zhy_type) {
        var zhy_m = document.getElementById('zhy_msg');
        zhy_m.textContent = zhy_t;
        zhy_m.className = 'zhy_form-msg ' + (zhy_type === 'ok' ? 'zhy_succ' : 'zhy_err');
    }

    // 图形验证码（SVG data URI，点击刷新）
    function zhy_loadCaptcha() {
        fetch(zhy_API + '/captcha').then(function (r) { return r.json(); }).then(function (j) {
            if (j.code === 0) {
                zhy_captchaId = j.data.zhy_captchaId;
                document.getElementById('zhy_captchaImg').src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(j.data.zhy_captchaSvg);
            }
        }).catch(function () { zhy_showMsg('验证码加载失败：请先启动后端', 'err'); });
    }
    document.getElementById('zhy_captchaImg').addEventListener('click', zhy_loadCaptcha);

    // 表单校验
    function zhy_validate() {
        var zhy_u = document.getElementById('zhy_username'), zhy_p = document.getElementById('zhy_password'), zhy_c = document.getElementById('zhy_captcha');
        [zhy_u, zhy_p, zhy_c].forEach(function (x) { x.classList.remove('zhy_err'); });
        if (!zhy_u.value.trim()) { zhy_u.classList.add('zhy_err'); return '请填写管理员账号'; }
        if (!zhy_p.value) { zhy_p.classList.add('zhy_err'); return '请填写密码'; }
        if (!zhy_c.value.trim()) { zhy_c.classList.add('zhy_err'); return '请填写图形验证码'; }
        return '';
    }

    document.getElementById('zhy_submitBtn').addEventListener('click', function () {
        var zhy_err = zhy_validate();
        if (zhy_err) { zhy_showMsg(zhy_err, 'err'); return; }
        var zhy_btn = this;
        zhy_btn.disabled = true; zhy_btn.textContent = '登录中……';
        fetch(zhy_API + '/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                zhy_username: document.getElementById('zhy_username').value.trim(),
                zhy_password: document.getElementById('zhy_password').value,
                zhy_captchaId: zhy_captchaId,
                zhy_captchaCode: document.getElementById('zhy_captcha').value.trim()
            })
        })
            .then(function (r) { return r.json(); })
            .then(function (j) {
                if (j.code !== 0) {
                    zhy_showMsg(j.msg || '登录失败', 'err');
                    zhy_btn.disabled = false; zhy_btn.textContent = '进 入 后 台';
                    zhy_loadCaptcha();
                    document.getElementById('zhy_captcha').value = '';
                    return;
                }
                // 仅 admin 角色放行进入后台
                if (j.data.zhy_role !== 'admin') {
                    zhy_showMsg('该账号不是管理员，无法进入后台', 'err');
                    zhy_btn.disabled = false; zhy_btn.textContent = '进 入 后 台';
                    zhy_loadCaptcha();
                    document.getElementById('zhy_captcha').value = '';
                    return;
                }
                localStorage.setItem('zhy_token', j.data.zhy_token);
                localStorage.setItem('zhy_nickname', j.data.zhy_nickname);
                localStorage.setItem('zhy_role', j.data.zhy_role);
                zhy_showMsg('登录成功，正在进入后台……', 'ok');
                location.href = './index.html';
            })
            .catch(function () {
                zhy_showMsg('登录失败：请先启动后端', 'err');
                zhy_btn.disabled = false; zhy_btn.textContent = '进 入 后 台';
            });
    });

    // 回车提交
    ['zhy_username', 'zhy_password', 'zhy_captcha'].forEach(function (zhy_id) {
        document.getElementById(zhy_id).addEventListener('keydown', function (zhy_e) {
            if (zhy_e.key === 'Enter') { document.getElementById('zhy_submitBtn').click(); }
        });
    });

    zhy_loadCaptcha();
})();
