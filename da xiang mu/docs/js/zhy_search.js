// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 16:33:57  模型：MiMo-V2.6-Pro  功能：搜索结果页交互（?keyword= 传参搜索 + 关键词高亮 + 搜索历史 localStorage + 回到顶部）
(function () {
    'use strict';
    var zhy_API = '/api/zhy';
    var zhy_keyword = new URLSearchParams(location.search).get('keyword') || '';

    // ===== 工具：HTML 转义 + 关键词高亮 =====
    function zhy_escape(zhy_s) {
        return String(zhy_s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function zhy_highlight(zhy_s) {
        var zhy_text = zhy_escape(zhy_s);
        if (!zhy_keyword) { return zhy_text; }
        var zhy_kw = zhy_escape(zhy_keyword).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return zhy_text.replace(new RegExp(zhy_kw, 'gi'), function (zhy_m) { return '<em class="zhy_hl">' + zhy_m + '</em>'; });
    }

    // ===== 搜索历史（localStorage，与首页共用 zhy_searchHistory）=====
    function zhy_getHistory() {
        try { return JSON.parse(localStorage.getItem('zhy_searchHistory') || '[]'); } catch (zhy_e) { return []; }
    }
    function zhy_saveHistory(zhy_kw) {
        var zhy_hist = zhy_getHistory();
        var zhy_idx = zhy_hist.indexOf(zhy_kw);
        if (zhy_idx !== -1) { zhy_hist.splice(zhy_idx, 1); }
        zhy_hist.unshift(zhy_kw);
        localStorage.setItem('zhy_searchHistory', JSON.stringify(zhy_hist.slice(0, 10)));
    }
    function zhy_renderHistory() {
        var zhy_hist = zhy_getHistory();
        var zhy_box = document.getElementById('zhy_historyList');
        if (!zhy_hist.length) {
            zhy_box.innerHTML = '<span class="zhy_history-empty">暂无搜索历史</span>';
            return;
        }
        zhy_box.innerHTML = zhy_hist.map(function (zhy_k) {
            return '<span class="zhy_topic-chip zhy_history-chip">' + zhy_escape(zhy_k) + '</span>';
        }).join('');
        zhy_box.querySelectorAll('.zhy_history-chip').forEach(function (zhy_c) {
            zhy_c.addEventListener('click', function () { zhy_doSearch(zhy_c.textContent); });
        });
    }

    // ===== 搜索结果 =====
    function zhy_itemHtml(zhy_q) {
        var zhy_excerpt = zhy_q.content ? String(zhy_q.content).slice(0, 80) : '';
        return '<a class="zhy_q-item" href="./detail.html?id=' + zhy_q.id + '">' +
            '<div class="zhy_q-title">' + zhy_highlight(zhy_q.title) + '</div>' +
            '<div class="zhy_q-excerpt">' + zhy_highlight(zhy_excerpt) + '</div>' +
            '<div class="zhy_q-meta">' +
            '<span><span class="zhy_icon zhy_icon-user"></span>' + zhy_escape(zhy_q.author_name || '匿名') + '</span>' +
            '<span><span class="zhy_icon zhy_icon-like"></span>' + (zhy_q.votes || 0) + ' 赞同</span>' +
            '<span><span class="zhy_icon zhy_icon-eye"></span>' + (zhy_q.views || 0) + ' 浏览</span>' +
            (zhy_q.topic_name ? '<span class="zhy_tag">' + zhy_escape(zhy_q.topic_name) + '</span>' : '') +
            '</div></a>';
    }
    function zhy_loadResults() {
        var zhy_list = document.getElementById('zhy_resultList');
        var zhy_count = document.getElementById('zhy_resultCount');
        if (!zhy_keyword) {
            zhy_count.textContent = '输入关键词开始搜索';
            zhy_list.innerHTML = '<div class="zhy_empty">输入关键词搜索你感兴趣的问题</div>';
            return;
        }
        zhy_count.innerHTML = '正在搜索 <b>' + zhy_escape(zhy_keyword) + '</b> ……';
        zhy_list.innerHTML = '<div class="zhy_loading">加载中……</div>';
        fetch(zhy_API + '/search?keyword=' + encodeURIComponent(zhy_keyword))
            .then(function (zhy_r) { return zhy_r.json(); })
            .then(function (zhy_j) {
                if (zhy_j.code !== 0) {
                    zhy_count.textContent = '搜索失败';
                    zhy_list.innerHTML = '<div class="zhy_empty">' + zhy_j.msg + '</div>';
                    return;
                }
                var zhy_rows = (zhy_j.data && zhy_j.data.zhy_list) || [];
                zhy_count.innerHTML = '共找到 <b>' + zhy_rows.length + '</b> 个与「<b>' + zhy_escape(zhy_keyword) + '</b>」相关的问题';
                zhy_list.innerHTML = zhy_rows.length
                    ? zhy_rows.map(zhy_itemHtml).join('')
                    : '<div class="zhy_empty">没有找到与「' + zhy_escape(zhy_keyword) + '」相关的问题，换个关键词试试</div>';
            })
            .catch(function () {
                zhy_count.textContent = '搜索失败';
                zhy_list.innerHTML = '<div class="zhy_empty">加载失败，请先启动后端（run.bat）后通过 http://localhost:8303 访问</div>';
            });
    }

    // ===== 发起搜索：更新 URL + 历史 + 结果 =====
    function zhy_doSearch(zhy_kw) {
        zhy_keyword = String(zhy_kw || '').trim();
        if (!zhy_keyword) { return; }
        document.getElementById('zhy_searchInput').value = zhy_keyword;
        document.getElementById('zhy_searchInputBig').value = zhy_keyword;
        history.replaceState(null, '', './search.html?keyword=' + encodeURIComponent(zhy_keyword));
        zhy_saveHistory(zhy_keyword);
        zhy_renderHistory();
        zhy_loadResults();
    }

    function zhy_bindSearch() {
        var zhy_top = document.getElementById('zhy_searchInput');
        var zhy_big = document.getElementById('zhy_searchInputBig');
        document.getElementById('zhy_searchBtn').addEventListener('click', function () { zhy_doSearch(zhy_top.value); });
        document.getElementById('zhy_searchBtnBig').addEventListener('click', function () { zhy_doSearch(zhy_big.value); });
        zhy_top.addEventListener('keydown', function (zhy_e) { if (zhy_e.key === 'Enter') { zhy_doSearch(zhy_top.value); } });
        zhy_big.addEventListener('keydown', function (zhy_e) { if (zhy_e.key === 'Enter') { zhy_doSearch(zhy_big.value); } });
        document.getElementById('zhy_historyClear').addEventListener('click', function () {
            localStorage.removeItem('zhy_searchHistory');
            zhy_renderHistory();
        });
    }

    // ===== 侧栏话题 + 回到顶部 =====
    function zhy_loadTopics() {
        fetch(zhy_API + '/topic/list')
            .then(function (zhy_r) { return zhy_r.json(); })
            .then(function (zhy_j) {
                var zhy_list = (zhy_j.data && zhy_j.data.zhy_list) || [];
                document.getElementById('zhy_sideTopics').innerHTML = zhy_list.map(function (zhy_t) {
                    return '<a class="zhy_topic-chip" href="./list.html?topic_id=' + zhy_t.id + '">' + zhy_escape(zhy_t.name) + '</a>';
                }).join('');
            }).catch(function () {});
    }
    function zhy_initBackTop() {
        var zhy_btn = document.getElementById('zhy_backtop');
        window.addEventListener('scroll', function () {
            if (window.scrollY > 300) { zhy_btn.classList.add('zhy_show'); } else { zhy_btn.classList.remove('zhy_show'); }
        });
        zhy_btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    }

    // 初始化：URL 有关键词直接搜，否则展示历史
    if (zhy_keyword) {
        document.getElementById('zhy_searchInput').value = zhy_keyword;
        document.getElementById('zhy_searchInputBig').value = zhy_keyword;
    }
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

    zhy_bindSearch();
    zhy_renderHistory();
    zhy_loadResults();
    zhy_loadTopics();
    zhy_initBackTop();
    zhy_initUser();
})();
