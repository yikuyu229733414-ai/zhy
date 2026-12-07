// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 14:36:21  模型：MiMo-V2.6-Pro  功能：列表页交互（话题筛选 tab + 搜索过滤 + 分页 + 回到顶部，数据驱动自 MySQL 接口）
(function () {
    'use strict';
    var zhy_API = '/api/zhy';
    // 状态（JS效果：tab切换 + 分页 + 搜索过滤）
    var zhy_state = { zhy_topicId: 0, zhy_keyword: '', zhy_page: 1, zhy_size: 8, zhy_total: 0 };

    function zhy_qItemHtml(zhy_q) {
        var zhy_excerpt = zhy_q.content ? String(zhy_q.content).slice(0, 80) : '';
        return '<a class="zhy_q-item" href="./detail.html?id=' + zhy_q.id + '">' +
            '<div class="zhy_q-title">' + zhy_q.title + '</div>' +
            '<div class="zhy_q-excerpt">' + zhy_excerpt + '</div>' +
            '<div class="zhy_q-meta">' +
            '<span class="zhy_q-author"><img src="./images/' + (zhy_q.author_avatar || 'avatar_01.jpg') + '" onerror="this.src=\'./images/avatar_01.jpg\'">' + (zhy_q.author_name || '匿名') + '</span>' +
            '<span><span class="zhy_icon zhy_icon-like"></span>' + (zhy_q.votes || 0) + ' 赞同</span>' +
            '<span><span class="zhy_icon zhy_icon-comment"></span>' + (zhy_q.answer_count || 0) + ' 回答</span>' +
            '<span><span class="zhy_icon zhy_icon-eye"></span>' + (zhy_q.views || 0) + ' 浏览</span>' +
            (zhy_q.topic_name ? '<span class="zhy_tag">' + zhy_q.topic_name + '</span>' : '') +
            '</div></a>';
    }

    function zhy_loadList() {
        var zhy_box = document.getElementById('zhy_qList');
        zhy_box.innerHTML = '<div class="zhy_loading">加载中……</div>';
        var zhy_url = zhy_API + '/question/list?page=' + zhy_state.zhy_page + '&size=' + zhy_state.zhy_size +
            '&topic_id=' + zhy_state.zhy_topicId + '&keyword=' + encodeURIComponent(zhy_state.zhy_keyword);
        fetch(zhy_url)
            .then(function (zhy_r) { return zhy_r.json(); })
            .then(function (zhy_j) {
                if (zhy_j.code !== 0) { zhy_box.innerHTML = '<div class="zhy_empty">' + zhy_j.msg + '</div>'; return; }
                var zhy_list = zhy_j.data.zhy_list;
                zhy_state.zhy_total = zhy_j.data.zhy_total;
                zhy_box.innerHTML = zhy_list.length ? zhy_list.map(zhy_qItemHtml).join('') : '<div class="zhy_empty">没有找到相关问题</div>';
                zhy_renderPage();
            })
            .catch(function () {
                zhy_box.innerHTML = '<div class="zhy_empty">加载失败，请先启动后端（run.bat）后通过 http://localhost:8303 访问</div>';
            });
    }

    function zhy_renderPage() {
        var zhy_totalPage = Math.max(1, Math.ceil(zhy_state.zhy_total / zhy_state.zhy_size));
        var zhy_box = document.getElementById('zhy_pagination');
        var zhy_html = '<button class="zhy_page-btn" id="zhy_prev"' + (zhy_state.zhy_page <= 1 ? ' disabled' : '') + '>上一页</button>';
        for (var zhy_i = 1; zhy_i <= zhy_totalPage; zhy_i++) {
            zhy_html += '<button class="zhy_page-btn' + (zhy_i === zhy_state.zhy_page ? ' zhy_on' : '') + '" data-page="' + zhy_i + '">' + zhy_i + '</button>';
        }
        zhy_html += '<button class="zhy_page-btn" id="zhy_next"' + (zhy_state.zhy_page >= zhy_totalPage ? ' disabled' : '') + '>下一页</button>';
        zhy_box.innerHTML = zhy_html;
        zhy_box.querySelector('#zhy_prev').addEventListener('click', function () { if (zhy_state.zhy_page > 1) { zhy_state.zhy_page--; zhy_loadList(); } });
        zhy_box.querySelector('#zhy_next').addEventListener('click', function () { if (zhy_state.zhy_page < zhy_totalPage) { zhy_state.zhy_page++; zhy_loadList(); } });
        zhy_box.querySelectorAll('[data-page]').forEach(function (zhy_b) {
            zhy_b.addEventListener('click', function () { zhy_state.zhy_page = parseInt(zhy_b.getAttribute('data-page')); zhy_loadList(); });
        });
    }

    function zhy_loadTopics() {
        fetch(zhy_API + '/topic/list')
            .then(function (zhy_r) { return zhy_r.json(); })
            .then(function (zhy_j) {
                var zhy_list = (zhy_j.data && zhy_j.data.zhy_list) || [];
                var zhy_filter = document.getElementById('zhy_topicFilter');
                zhy_list.forEach(function (zhy_t) {
                    var zhy_chip = document.createElement('span');
                    zhy_chip.className = 'zhy_topic-chip';
                    zhy_chip.setAttribute('data-id', zhy_t.id);
                    zhy_chip.textContent = zhy_t.name;
                    zhy_filter.appendChild(zhy_chip);
                });
                document.getElementById('zhy_sideTopics').innerHTML = zhy_list.map(function (zhy_t) {
                    return '<span class="zhy_topic-chip" data-id="' + zhy_t.id + '">' + zhy_t.name + '</span>';
                }).join('');
                // tab 点击（JS效果：tab选项卡）
                document.querySelectorAll('.zhy_topic-chip').forEach(function (zhy_c) {
                    zhy_c.addEventListener('click', function () {
                        document.querySelectorAll('#zhy_topicFilter .zhy_topic-chip').forEach(function (x) { x.classList.remove('zhy_on'); });
                        zhy_c.classList.add('zhy_on');
                        zhy_state.zhy_topicId = parseInt(zhy_c.getAttribute('data-id')) || 0;
                        zhy_state.zhy_page = 1;
                        zhy_loadList();
                    });
                });
            }).catch(function () {});
    }

    function zhy_initSearch() {
        var zhy_input = document.getElementById('zhy_searchInput');
        function zhy_doSearch() {
            zhy_state.zhy_keyword = zhy_input.value.trim();
            zhy_state.zhy_page = 1;
            zhy_loadList();
        }
        document.getElementById('zhy_searchBtn').addEventListener('click', zhy_doSearch);
        zhy_input.addEventListener('keydown', function (zhy_e) { if (zhy_e.key === 'Enter') { zhy_doSearch(); } });
    }

    function zhy_initBackTop() {
        var zhy_btn = document.getElementById('zhy_backtop');
        window.addEventListener('scroll', function () {
            if (window.scrollY > 300) { zhy_btn.classList.add('zhy_show'); } else { zhy_btn.classList.remove('zhy_show'); }
        });
        zhy_btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    }

    // 从 URL 读取 topic_id（首页话题跳转）
    var zhy_params = new URLSearchParams(location.search);
    if (zhy_params.get('topic_id')) { zhy_state.zhy_topicId = parseInt(zhy_params.get('topic_id')) || 0; }
    if (zhy_params.get('keyword')) {
        zhy_state.zhy_keyword = zhy_params.get('keyword');
        document.getElementById('zhy_searchInput').value = zhy_state.zhy_keyword;
    }

    // ===== 顶栏登录状态（重做新增：localStorage token → /user/me，显示头像昵称） =====
    function zhy_initUser() {
        var zhy_token = localStorage.getItem('zhy_token') || '';
        var zhy_box = document.getElementById('zhy_userArea');
        if (!zhy_box || !zhy_token) { return; }
        fetch('/api/zhy/user/me', { headers: { 'Authorization': 'Bearer ' + zhy_token } })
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

    zhy_loadTopics();
    zhy_loadList();
    zhy_initSearch();
    zhy_initBackTop();
    zhy_initUser();
    zhy_initReveal();
})();
