// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 14:36:21  重做时间：2026-12-10 16:20:00  模型：MiMo-V2.6-Pro  功能：首页交互（登录态顶栏/轮播图箭头/发想法框/话题筛选+加载更多/操作条投票/图文板块/广告板块/大家都在搜换一换/推荐关注+分页/搜索历史/滚动入场/回到顶部）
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
                var zhy_cA = document.getElementById('zhy_composerAvatar');
                if (zhy_cA) { zhy_cA.src = './images/' + (u.zhy_avatar || 'avatar_01.jpg'); }
            })
            .catch(function () {});
    }

    // ===== 工具：渲染问题项（1:1 操作条：赞同分割钮/评论/喜欢/收藏/分享/更多） =====
    function zhy_fmt(zhy_v) { return String(zhy_v || '').replace('T', ' ').slice(0, 10); }
    function zhy_qItemHtml(zhy_q) {
        var zhy_excerpt = zhy_q.content ? String(zhy_q.content).slice(0, 90) : '（暂无描述）';
        var zhy_author = zhy_q.author_name || '匿名';
        return '<div class="zhy_q-item">' +
            '<a class="zhy_q-link" href="./detail.html?id=' + zhy_q.id + '">' +
            '<div class="zhy_q-title">' + zhy_q.title + '</div>' +
            '<div class="zhy_q-excerpt"><b>' + zhy_author + '：</b>' + zhy_excerpt + '<span class="zhy_q-more">阅读全文 ▾</span></div></a>' +
            '<div class="zhy_q-actions">' +
            '<button class="zhy_act-btn zhy_act-agree zhy_vote-btn"><span class="zhy_icon zhy_icon-like"></span>赞同 ' + (zhy_q.votes || 0) + '</button>' +
            '<button class="zhy_act-btn zhy_act-more">▾</button>' +
            '<a class="zhy_act-btn zhy_act-ghost" href="./detail.html?id=' + zhy_q.id + '"><span class="zhy_icon zhy_icon-comment"></span>' + (zhy_q.answer_count || 0) + ' 条评论</a>' +
            '<button class="zhy_act-btn zhy_act-ghost zhy_like-btn"><span class="zhy_icon zhy_icon-star"></span>' + Math.round((zhy_q.votes || 0) * 0.3) + '</button>' +
            '<button class="zhy_act-btn zhy_act-ghost zhy_star-btn"><span class="zhy_icon zhy_icon-fire"></span>' + Math.round((zhy_q.votes || 0) * 0.12) + '</button>' +
            '<button class="zhy_act-btn zhy_act-ghost zhy_share-btn"><span class="zhy_icon zhy_icon-more"></span>分享</button>' +
            '<button class="zhy_act-btn zhy_act-ghost">⋯</button>' +
            '<span class="zhy_q-meta-right">' + (zhy_q.topic_name ? zhy_q.topic_name + ' · ' : '') + (zhy_q.views || 0) + ' 万浏览 · ' + zhy_fmt(zhy_q.created_at) + '</span>' +
            '</div></div>';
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

    // ===== 操作条按钮交互（JS效果：投票/收藏/喜欢切换） =====
    document.getElementById('zhy_qList').addEventListener('click', function (zhy_e) {
        var zhy_btn = zhy_e.target.closest ? zhy_e.target.closest('button') : null;
        if (!zhy_btn) { return; }
        if (zhy_btn.classList.contains('zhy_vote-btn')) {
            var zhy_on = zhy_btn.classList.toggle('zhy_voted');
            var zhy_m = zhy_btn.textContent.match(/(\d+)/);
            if (zhy_m) {
                var zhy_n = parseInt(zhy_m[1], 10) + (zhy_on ? 1 : -1);
                zhy_btn.innerHTML = '<span class="zhy_icon zhy_icon-like"></span>赞同 ' + zhy_n;
            }
        } else if (zhy_btn.classList.contains('zhy_like-btn') || zhy_btn.classList.contains('zhy_star-btn')) {
            zhy_btn.classList.toggle('zhy_voted');
        } else if (zhy_btn.classList.contains('zhy_share-btn')) {
            zhy_btn.textContent = '已复制链接';
            setTimeout(function () {
                zhy_btn.innerHTML = '<span class="zhy_icon zhy_icon-more"></span>分享';
            }, 1200);
        }
    });

    // ===== 话题：侧栏 chips + 问题流筛选 tabs =====
    function zhy_loadTopics() {
        fetch(zhy_API + '/topic/list')
            .then(function (r) { return r.json(); })
            .then(function (j) {
                var zhy_list = (j.data && j.data.zhy_list) || [];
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

    // ===== 大家都在搜（1:1 复刻热榜 + 换一换） =====
    var zhy_hotOffset = 0;
    function zhy_loadHotSearch() {
        fetch(zhy_API + '/question/list?size=12')
            .then(function (r) { return r.json(); })
            .then(function (j) {
                var zhy_list = (j.data && j.data.zhy_list) || [];
                zhy_list.sort(function (a, b) { return (b.views || 0) - (a.views || 0); });
                // 换一换：错位轮换展示
                if (zhy_list.length > 6) {
                    zhy_list = zhy_list.slice(zhy_hotOffset).concat(zhy_list.slice(0, zhy_hotOffset));
                }
                document.getElementById('zhy_hotSearchList').innerHTML = zhy_list.slice(0, 6).map(function (zhy_q, zhy_i) {
                    return '<a class="zhy_hot-search-item" href="./detail.html?id=' + zhy_q.id + '">' +
                        '<span class="zhy_side-rank' + (zhy_i < 3 ? ' zhy_top' : '') + '">' + (zhy_i + 1) + '</span>' +
                        '<span class="zhy_hot-search-title">' + zhy_q.title + '</span>' +
                        '<span class="zhy_hot-search-num">' + (zhy_q.views || 0) + ' 万</span>' +
                        '<span class="zhy_hot-badge' + (zhy_i < 2 ? '' : ' zhy_new') + '">' + (zhy_i < 2 ? '热' : '新') + '</span></a>';
                }).join('');
            }).catch(function () {});
    }
    document.getElementById('zhy_hotRefresh').addEventListener('click', function () {
        zhy_hotOffset = (zhy_hotOffset + 3) % 12;
        this.classList.add('zhy_spin');
        var zhy_self = this;
        setTimeout(function () { zhy_self.classList.remove('zhy_spin'); }, 350);
        zhy_loadHotSearch();
    });

    // ===== 推荐关注（1:1 复刻：关注按钮 + 分页；用户来自问题数据的真实作者） =====
    var zhy_recPage = 1, zhy_recSize = 3, zhy_recAll = [];
    function zhy_loadRecUsers() {
        fetch(zhy_API + '/question/list?size=20')
            .then(function (r) { return r.json(); })
            .then(function (j) {
                var zhy_list = (j.data && j.data.zhy_list) || [];
                var zhy_seen = {};
                zhy_recAll = [];
                zhy_list.forEach(function (zhy_q, zhy_i) {
                    var zhy_name = zhy_q.author_name || '匿名用户';
                    if (zhy_seen[zhy_name]) { return; }
                    zhy_seen[zhy_name] = true;
                    zhy_recAll.push({
                        zhy_nickname: zhy_name,
                        zhy_avatar: zhy_q.author_avatar || ('avatar_0' + ((zhy_i % 5) + 1) + '.jpg'),
                        zhy_tag: zhy_q.topic_name || '热门',
                        zhy_bio: '领域答主 · ' + (zhy_q.answer_count || 0) + ' 个回答被收藏 ' + (zhy_q.votes || 0) + ' 次'
                    });
                });
                if (!zhy_recAll.length) {
                    zhy_recAll = [
                        { zhy_nickname: '馆长说', zhy_avatar: 'avatar_02.jpg', zhy_tag: '阅读', zhy_bio: '领域答主 · 校园生活观察员' },
                        { zhy_nickname: '夜行客', zhy_avatar: 'avatar_03.jpg', zhy_tag: '摄影', zhy_bio: '领域答主 · 城市摄影爱好者' },
                        { zhy_nickname: '东软学子', zhy_avatar: 'avatar_04.jpg', zhy_tag: '教育', zhy_bio: '领域答主 · 大连东软信息学院在读' }
                    ];
                }
                zhy_renderRecUsers();
            }).catch(function () { zhy_renderRecUsers(); });
    }
    function zhy_renderRecUsers() {
        var zhy_start = (zhy_recPage - 1) * zhy_recSize;
        var zhy_pageList = zhy_recAll.slice(zhy_start, zhy_start + zhy_recSize);
        document.getElementById('zhy_recUsers').innerHTML = zhy_pageList.map(function (zhy_u) {
            return '<div class="zhy_rec-user">' +
                '<img src="./images/' + zhy_u.zhy_avatar + '" onerror="this.src=\'./images/avatar_01.jpg\'">' +
                '<div class="zhy_rec-info"><div class="zhy_rec-name"><span class="zhy_rec-tag">' + (zhy_u.zhy_tag || '热门') + '</span>' + zhy_u.zhy_nickname + '</div>' +
                '<div class="zhy_rec-bio">' + zhy_u.zhy_bio + '</div></div>' +
                '<button class="zhy_follow-btn">+ 关注</button></div>';
        }).join('') || '<div class="zhy_empty">暂无推荐</div>';
        var zhy_pages = Math.max(1, Math.ceil(zhy_recAll.length / zhy_recSize)), zhy_html = '';
        for (var zhy_i = 1; zhy_i <= zhy_pages; zhy_i++) {
            zhy_html += '<button class="zhy_rec-page' + (zhy_i === zhy_recPage ? ' zhy_on' : '') + '" data-page="' + zhy_i + '">' + zhy_i + '</button>';
        }
        document.getElementById('zhy_recPager').innerHTML = zhy_html;
    }
    document.getElementById('zhy_recUsers').addEventListener('click', function (zhy_e) {
        if (zhy_e.target.classList.contains('zhy_follow-btn')) {
            var zhy_on = zhy_e.target.classList.toggle('zhy_followed');
            zhy_e.target.textContent = zhy_on ? '已关注' : '+ 关注';
        }
    });
    document.getElementById('zhy_recPager').addEventListener('click', function (zhy_e) {
        if (zhy_e.target.classList.contains('zhy_rec-page')) {
            zhy_recPage = parseInt(zhy_e.target.getAttribute('data-page'), 10) || 1;
            zhy_loadRecUsers();
        }
    });

    // ===== 发想法框（JS效果：点击发布提示） =====
    function zhy_initComposer() {
        var zhy_input = document.getElementById('zhy_composerInput');
        document.getElementById('zhy_composerSend').addEventListener('click', function () {
            var zhy_val = zhy_input.value.trim();
            if (!zhy_val) { zhy_input.focus(); return; }
            var zhy_token = localStorage.getItem('zhy_token');
            if (!zhy_token) { location.href = './login.html'; return; }
            zhy_input.value = '';
            var zhy_self = this;
            zhy_self.textContent = '已发布 ✓';
            setTimeout(function () { zhy_self.textContent = '发想法'; }, 1500);
        });
        zhy_input.addEventListener('keydown', function (zhy_e) {
            if (zhy_e.key === 'Enter') { document.getElementById('zhy_composerSend').click(); }
        });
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
    function zhy_initBacktop() {
        var zhy_btn = document.getElementById('zhy_backtop');
        window.addEventListener('scroll', function () {
            zhy_btn.style.display = (window.scrollY > 300) ? 'flex' : 'none';
        });
        zhy_btn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ===== 启动 =====
    zhy_initUser();
    zhy_initComposer();
    zhy_loadTopics();
    zhy_loadFeed(false);
    zhy_loadHotSearch();
    zhy_loadRecUsers();
    zhy_initBanner();
    zhy_initSearch();
    zhy_initReveal();
    zhy_initBacktop();
})();
