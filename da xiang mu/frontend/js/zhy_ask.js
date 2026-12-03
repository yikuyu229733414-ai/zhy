// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 16:47:57  模型：MiMo-V2.6-Pro  功能：提问页交互（登录拦截/话题加载/表单校验/字数统计/发布问题跳详情）
(function () {
    'use strict';
    var zhy_API = '/api/zhy';
    var zhy_token = localStorage.getItem('zhy_token') || '';

    // 登录拦截（未登录跳登录页）
    if (!zhy_token) { alert('请先登录后再提问'); location.href = './login.html'; return; }

    function zhy_authHeaders() { return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + zhy_token }; }
    function zhy_showMsg(zhy_t, zhy_type) {
        var zhy_m = document.getElementById('zhy_msg');
        zhy_m.textContent = zhy_t;
        zhy_m.className = 'zhy_form-msg ' + (zhy_type === 'ok' ? 'zhy_ok' : 'zhy_err');
    }

    // ===== 加载话题下拉 =====
    fetch(zhy_API + '/topic/list')
        .then(function (zhy_r) { return zhy_r.json(); })
        .then(function (zhy_j) {
            var zhy_list = (zhy_j.data && zhy_j.data.zhy_list) || [];
            var zhy_sel = document.getElementById('zhy_topic');
            zhy_list.forEach(function (zhy_t) {
                var zhy_opt = document.createElement('option');
                zhy_opt.value = zhy_t.id;
                zhy_opt.textContent = zhy_t.name;
                zhy_sel.appendChild(zhy_opt);
            });
        })
        .catch(function () { zhy_showMsg('话题加载失败：请先启动后端', 'err'); });

    // ===== 字数统计（JS效果：输入联动） =====
    function zhy_bindCount(zhy_inputId, zhy_countId) {
        var zhy_input = document.getElementById(zhy_inputId);
        zhy_input.addEventListener('input', function () {
            document.getElementById(zhy_countId).textContent = zhy_input.value.length;
        });
    }
    zhy_bindCount('zhy_title', 'zhy_titleCount');
    zhy_bindCount('zhy_content', 'zhy_contentCount');

    // ===== 表单校验（JS效果：表单校验） =====
    function zhy_validate() {
        var zhy_title = document.getElementById('zhy_title');
        var zhy_topic = document.getElementById('zhy_topic');
        var zhy_content = document.getElementById('zhy_content');
        [zhy_title, zhy_topic, zhy_content].forEach(function (x) { x.classList.remove('zhy_err'); });
        if (!zhy_title.value.trim()) { zhy_title.classList.add('zhy_err'); return '请填写问题标题'; }
        if (zhy_title.value.trim().length < 5) { zhy_title.classList.add('zhy_err'); return '标题至少 5 个字'; }
        if (zhy_title.value.trim().length > 100) { zhy_title.classList.add('zhy_err'); return '标题不能超过 100 个字'; }
        if (!zhy_topic.value) { zhy_topic.classList.add('zhy_err'); return '请选择话题'; }
        if (zhy_content.value.trim().length > 2000) { zhy_content.classList.add('zhy_err'); return '问题描述不能超过 2000 字'; }
        return '';
    }

    // ===== 发布问题 =====
    document.getElementById('zhy_submitBtn').addEventListener('click', function () {
        var zhy_err = zhy_validate();
        if (zhy_err) { zhy_showMsg(zhy_err, 'err'); return; }
        var zhy_body = {
            zhy_title: document.getElementById('zhy_title').value.trim(),
            zhy_content: document.getElementById('zhy_content').value.trim(),
            zhy_topic_id: parseInt(document.getElementById('zhy_topic').value)
        };
        console.log('===== 提问请求 =====', zhy_body);
        var zhy_btn = this;
        zhy_btn.disabled = true; zhy_btn.textContent = '发布中……';
        fetch(zhy_API + '/question', { method: 'POST', headers: zhy_authHeaders(), body: JSON.stringify(zhy_body) })
            .then(function (zhy_r) { return zhy_r.json(); })
            .then(function (zhy_j) {
                console.log('===== 提问响应 =====', zhy_j);
                if (zhy_j.code === 0) {
                    zhy_showMsg('提问成功，正在跳转详情页……', 'ok');
                    setTimeout(function () { location.href = './detail.html?id=' + zhy_j.data.zhy_id; }, 600);
                } else if (zhy_j.code === 401) {
                    localStorage.removeItem('zhy_token');
                    alert('登录已失效，请重新登录');
                    location.href = './login.html';
                } else {
                    zhy_showMsg(zhy_j.msg, 'err');
                }
            })
            .catch(function () { zhy_showMsg('请求失败：请确认后端已启动', 'err'); })
            .finally(function () { zhy_btn.disabled = false; zhy_btn.textContent = '发布问题'; });
    });

    // 顶栏搜索跳搜索页
    function zhy_doSearch() { var zhy_k = document.getElementById('zhy_searchInput').value.trim(); if (zhy_k) { location.href = './search.html?keyword=' + encodeURIComponent(zhy_k); } }
    document.getElementById('zhy_searchBtn').addEventListener('click', zhy_doSearch);
    document.getElementById('zhy_searchInput').addEventListener('keydown', function (zhy_e) { if (zhy_e.key === 'Enter') { zhy_doSearch(); } });

    // ===== 顶栏登录状态（重做新增：localStorage token → /user/me，显示头像昵称） =====
    function zhy_initUser() {
        var zhy_tk = localStorage.getItem('zhy_token') || '';
        var zhy_box = document.getElementById('zhy_userArea');
        if (!zhy_box || !zhy_tk) { return; }
        fetch('/api/zhy/user/me', { headers: { 'Authorization': 'Bearer ' + zhy_tk } })
            .then(function (zhy_r) { return zhy_r.json(); })
            .then(function (zhy_j) {
                if (zhy_j.code !== 0) { localStorage.removeItem('zhy_token'); return; }
                var zhy_u = zhy_j.data;
                zhy_box.innerHTML = '<a class="zhy_user-chip" href="./profile.html">' +
                    '<img src="./images/' + (zhy_u.zhy_avatar || 'avatar_01.jpg') + '" onerror="this.src=\'./images/avatar_01.jpg\'">' +
                    '<b>' + (zhy_u.zhy_nickname || zhy_u.zhy_username) + '</b></a>';
            })
            .catch(function () {});
    }
    zhy_initUser();
})();
