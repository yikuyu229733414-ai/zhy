// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 14:36:21  模型：MiMo-V2.6-Pro  功能：个人中心交互（token 鉴权/我的提问/我的回答 tab 切换/退出登录）
(function () {
    'use strict';
    var zhy_API = '/api/zhy/user';
    var zhy_token = localStorage.getItem('zhy_token') || '';

    function zhy_authHeaders() { return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + zhy_token }; }

    if (!zhy_token) { alert('请先登录'); location.href = './login.html'; return; }

    // ===== 加载个人信息 =====
    fetch(zhy_API + '/me', { headers: zhy_authHeaders() })
        .then(function (r) { return r.json(); })
        .then(function (j) {
            if (j.code === 401) { localStorage.removeItem('zhy_token'); location.href = './login.html'; return; }
            if (j.code !== 0) { return; }
            var u = j.data;
            document.getElementById('zhy_profileName').textContent = u.zhy_nickname || u.zhy_username;
            document.getElementById('zhy_profileBio').textContent = u.zhy_bio || '这个人很酷，什么都没写';
            document.getElementById('zhy_profileRole').textContent = (u.zhy_role === 'admin' ? '管理员' : '普通用户');
            // 管理员显示"后台管理"入口
            if (u.zhy_role === 'admin') { document.getElementById('zhy_adminEntryBtn').style.display = ''; }
            document.getElementById('zhy_profileAvatar').src = './images/' + (u.zhy_avatar || 'avatar_01.jpg');
        });

    // ===== 我的提问 / 我的回答（tab 切换） =====
    function zhy_fmt(zhy_v) { return String(zhy_v || '').replace('T', ' ').slice(0, 19); }
    function zhy_loadQuestions() {
        document.getElementById('zhy_myList').innerHTML = '<div class="zhy_loading">加载中……</div>';
        fetch(zhy_API + '/my/questions', { headers: zhy_authHeaders() })
            .then(function (r) { return r.json(); })
            .then(function (j) {
                var list = (j.data && j.data.zhy_list) || [];
                document.getElementById('zhy_myList').innerHTML = list.length ? list.map(function (q) {
                    return '<div class="zhy_my-item"><a class="zhy_my-title" href="./detail.html?id=' + q.id + '">' + q.title + '</a>' +
                        '<div class="zhy_my-meta"><span class="zhy_icon zhy_icon-eye"></span> ' + (q.views || 0) + ' 浏览 · ' +
                        '<span class="zhy_icon zhy_icon-like"></span> ' + (q.votes || 0) + ' 赞同 · ' + zhy_fmt(q.created_at) + '</div></div>';
                }).join('') : '<div class="zhy_empty">还没有提问</div>';
            });
    }
    function zhy_loadAnswers() {
        document.getElementById('zhy_myList').innerHTML = '<div class="zhy_loading">加载中……</div>';
        fetch(zhy_API + '/my/answers', { headers: zhy_authHeaders() })
            .then(function (r) { return r.json(); })
            .then(function (j) {
                var list = (j.data && j.data.zhy_list) || [];
                document.getElementById('zhy_myList').innerHTML = list.length ? list.map(function (a) {
                    return '<div class="zhy_my-item"><a class="zhy_my-title" href="./detail.html?id=' + (a.question_id || 0) + '">' + (a.question_title || '（问题）') + '</a>' +
                        '<div class="zhy_my-meta">我的回答：' + String(a.content || '').slice(0, 60) + '</div>' +
                        '<div class="zhy_my-meta"><span class="zhy_icon zhy_icon-like"></span> ' + (a.votes || 0) + ' 赞同 · ' + zhy_fmt(a.created_at) + '</div></div>';
                }).join('') : '<div class="zhy_empty">还没有回答</div>';
            });
    }

    document.querySelectorAll('.zhy_profile-tab').forEach(function (zhy_tab) {
        zhy_tab.addEventListener('click', function () {
            document.querySelectorAll('.zhy_profile-tab').forEach(function (x) { x.classList.remove('zhy_on'); });
            zhy_tab.classList.add('zhy_on');
            if (zhy_tab.getAttribute('data-tab') === 'questions') { zhy_loadQuestions(); } else { zhy_loadAnswers(); }
        });
    });

    // ===== 退出登录 =====
    document.getElementById('zhy_logoutBtn').addEventListener('click', function () {
        fetch(zhy_API + '/logout', { method: 'POST', headers: zhy_authHeaders(), body: JSON.stringify({}) })
            .then(function () {
                localStorage.removeItem('zhy_token');
                localStorage.removeItem('zhy_nickname');
                localStorage.removeItem('zhy_role');
                location.href = './login.html';
            });
    });

    // 回到顶部
    window.addEventListener('scroll', function () { document.getElementById('zhy_backtop').classList.toggle('zhy_show', window.scrollY > 300); });
    document.getElementById('zhy_backtop').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

    // 顶栏搜索跳搜索页（重做新增）
    function zhy_doSearch() { var zhy_k = document.getElementById('zhy_searchInput').value.trim(); if (zhy_k) { location.href = './search.html?keyword=' + encodeURIComponent(zhy_k); } }
    document.getElementById('zhy_searchBtn').addEventListener('click', zhy_doSearch);
    document.getElementById('zhy_searchInput').addEventListener('keydown', function (zhy_e) { if (zhy_e.key === 'Enter') { zhy_doSearch(); } });

    zhy_loadQuestions();
})();
