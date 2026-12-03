// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 17:30:00  重做时间：2026-12-03 18:15:00  模型：MiMo-V2.6-Pro  功能：admin 后台公共 JS（鉴权拦截 / fetch 封装 / toast / 确认弹窗 / 分页 / 侧栏用户信息 / 回到顶部）
(function () {
    'use strict';

    var zhy_adminApi = '/api/zhy/admin';

    // ===== 鉴权拦截：无 token 或非 admin 角色一律跳回后台登录页 =====
    function zhy_adminGuard(zhy_callback) {
        var zhy_token = localStorage.getItem('zhy_token') || '';
        if (!zhy_token) { location.href = './login.html'; return; }
        fetch('/api/zhy/user/me', { headers: { 'Authorization': 'Bearer ' + zhy_token } })
            .then(function (r) { return r.json(); })
            .then(function (j) {
                if (j.code !== 0 || !j.data || j.data.zhy_role !== 'admin') {
                    localStorage.removeItem('zhy_token');
                    location.href = './login.html';
                    return;
                }
                window.zhy_adminMe = j.data;
                zhy_renderTopUser(j.data);
                if (zhy_callback) { zhy_callback(j.data); }
            })
            .catch(function () { location.href = './login.html'; });
    }

    // ===== 顶栏当前管理员信息 =====
    function zhy_renderTopUser(zhy_u) {
        var zhy_nameEl = document.getElementById('zhy_adminName');
        var zhy_avatarEl = document.getElementById('zhy_adminAvatar');
        if (zhy_nameEl) { zhy_nameEl.textContent = zhy_u.zhy_nickname || zhy_u.zhy_username; }
        if (zhy_avatarEl) { zhy_avatarEl.src = '../images/' + (zhy_u.zhy_avatar || 'avatar_01.jpg'); }
    }

    // ===== fetch 封装：自动带 token，401/403 跳登录 =====
    function zhy_request(zhy_url, zhy_method, zhy_body) {
        var zhy_token = localStorage.getItem('zhy_token') || '';
        return fetch(zhy_url, {
            method: zhy_method || 'GET',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + zhy_token },
            body: zhy_body ? JSON.stringify(zhy_body) : undefined
        }).then(function (r) { return r.json(); })
            .then(function (j) {
                if (j.code === 401 || j.code === 403) {
                    location.href = './login.html';
                    throw new Error(j.msg);
                }
                return j;
            });
    }

    // ===== toast 提示 =====
    var zhy_toastTimer = null;
    function zhy_toast(zhy_msg, zhy_isErr) {
        var zhy_el = document.getElementById('zhy_toast');
        if (!zhy_el) {
            zhy_el = document.createElement('div');
            zhy_el.id = 'zhy_toast';
            zhy_el.className = 'zhy_toast';
            document.body.appendChild(zhy_el);
        }
        zhy_el.textContent = zhy_msg;
        zhy_el.classList.toggle('zhy_err', !!zhy_isErr);
        zhy_el.classList.add('zhy_show');
        clearTimeout(zhy_toastTimer);
        zhy_toastTimer = setTimeout(function () { zhy_el.classList.remove('zhy_show'); }, 2200);
    }

    // ===== 通用弹窗开关（页面内放 .zhy_modal-mask 结构） =====
    function zhy_openModal(zhy_id) {
        var zhy_mask = document.getElementById(zhy_id);
        if (zhy_mask) { zhy_mask.classList.add('zhy_show'); }
    }
    function zhy_closeModal(zhy_id) {
        var zhy_mask = document.getElementById(zhy_id);
        if (zhy_mask) { zhy_mask.classList.remove('zhy_show'); }
    }

    // ===== 确认弹窗（Promise 版 confirm，用于删除等危险操作） =====
    function zhy_confirmBox(zhy_msg) {
        return new Promise(function (zhy_resolve) {
            var zhy_mask = document.getElementById('zhy_confirmMask');
            if (!zhy_mask) {
                zhy_mask = document.createElement('div');
                zhy_mask.id = 'zhy_confirmMask';
                zhy_mask.className = 'zhy_modal-mask';
                zhy_mask.innerHTML =
                    '<div class="zhy_modal" style="width:380px">' +
                    '<div class="zhy_modal-hd">操作确认<button class="zhy_modal-close" id="zhy_confirmClose">×</button></div>' +
                    '<div class="zhy_modal-bd"><p id="zhy_confirmMsg"></p></div>' +
                    '<div class="zhy_modal-ft">' +
                    '<button class="zhy_btn zhy_btn-ghost" id="zhy_confirmNo">取 消</button>' +
                    '<button class="zhy_btn zhy_btn-danger" id="zhy_confirmYes">确 定</button>' +
                    '</div></div>';
                document.body.appendChild(zhy_mask);
            }
            document.getElementById('zhy_confirmMsg').textContent = zhy_msg;
            zhy_mask.classList.add('zhy_show');
            function zhy_done(zhy_v) {
                zhy_mask.classList.remove('zhy_show');
                document.getElementById('zhy_confirmYes').onclick = null;
                document.getElementById('zhy_confirmNo').onclick = null;
                document.getElementById('zhy_confirmClose').onclick = null;
                zhy_resolve(zhy_v);
            }
            document.getElementById('zhy_confirmYes').onclick = function () { zhy_done(true); };
            document.getElementById('zhy_confirmNo').onclick = function () { zhy_done(false); };
            document.getElementById('zhy_confirmClose').onclick = function () { zhy_done(false); };
        });
    }

    // ===== 分页渲染（上一页/数字页/下一页，共 total 条，page 页，size 条/页） =====
    function zhy_renderPagination(zhy_containerId, zhy_total, zhy_page, zhy_size, zhy_onChange) {
        var zhy_box = document.getElementById(zhy_containerId);
        if (!zhy_box) { return; }
        var zhy_pages = Math.max(1, Math.ceil(zhy_total / zhy_size));
        if (zhy_total === 0) { zhy_box.innerHTML = ''; return; }
        var zhy_html = '<span class="zhy_page-info">共 ' + zhy_total + ' 条 / ' + zhy_pages + ' 页</span>';
        zhy_html += '<button class="zhy_page-btn" data-p="' + (zhy_page - 1) + '"' + (zhy_page <= 1 ? ' disabled' : '') + '>上一页</button>';
        var zhy_start = Math.max(1, zhy_page - 2), zhy_end = Math.min(zhy_pages, zhy_page + 2);
        for (var zhy_i = zhy_start; zhy_i <= zhy_end; zhy_i++) {
            zhy_html += '<button class="zhy_page-btn' + (zhy_i === zhy_page ? ' zhy_on' : '') + '" data-p="' + zhy_i + '">' + zhy_i + '</button>';
        }
        zhy_html += '<button class="zhy_page-btn" data-p="' + (zhy_page + 1) + '"' + (zhy_page >= zhy_pages ? ' disabled' : '') + '>下一页</button>';
        zhy_box.innerHTML = zhy_html;
        zhy_box.querySelectorAll('.zhy_page-btn').forEach(function (zhy_btn) {
            zhy_btn.addEventListener('click', function () {
                if (zhy_btn.disabled) { return; }
                zhy_onChange(parseInt(zhy_btn.getAttribute('data-p'), 10));
            });
        });
    }

    // ===== 时间格式化 =====
    function zhy_fmtTime(zhy_v) {
        return String(zhy_v || '').replace('T', ' ').slice(0, 19);
    }

    // ===== 退出登录（回到前台首页） =====
    function zhy_adminLogout() {
        zhy_request('/api/zhy/user/logout', 'POST', {}).then(function () {
            localStorage.removeItem('zhy_token');
            localStorage.removeItem('zhy_nickname');
            localStorage.removeItem('zhy_role');
            location.href = '../index.html';
        }).catch(function () {
            localStorage.removeItem('zhy_token');
            location.href = '../index.html';
        });
    }

    // 暴露给各管理页使用
    window.zhy_adminApi = zhy_adminApi;
    window.zhy_adminGuard = zhy_adminGuard;
    window.zhy_request = zhy_request;
    window.zhy_toast = zhy_toast;
    window.zhy_openModal = zhy_openModal;
    window.zhy_closeModal = zhy_closeModal;
    window.zhy_confirmBox = zhy_confirmBox;
    window.zhy_renderPagination = zhy_renderPagination;
    window.zhy_fmtTime = zhy_fmtTime;

    // 侧栏/顶栏退出按钮统一绑定 + 回到顶部（重做新增）
    document.addEventListener('DOMContentLoaded', function () {
        var zhy_btn = document.getElementById('zhy_adminLogoutBtn');
        if (zhy_btn) { zhy_btn.addEventListener('click', zhy_adminLogout); }
        var zhy_top = document.getElementById('zhy_backtop');
        if (zhy_top) {
            window.addEventListener('scroll', function () {
                zhy_top.classList.toggle('zhy_show', window.scrollY > 300);
            });
            zhy_top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
        }
    });
})();
