// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 14:36:21  模型：MiMo-V2.6-Pro  功能：详情页交互（URL ?id= 加载问题/回答/评论，点赞/收藏/发表回答/评论，localStorage 登录态）
(function () {
    'use strict';
    var zhy_API = '/api/zhy';
    var zhy_token = localStorage.getItem('zhy_token') || '';
    // URLSearchParams 解析 id（核心：URL 传参加载）
    var zhy_id = parseInt(new URLSearchParams(location.search).get('id')) || 0;

    function zhy_authHeaders() { return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + zhy_token }; }
    function zhy_requireLogin() {
        if (!zhy_token) { if (confirm('该操作需登录，前往登录？')) { location.href = './login.html'; } return false; }
        return true;
    }

    // ===== 加载问题 =====
    function zhy_loadQuestion() {
        if (zhy_id <= 0) { document.getElementById('zhy_qHead').innerHTML = '<div class="zhy_empty">参数错误</div>'; return; }
        fetch(zhy_API + '/question/detail/' + zhy_id)
            .then(function (r) { return r.json(); })
            .then(function (j) {
                if (j.code !== 0) { document.getElementById('zhy_qHead').innerHTML = '<div class="zhy_empty">' + j.msg + '</div>'; return; }
                var q = j.data;
                document.getElementById('zhy_qHead').innerHTML =
                    '<h1>' + q.title + '</h1>' +
                    '<div class="zhy_q-meta" style="margin-bottom:6px">' +
                    '<span class="zhy_q-author"><img src="./images/' + (q.author_avatar || 'avatar_01.jpg') + '" onerror="this.src=\'./images/avatar_01.jpg\'">' + (q.author_name || '匿名') + '</span>' +
                    '<span><span class="zhy_icon zhy_icon-eye"></span>' + (q.views || 0) + ' 浏览</span>' +
                    '<span><span class="zhy_icon zhy_icon-time"></span>' + (q.created_at || '').replace('T', ' ').slice(0, 19) + '</span>' +
                    (q.topic_name ? '<span class="zhy_tag">' + q.topic_name + '</span>' : '') +
                    '</div>' +
                    '<div class="zhy_q-content">' + (q.content || '') + '</div>';
                document.getElementById('zhy_voteCount').textContent = q.votes || 0;
            })
            .catch(function () { document.getElementById('zhy_qHead').innerHTML = '<div class="zhy_empty">加载失败</div>'; });
    }

    // ===== 加载回答 + 评论 =====
    function zhy_loadAnswers() {
        fetch(zhy_API + '/answer/list?question_id=' + zhy_id)
            .then(function (r) { return r.json(); })
            .then(function (j) {
                var list = (j.data && j.data.zhy_list) || [];
                document.getElementById('zhy_answerCount').textContent = list.length + ' 个回答';
                if (!list.length) {
                    document.getElementById('zhy_answerList').innerHTML = '<div class="zhy_empty">还没有回答，快来抢沙发</div>';
                    return;
                }
                document.getElementById('zhy_answerList').innerHTML = list.map(function (a) {
                    return '<div class="zhy_answer-item" data-aid="' + a.id + '">' +
                        '<div class="zhy_answer-hd"><img src="./images/' + (a.author_avatar || 'avatar_01.jpg') + '" onerror="this.src=\'./images/avatar_01.jpg\'">' +
                        '<div><div class="zhy_answer-author">' + (a.author_name || '匿名') + '</div><div class="zhy_answer-bio">' + (a.author_bio || '') + '</div></div></div>' +
                        '<div class="zhy_answer-content">' + (a.content || '') + '</div>' +
                        '<div class="zhy_answer-meta"><span><span class="zhy_icon zhy_icon-like"></span>' + (a.votes || 0) + '</span>' +
                        '<span class="zhy_toggle-comment"><span class="zhy_icon zhy_icon-comment"></span>评论</span></div>' +
                        '<div class="zhy_comment-box"><div class="zhy_comment-list">加载评论……</div>' +
                        '<div class="zhy_reply-box"><input class="zhy_input zhy_comment-input" placeholder="写下你的评论"><button class="zhy_btn zhy_comment-send">发送</button></div></div>' +
                        '</div>';
                }).join('');
                list.forEach(function (a) { zhy_loadComments(a.id); });
                zhy_bindAnswerEvents();
            })
            .catch(function () {});
    }

    function zhy_loadComments(zhy_aid) {
        fetch(zhy_API + '/comment/list?answer_id=' + zhy_aid)
            .then(function (r) { return r.json(); })
            .then(function (j) {
                var list = (j.data && j.data.zhy_list) || [];
                var box = document.querySelector('.zhy_answer-item[data-aid="' + zhy_aid + '"] .zhy_comment-list');
                if (!box) { return; }
                box.innerHTML = list.length ? list.map(function (c) {
                    return '<div class="zhy_comment-item"><b>' + (c.author_name || '匿名') + '</b>' + (c.content || '') + '</div>';
                }).join('') : '<div style="color:var(--zhy-muted);font-size:12px">暂无评论</div>';
            });
    }

    function zhy_bindAnswerEvents() {
        document.querySelectorAll('.zhy_comment-send').forEach(function (btn) {
            btn.addEventListener('click', function () {
                if (!zhy_requireLogin()) { return; }
                var item = btn.closest('.zhy_answer-item');
                var input = item.querySelector('.zhy_comment-input');
                var content = input.value.trim();
                if (!content) { return; }
                fetch(zhy_API + '/comment', { method: 'POST', headers: zhy_authHeaders(), body: JSON.stringify({ zhy_answer_id: parseInt(item.getAttribute('data-aid')), zhy_content: content }) })
                    .then(function (r) { return r.json(); })
                    .then(function (j) { if (j.code === 0) { input.value = ''; zhy_loadComments(parseInt(item.getAttribute('data-aid'))); } else { alert(j.msg); } });
            });
        });
    }

    // ===== 点赞 / 收藏 =====
    document.getElementById('zhy_btnVote').addEventListener('click', function () {
        if (!zhy_requireLogin()) { return; }
        var self = this;
        fetch(zhy_API + '/vote', { method: 'POST', headers: zhy_authHeaders(), body: JSON.stringify({ zhy_target_type: 'question', zhy_target_id: zhy_id }) })
            .then(function (r) { return r.json(); })
            .then(function (j) {
                if (j.code === 0) {
                    self.classList.toggle('zhy_on', j.data.zhy_voted === 1);
                    var cnt = document.getElementById('zhy_voteCount');
                    cnt.textContent = parseInt(cnt.textContent) + (j.data.zhy_voted === 1 ? 1 : -1);
                } else { alert(j.msg); }
            });
    });
    document.getElementById('zhy_btnFav').addEventListener('click', function () {
        if (!zhy_requireLogin()) { return; }
        var self = this;
        fetch(zhy_API + '/favorite', { method: 'POST', headers: zhy_authHeaders(), body: JSON.stringify({ zhy_target_type: 'question', zhy_target_id: zhy_id }) })
            .then(function (r) { return r.json(); })
            .then(function (j) { if (j.code === 0) { self.classList.toggle('zhy_on', j.data.zhy_favorited === 1); } else { alert(j.msg); } });
    });

    // ===== 写回答 =====
    document.getElementById('zhy_btnComment').addEventListener('click', function () {
        if (!zhy_requireLogin()) { return; }
        var card = document.getElementById('zhy_answerCard');
        card.style.display = card.style.display === 'none' ? 'block' : 'none';
        if (card.style.display === 'block') { card.scrollIntoView({ behavior: 'smooth' }); }
    });
    document.getElementById('zhy_submitAnswer').addEventListener('click', function () {
        if (!zhy_requireLogin()) { return; }
        var input = document.getElementById('zhy_answerInput');
        var content = input.value.trim();
        if (!content) { alert('请输入回答内容'); return; }
        fetch(zhy_API + '/answer', { method: 'POST', headers: zhy_authHeaders(), body: JSON.stringify({ zhy_question_id: zhy_id, zhy_content: content }) })
            .then(function (r) { return r.json(); })
            .then(function (j) { if (j.code === 0) { input.value = ''; document.getElementById('zhy_answerCard').style.display = 'none'; zhy_loadAnswers(); } else { alert(j.msg); } });
    });

    // ===== 侧栏话题 + 搜索 + 回到顶部 =====
    fetch(zhy_API + '/topic/list').then(function (r) { return r.json(); }).then(function (j) {
        document.getElementById('zhy_sideTopics').innerHTML = ((j.data && j.data.zhy_list) || []).map(function (t) {
            return '<a class="zhy_topic-chip" href="./list.html?topic_id=' + t.id + '">' + t.name + '</a>';
        }).join('');
    });
    function zhy_doSearch() { var k = document.getElementById('zhy_searchInput').value.trim(); if (k) { location.href = './search.html?keyword=' + encodeURIComponent(k); } }
    document.getElementById('zhy_searchBtn').addEventListener('click', zhy_doSearch);
    document.getElementById('zhy_searchInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') { zhy_doSearch(); } });
    window.addEventListener('scroll', function () {
        document.getElementById('zhy_backtop').classList.toggle('zhy_show', window.scrollY > 300);
    });
    document.getElementById('zhy_backtop').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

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

    // ===== 滚动入场动画（重做新增：onscroll 触发淡入上移） =====
    function zhy_initReveal() {
        var zhy_items = document.querySelectorAll('.zhy_reveal');
        if (!('IntersectionObserver' in window)) {
            zhy_items.forEach(function (x) { x.classList.add('zhy_show'); });
            return;
        }
        var zhy_obs = new IntersectionObserver(function (zhy_entries) {
            zhy_entries.forEach(function (zhy_en) {
                if (zhy_en.isIntersecting) {
                    zhy_en.target.classList.add('zhy_show');
                    zhy_obs.unobserve(zhy_en.target);
                }
            });
        }, { threshold: 0.1 });
        zhy_items.forEach(function (x) { zhy_obs.observe(x); });
    }

    zhy_loadQuestion();
    zhy_loadAnswers();
    zhy_initUser();
    zhy_initReveal();
})();
