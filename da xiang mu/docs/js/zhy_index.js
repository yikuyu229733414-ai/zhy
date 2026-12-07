// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 14:36:21  重做时间：2026-12-03 17:57:20  模型：MiMo-V2.6-Pro  功能：首页交互（登录态顶栏/轮播图箭头/话题筛选+加载更多/问题流渲染/热榜/搜索历史/滚动入场/回到顶部）
(function () {
    'use strict';
    var zhy_API = '/api/zhy';
    var zhy_topicId = '', zhy_page = 1, zhy_size = 5, zhy_loading = false;

    // ===== 顶栏登录状态（localStorage token → /user/me） =====
    function zhy_initUser() {
        var zhy_token = localStorage.getItem('zhy_token') || '';
        var zhy_box = document.getElementById('zhy_userArea');
        if (!zhy_token) { return; }
        fetch(zhy_API + '/user/me', { headers: { 'Authorization': 'Bearer ' + zhy_token } })
            .then(function (r) { return r.json(); })
            .then(function (j) {
                if (j.code !== 0) { localStorage.removeItem('zhy_token'); return; }
                var u = j.data;
                zhy_box.innerHTML = '<a class="zhy_user-chip" href="./profile.html">' +
                    '<img src="./images/' + (u.zhy_avatar || 'avatar_01.jpg') + '" onerror="this.src=\'./images/avatar_01.jpg\'">' +
                    '<b>' + (u.zhy_nickname || u.zhy_username) + '</b></a>';
            })
            .catch(function () {});
    }

    // ===== 工具：渲染问题项 =====
    function zhy_fmt(zhy_v) { return String(zhy_v || '').replace('T', ' ').slice(0, 16); }
    function zhy_qItemHtml(zhy_q) {
        var zhy_excerpt = zhy_q.content ? String(zhy_q.content).slice(0, 80) : '（暂无描述）';
        return '<a class="zhy_q-item" href="./detail.html?id=' + zhy_q.id + '">' +
            '<div class="zhy_q-title">' + zhy_q.title + '</div>' +
            '<div class="zhy_q-excerpt">' + zhy_excerpt + '</div>' +
            '<div class="zhy_q-meta">' +
            '<span class="zhy_q-author"><img src="./images/' + (zhy_q.author_avatar || 'avatar_01.jpg') + '" onerror="this.src=\'./images/avatar_01.jpg\'">' + (zhy_q.author_name || '匿名') + '</span>' +
            '<span><span class="zhy_icon zhy_icon-like"></span>' + (zhy_q.votes || 0) + ' 赞同</span>' +
            '<span><span class="zhy_icon zhy_icon-comment"></span>' + (zhy_q.answer_count || 0) + ' 回答</span>' +
            '<span><span class="zhy_icon zhy_icon-eye"></span>' + (zhy_q.views || 0) + ' 浏览</span>' +
            '<span><span class="zhy_icon zhy_icon-time"></span>' + zhy_fmt(zhy_q.created_at) + '</span>' +
            (zhy_q.topic_name ? '<span class="zhy_tag">' + zhy_q.topic_name + '</span>' : '') +
            '</div></a>';
    }

    // ===== 问题流（话题筛选 + 分页加载更多） =====
    function zhy_loadFeed(zhy_append) {
        if (zhy_loading) { return; }
        zhy_loading = true;
        var zhy_box = document.getElementById('zhy_qList');
        if (!zhy_append) { zhy_box.innerHTML = '<div class="zhy_loading">加载中……</div>'; }
        fetch(zhy_API + '/question/list?topic_id=' + zhy_topicId + '&page=' + zhy_page + '&size=' + zhy_size)
            .then(function (r) { return r.json(); })
            .then(function (j) {
                zhy_loading = false;
                var zhy_list = (j.data && j.data.zhy_list) || [];
                var zhy_total = (j.data && j.data.zhy_total) || 0;
                if (!zhy_append) { zhy_box.innerHTML = ''; }
                if (!zhy_list.length && !zhy_append) {
                    zhy_box.innerHTML = '<div class="zhy_empty">暂无问题</div>';
                } else {
                    var zhy_wrap = document.createElement('div');
                    zhy_wrap.className = 'zhy_feed-anim';
                    zhy_wrap.innerHTML = zhy_list.map(zhy_qItemHtml).join('');
                    zhy_box.appendChild(zhy_wrap);
                }
                var zhy_loaded = zhy_box.querySelectorAll('.zhy_q-item').length;
                document.getElementById('zhy_loadMore').style.display = (zhy_loaded < zhy_total) ? '' : 'none';
                document.getElementById('zhy_feedEnd').style.display = (zhy_loaded > 0 && zhy_loaded >= zhy_total) ? '' : 'none';
            })
            .catch(function () {
                zhy_loading = false;
                zhy_box.innerHTML = '<div class="zhy_empty">加载失败，请先启动后端（run.bat）</div>';
            });
    }

    // ===== 话题：侧栏 chips + 问题流筛选 tabs =====
    function zhy_loadTopics() {
        fetch(zhy_API + '/topic/list')
            .then(function (r) { return r.json(); })
            .then(function (j) {
                var zhy_list = (j.data && j.data.zhy_list) || [];
                document.getElementById('zhy_topicGrid').innerHTML = zhy_list.map(function (zhy_t) {
                    return '<a class="zhy_topic-chip" href="./list.html?topic_id=' + zhy_t.id + '">' + zhy_t.name + '</a>';
                }).join('');
                var zhy_tabs = document.getElementById('zhy_feedTabs');
                zhy_tabs.innerHTML = '<button class="zhy_feed-tab zhy_on" data-topic="">全部</button>' +
                    zhy_list.map(function (zhy_t) {
                        return '<button class="zhy_feed-tab" data-topic="' + zhy_t.id + '">' + zhy_t.name + '</button>';
                    }).join('');
                zhy_tabs.querySelectorAll('.zhy_feed-tab').forEach(function (zhy_tab) {
                    zhy_tab.addEventListener('click', function () {
                        if (zhy_tab.classList.contains('zhy_on')) { return; }
                        zhy_tabs.querySelectorAll('.zhy_feed-tab').forEach(function (x) { x.classList.remove('zhy_on'); });
                        zhy_tab.classList.add('zhy_on');
                        zhy_topicId = zhy_tab.getAttribute('data-topic');
                        zhy_page = 1;
                        zhy_loadFeed(false);
                    });
                });
            })
            .catch(function () {});
    }

    // ===== 热榜（按浏览量） =====
    function zhy_loadHot() {
        fetch(zhy_API + '/question/list?size=8')
            .then(function (r) { return r.json(); })
            .then(function (j) {
                var zhy_list = (j.data && j.data.zhy_list) || [];
                zhy_list.sort(function (a, b) { return (b.views || 0) - (a.views || 0); });
                document.getElementById('zhy_hotList').innerHTML = zhy_list.slice(0, 5).map(function (zhy_q, zhy_i) {
                    return '<div class="zhy_hot-item"><span class="zhy_side-rank' + (zhy_i < 3 ? ' zhy_top' : '') + '">' + (zhy_i + 1) + '</span>' +
                        '<a class="zhy_hot-title" href="./detail.html?id=' + zhy_q.id + '">' + zhy_q.title + '</a>' +
                        '<span class="zhy_hot-views"><span class="zhy_icon zhy_icon-eye"></span>' + (zhy_q.views || 0) + '</span></div>';
                }).join('');
            }).catch(function () {});
    }

    // ===== 轮播图（JS效果：轮播 + 箭头 + 渐隐缩放） =====
    function zhy_initBanner() {
        var zhy_slides = document.querySelectorAll('.zhy_banner-slide');
        var zhy_dotsBox = document.getElementById('zhy_bannerDots');
        var zhy_idx = 0, zhy_timer;
        var zhy_dots = [];
        zhy_slides.forEach(function (zhy_s, zhy_i) {
            var zhy_d = document.createElement('div');
            zhy_d.className = 'zhy_banner-dot' + (zhy_i === 0 ? ' zhy_on' : '');
            zhy_d.addEventListener('click', function () { zhy_goto(zhy_i); });
            zhy_dotsBox.appendChild(zhy_d);
            zhy_dots.push(zhy_d);
        });
        function zhy_goto(zhy_n) {
            zhy_slides[zhy_idx].classList.remove('zhy_on');
            zhy_dots[zhy_idx].classList.remove('zhy_on');
            zhy_idx = (zhy_n + zhy_slides.length) % zhy_slides.length;
            zhy_slides[zhy_idx].classList.add('zhy_on');
            zhy_dots[zhy_idx].classList.add('zhy_on');
        }
        function zhy_next() { zhy_goto(zhy_idx + 1); }
        function zhy_prev() { zhy_goto(zhy_idx - 1); }
        function zhy_play() { zhy_timer = setInterval(zhy_next, 4000); }
        zhy_play();
        document.getElementById('zhy_banner').addEventListener('mouseenter', function () { clearInterval(zhy_timer); });
        document.getElementById('zhy_banner').addEventListener('mouseleave', zhy_play);
        document.getElementById('zhy_bannerPrev').addEventListener('click', zhy_prev);
        document.getElementById('zhy_bannerNext').addEventListener('click', zhy_next);
    }

    // ===== 搜索（localStorage 保存搜索历史） =====
    function zhy_initSearch() {
        var zhy_input = document.getElementById('zhy_searchInput');
        function zhy_doSearch() {
            var zhy_kw = zhy_input.value.trim();
            if (!zhy_kw) { return; }
            var zhy_hist = JSON.parse(localStorage.getItem('zhy_searchHistory') || '[]');
            if (zhy_hist.indexOf(zhy_kw) === -1) { zhy_hist.unshift(zhy_kw); localStorage.setItem('zhy_searchHistory', JSON.stringify(zhy_hist.slice(0, 10))); }
            location.href = './search.html?keyword=' + encodeURIComponent(zhy_kw);
        }
        document.getElementById('zhy_searchBtn').addEventListener('click', zhy_doSearch);
        zhy_input.addEventListener('keydown', function (zhy_e) { if (zhy_e.key === 'Enter') { zhy_doSearch(); } });
    }

    // ===== 加载更多 =====
    document.getElementById('zhy_loadMore').addEventListener('click', function () {
        zhy_page += 1;
        zhy_loadFeed(true);
    });

    // ===== 滚动入场动画（JS效果：onscroll 触发淡入上移） =====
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

    // ===== 回到顶部（JS效果：onscroll） =====
    function zhy_initBackTop() {
        var zhy_btn = document.getElementById('zhy_backtop');
        window.addEventListener('scroll', function () {
            if (window.scrollY > 300) { zhy_btn.classList.add('zhy_show'); } else { zhy_btn.classList.remove('zhy_show'); }
        });
        zhy_btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    }

    // ===== 初始化 =====
    zhy_initUser();
    zhy_loadFeed(false);
    zhy_loadHot();
    zhy_loadTopics();
    zhy_initBanner();
    zhy_initSearch();
    zhy_initReveal();
    zhy_initBackTop();
})();
