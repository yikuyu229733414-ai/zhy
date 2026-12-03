// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 14:36:21  模型：MiMo-V2.6-Pro  功能：注册页交互（表单校验/两次密码一致/图形验证码，密码后端 sha256 加盐加密）
(function () {
    'use strict';
    var zhy_API = '/api/zhy/user';
    var zhy_captchaId = '';

    function zhy_showMsg(zhy_t, zhy_type) {
        var zhy_m = document.getElementById('zhy_msg');
        zhy_m.textContent = zhy_t;
        zhy_m.className = 'zhy_form-msg ' + (zhy_type === 'ok' ? 'zhy_ok' : 'zhy_err');
    }
    function zhy_loadCaptcha() {
        fetch(zhy_API + '/captcha').then(function (r) { return r.json(); }).then(function (j) {
            if (j.code === 0) {
                zhy_captchaId = j.data.zhy_captchaId;
                document.getElementById('zhy_captchaImg').src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(j.data.zhy_captchaSvg);
            }
        }).catch(function () { zhy_showMsg('验证码加载失败：请先启动后端', 'err'); });
    }
    document.getElementById('zhy_captchaImg').addEventListener('click', zhy_loadCaptcha);

    function zhy_validate() {
        var zhy_u = document.getElementById('zhy_username'), zhy_n = document.getElementById('zhy_nickname'),
            zhy_p = document.getElementById('zhy_password'), zhy_p2 = document.getElementById('zhy_password2'),
            zhy_c = document.getElementById('zhy_captcha');
        [zhy_u, zhy_p, zhy_p2, zhy_c].forEach(function (x) { x.classList.remove('zhy_err'); });
        if (!zhy_u.value.trim()) { zhy_u.classList.add('zhy_err'); return '请填写用户名'; }
        if (!/^[A-Za-z0-9_一-龥]{3,20}$/.test(zhy_u.value.trim())) { zhy_u.classList.add('zhy_err'); return '用户名须为 3~20 位字母、数字、中文或下划线'; }
        if (!zhy_p.value) { zhy_p.classList.add('zhy_err'); return '请填写密码'; }
        if (zhy_p.value.length < 6 || zhy_p.value.length > 20) { zhy_p.classList.add('zhy_err'); return '密码长度须为 6~20 位'; }
        if (zhy_p.value !== zhy_p2.value) { zhy_p2.classList.add('zhy_err'); return '两次输入的密码不一致'; }
        if (!zhy_c.value.trim()) { zhy_c.classList.add('zhy_err'); return '请填写图形验证码'; }
        return '';
    }

    document.getElementById('zhy_submitBtn').addEventListener('click', function () {
        var zhy_err = zhy_validate();
        if (zhy_err) { zhy_showMsg(zhy_err, 'err'); return; }
        var zhy_body = {
            zhy_username: document.getElementById('zhy_username').value.trim(),
            zhy_nickname: document.getElementById('zhy_nickname').value.trim(),
            zhy_password: document.getElementById('zhy_password').value,
            zhy_captchaId: zhy_captchaId,
            zhy_captchaCode: document.getElementById('zhy_captcha').value.trim()
        };
        console.log('===== 注册请求 =====', zhy_body);
        var zhy_btn = this;
        zhy_btn.disabled = true; zhy_btn.textContent = '注册中……';
        fetch(zhy_API + '/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(zhy_body) })
            .then(function (r) { return r.json(); })
            .then(function (j) {
                console.log('===== 注册响应 =====', j);
                if (j.code === 0) {
                    zhy_showMsg('注册成功，正在跳转登录……', 'ok');
                    setTimeout(function () { location.href = './login.html'; }, 800);
                } else {
                    zhy_showMsg(j.msg, 'err'); zhy_loadCaptcha();
                    document.getElementById('zhy_captcha').value = '';
                }
            })
            .catch(function () { zhy_showMsg('请求失败：请确认后端已启动', 'err'); })
            .finally(function () { zhy_btn.disabled = false; zhy_btn.textContent = '注 册'; });
    });

    zhy_loadCaptcha();
})();
