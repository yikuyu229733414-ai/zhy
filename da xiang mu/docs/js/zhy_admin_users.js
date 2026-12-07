// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 17:40:00  模型：MiMo-V2.6-Pro  功能：admin 用户管理交互（搜索 / 分页 / 弹窗新增编辑 / 删除确认）
(function () {
    'use strict';
    var zhy_page = 1, zhy_size = 10, zhy_keyword = '', zhy_editId = 0;

    zhy_adminGuard(function () { zhy_loadList(); });

    // ===== 列表加载 =====
    function zhy_loadList() {
        document.getElementById('zhy_tableBody').innerHTML = '<tr><td colspan="9"><div class="zhy_loading">加载中……</div></td></tr>';
        zhy_request(zhy_adminApi + '/user/list?keyword=' + encodeURIComponent(zhy_keyword) + '&zhy_page=' + zhy_page + '&zhy_size=' + zhy_size, 'GET')
            .then(function (j) {
                if (j.code !== 0) { zhy_toast(j.msg || '查询失败', true); return; }
                var zhy_d = j.data, zhy_list = zhy_d.zhy_list || [];
                if (!zhy_list.length) {
                    document.getElementById('zhy_tableBody').innerHTML = '<tr><td colspan="9"><div class="zhy_empty">没有符合条件的用户</div></td></tr>';
                } else {
                    document.getElementById('zhy_tableBody').innerHTML = zhy_list.map(function (u) {
                        return '<tr>' +
                            '<td>' + u.id + '</td>' +
                            '<td><img class="zhy_cell-avatar" src="../images/' + (u.avatar || 'avatar_01.jpg') + '" alt=""></td>' +
                            '<td>' + u.username + '</td>' +
                            '<td>' + (u.nickname || '—') + '</td>' +
                            '<td><span class="zhy_badge ' + (u.role === 'admin' ? 'zhy_badge-admin">管理员' : 'zhy_badge-user">普通用户') + '</span></td>' +
                            '<td>' + (u.gender || '保密') + '</td>' +
                            '<td>' + (u.question_count || 0) + ' / ' + (u.answer_count || 0) + '</td>' +
                            '<td>' + zhy_fmtTime(u.created_at) + '</td>' +
                            '<td><div class="zhy_cell-actions">' +
                            '<button class="zhy_btn zhy_btn-sm" data-edit="' + u.id + '">编辑</button>' +
                            '<button class="zhy_btn zhy_btn-danger zhy_btn-sm" data-del="' + u.id + '">删除</button>' +
                            '</div></td></tr>';
                    }).join('');
                    document.querySelectorAll('[data-edit]').forEach(function (b) {
                        b.addEventListener('click', function () {
                            var zhy_id = parseInt(b.getAttribute('data-edit'), 10);
                            zhy_openEdit(zhy_list.find(function (x) { return x.id === zhy_id; }));
                        });
                    });
                    document.querySelectorAll('[data-del]').forEach(function (b) {
                        b.addEventListener('click', function () {
                            var zhy_id = parseInt(b.getAttribute('data-del'), 10);
                            var zhy_row = zhy_list.find(function (x) { return x.id === zhy_id; });
                            zhy_confirmBox('确定删除用户「' + zhy_row.username + '」吗？其提问 / 回答 / 评论将一并删除，不可恢复。').then(function (zhy_yes) {
                                if (!zhy_yes) { return; }
                                zhy_request(zhy_adminApi + '/user/' + zhy_id, 'DELETE').then(function (jj) {
                                    zhy_toast(jj.msg || '已删除', jj.code !== 0);
                                    if (jj.code === 0) { zhy_loadList(); }
                                });
                            });
                        });
                    });
                }
                zhy_renderPagination('zhy_pagination', zhy_d.zhy_total, zhy_page, zhy_size, function (zhy_p) {
                    zhy_page = zhy_p; zhy_loadList();
                });
            });
    }

    // ===== 搜索 / 重置 =====
    function zhy_doSearch() {
        zhy_keyword = document.getElementById('zhy_keyword').value.trim();
        zhy_page = 1;
        zhy_loadList();
    }
    document.getElementById('zhy_searchBtn').addEventListener('click', zhy_doSearch);
    document.getElementById('zhy_resetBtn').addEventListener('click', function () {
        document.getElementById('zhy_keyword').value = '';
        zhy_keyword = ''; zhy_page = 1; zhy_loadList();
    });
    document.getElementById('zhy_keyword').addEventListener('keydown', function (zhy_e) {
        if (zhy_e.key === 'Enter') { zhy_doSearch(); }
    });

    // ===== 弹窗：新增 / 编辑 =====
    function zhy_resetModal() {
        document.getElementById('zhy_modalMsg').textContent = '';
        ['zhy_formUsername', 'zhy_formPassword', 'zhy_formNickname', 'zhy_formBio'].forEach(function (zhy_id) {
            document.getElementById(zhy_id).value = '';
        });
        document.getElementById('zhy_formGender').value = '';
        document.getElementById('zhy_formRole').value = 'user';
    }
    function zhy_openCreate() {
        zhy_editId = 0;
        zhy_resetModal();
        document.getElementById('zhy_modalTitle').textContent = '新增用户';
        document.getElementById('zhy_rowUsername').style.display = '';
        document.getElementById('zhy_labelPassword').className = 'zhy_form-label zhy_req';
        document.getElementById('zhy_hintPassword').textContent = '必填';
        zhy_openModal('zhy_userModal');
    }
    function zhy_openEdit(zhy_row) {
        if (!zhy_row) { return; }
        zhy_editId = zhy_row.id;
        zhy_resetModal();
        document.getElementById('zhy_modalTitle').textContent = '编辑用户（ID ' + zhy_row.id + '）';
        document.getElementById('zhy_rowUsername').style.display = 'none';
        document.getElementById('zhy_labelPassword').className = 'zhy_form-label';
        document.getElementById('zhy_hintPassword').textContent = '留空则不修改密码';
        document.getElementById('zhy_formNickname').value = zhy_row.nickname || '';
        document.getElementById('zhy_formGender').value = zhy_row.gender || '';
        document.getElementById('zhy_formRole').value = zhy_row.role || 'user';
        document.getElementById('zhy_formBio').value = zhy_row.bio || '';
        zhy_openModal('zhy_userModal');
    }
    document.getElementById('zhy_addBtn').addEventListener('click', zhy_openCreate);
    document.getElementById('zhy_modalClose').addEventListener('click', function () { zhy_closeModal('zhy_userModal'); });
    document.getElementById('zhy_modalCancel').addEventListener('click', function () { zhy_closeModal('zhy_userModal'); });

    // ===== 保存 =====
    document.getElementById('zhy_modalSave').addEventListener('click', function () {
        var zhy_msgEl = document.getElementById('zhy_modalMsg');
        zhy_msgEl.textContent = '';
        var zhy_password = document.getElementById('zhy_formPassword').value;
        var zhy_body;
        if (zhy_editId === 0) {
            var zhy_username = document.getElementById('zhy_formUsername').value.trim();
            if (!/^[A-Za-z0-9_一-龥]{3,20}$/.test(zhy_username)) { zhy_msgEl.textContent = '用户名须为 3~20 位字母、数字、中文或下划线'; return; }
            if (zhy_password.length < 6 || zhy_password.length > 20) { zhy_msgEl.textContent = '密码长度须为 6~20 位'; return; }
            zhy_body = {
                zhy_username: zhy_username, zhy_password: zhy_password,
                zhy_nickname: document.getElementById('zhy_formNickname').value.trim(),
                zhy_gender: document.getElementById('zhy_formGender').value,
                zhy_role: document.getElementById('zhy_formRole').value,
                zhy_bio: document.getElementById('zhy_formBio').value.trim()
            };
        } else {
            if (zhy_password && (zhy_password.length < 6 || zhy_password.length > 20)) { zhy_msgEl.textContent = '密码长度须为 6~20 位'; return; }
            zhy_body = {
                zhy_nickname: document.getElementById('zhy_formNickname').value.trim(),
                zhy_gender: document.getElementById('zhy_formGender').value,
                zhy_role: document.getElementById('zhy_formRole').value,
                zhy_bio: document.getElementById('zhy_formBio').value.trim()
            };
            if (zhy_password) { zhy_body.zhy_password = zhy_password; }
        }
        var zhy_url = zhy_adminApi + '/user' + (zhy_editId === 0 ? '' : '/' + zhy_editId);
        var zhy_method = zhy_editId === 0 ? 'POST' : 'PUT';
        zhy_request(zhy_url, zhy_method, zhy_body).then(function (j) {
            if (j.code !== 0) { zhy_msgEl.textContent = j.msg || '保存失败'; return; }
            zhy_toast(j.msg || '保存成功');
            zhy_closeModal('zhy_userModal');
            zhy_loadList();
        });
    });
})();
