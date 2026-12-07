// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 17:11:41  模型：MiMo-V2.6-Pro  功能：AI 智能摘要页交互（tab 切换/问题选择/打字机输出/表单校验）
(function () {
    'use strict';
    var zhy_API = '/api/zhy';
    var zhy_questions = [];   // 问题列表缓存（id -> {title, content}）
    var zhy_timer = null;     // 打字机计时器

    function zhy_showMsg(zhy_t, zhy_type) {
        var zhy_m = document.getElementById('zhy_msg');
        zhy_m.textContent = zhy_t;
        zhy_m.className = 'zhy_form-msg ' + (zhy_type === 'ok' ? 'zhy_ok' : 'zhy_err');
    }

    // ===== 加载问题下拉 =====
    fetch(zhy_API + '/question/list?page=1&size=50')
        .then(function (zhy_r) { return zhy_r.json(); })
        .then(function (zhy_j) {
            zhy_questions = (zhy_j.data && zhy_j.data.zhy_list) || [];
            var zhy_sel = document.getElementById('zhy_qSelect');
            zhy_questions.forEach(function (zhy_q) {
                var zhy_opt = document.createElement('option');
                zhy_opt.value = zhy_q.id;
                zhy_opt.textContent = zhy_q.title;
                zhy_sel.appendChild(zhy_opt);
            });
        })
        .catch(function () { zhy_showMsg('问题列表加载失败：请先启动后端', 'err'); });

    // 选择问题 -> 预览
    document.getElementById('zhy_qSelect').addEventListener('change', function () {
        var zhy_id = parseInt(this.value) || 0;
        var zhy_q = zhy_questions.filter(function (x) { return x.id === zhy_id; })[0];
        document.getElementById('zhy_qPreview').textContent = zhy_q
            ? zhy_q.title + '\n' + String(zhy_q.content || '（无描述）').slice(0, 200)
            : '选择问题后，这里会显示问题内容预览';
    });

    // ===== tab 切换（JS效果：tab选项卡） =====
    document.querySelectorAll('.zhy_ai-tab').forEach(function (zhy_tab) {
        zhy_tab.addEventListener('click', function () {
            document.querySelectorAll('.zhy_ai-tab').forEach(function (x) { x.classList.remove('zhy_on'); });
            zhy_tab.classList.add('zhy_on');
            var zhy_isQ = zhy_tab.getAttribute('data-pane') === 'q';
            document.getElementById('zhy_paneQ').classList.toggle('zhy_on', zhy_isQ);
            document.getElementById('zhy_paneFree').classList.toggle('zhy_on', !zhy_isQ);
        });
    });

    // 字数统计
    document.getElementById('zhy_freeText').addEventListener('input', function () {
        document.getElementById('zhy_freeCount').textContent = this.value.length;
    });

    // ===== 打字机输出（JS效果 + animation 光标） =====
    function zhy_typewrite(zhy_text) {
        var zhy_out = document.getElementById('zhy_aiOut');
        if (zhy_timer) { clearInterval(zhy_timer); }
        zhy_out.className = 'zhy_ai-out';
        zhy_out.textContent = '';
        var zhy_i = 0;
        zhy_timer = setInterval(function () {
            zhy_i += 2;
            zhy_out.innerHTML = zhy_escape(zhy_text.slice(0, zhy_i)) + '<span class="zhy_ai-cursor"></span>';
            if (zhy_i >= zhy_text.length) {
                clearInterval(zhy_timer);
                zhy_timer = null;
                zhy_out.textContent = zhy_text;
            }
        }, 30);
    }
    function zhy_escape(zhy_s) {
        return String(zhy_s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    // ===== 生成摘要 =====
    document.getElementById('zhy_genBtn').addEventListener('click', function () {
        var zhy_text = '';
        var zhy_isQ = document.querySelector('.zhy_ai-tab.zhy_on').getAttribute('data-pane') === 'q';
        if (zhy_isQ) {
            var zhy_id = parseInt(document.getElementById('zhy_qSelect').value) || 0;
            var zhy_q = zhy_questions.filter(function (x) { return x.id === zhy_id; })[0];
            if (!zhy_q) { zhy_showMsg('请选择一个问题', 'err'); return; }
            zhy_text = zhy_q.title + '\n' + String(zhy_q.content || '');
        } else {
            zhy_text = document.getElementById('zhy_freeText').value.trim();
            if (!zhy_text) { zhy_showMsg('请输入需要生成摘要的文本', 'err'); return; }
            if (zhy_text.length > 5000) { zhy_showMsg('文本不能超过 5000 字', 'err'); return; }
        }
        zhy_showMsg('', 'ok');
        var zhy_btn = this;
        var zhy_out = document.getElementById('zhy_aiOut');
        zhy_btn.disabled = true; zhy_btn.textContent = '生成中……';
        zhy_out.className = 'zhy_ai-out zhy_wait';
        zhy_out.textContent = '正在调用大模型生成摘要，请稍候……';
        fetch(zhy_API + '/ai/summary', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ zhy_text: zhy_text })
        })
            .then(function (zhy_r) { return zhy_r.json(); })
            .then(function (zhy_j) {
                console.log('===== AI 摘要响应 =====', zhy_j);
                if (zhy_j.code === 0) {
                    zhy_typewrite(zhy_j.data.zhy_summary);
                } else {
                    zhy_out.className = 'zhy_ai-out zhy_err';
                    zhy_out.textContent = zhy_j.msg;
                }
            })
            .catch(function () {
                zhy_out.className = 'zhy_ai-out zhy_err';
                zhy_out.textContent = '请求失败：请确认后端已启动';
            })
            .finally(function () { zhy_btn.disabled = false; zhy_btn.innerHTML = '<span class="zhy_icon zhy_icon-robot"></span>生成摘要'; });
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
