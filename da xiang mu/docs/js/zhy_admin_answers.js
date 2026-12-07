// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 17:48:00  模型：MiMo-V2.6-Pro  功能：admin 回答管理交互（搜索 / 分页 / 弹窗新增编辑 / 删除确认级联）
(function () {
    'use strict';
    var zhy_page = 1, zhy_size = 10, zhy_keyword = '', zhy_editId = 0;

    zhy_adminGuard(function () { zhy_loadList(); });

    // ===== 列表加载 =====
    function zhy_loadList() {
        document.getElementById('zhy_tableBody').innerHTML = '<tr><td colspan="7"><div class="zhy_loading">加载中……</div></td></tr>';
        zhy_request(zhy_adminApi + '/answer/list?keyword=' + encodeURIComponent(zhy_keyword) + '&zhy_page=' + zhy_page + '&zhy_size=' + zhy_size, 'GET')
            .then(function (j) {
                if (j.code !== 0) { zhy_toast(j.msg || '查询失败', true); return; }
                var zhy_d = j.data, zhy_list = zhy_d.zhy_list || [];
                if (!zhy_list.length) {
                    document.getElementById('zhy_tableBody').innerHTML = '<tr><td colspan="7"><div class="zhy_empty">没有符合条件的回答</div></td></tr>';
                } else {
                    document.getElementById('zhy_tableBody').innerHTML = zhy_list.map(function (a) {
                        return '<tr>' +
                            '<td>' + a.id + '</td>' +
                            '<td><span class="zhy_cell-text" title="' + (a.content || '') + '">' + (a.content || '') + '</span></td>' +
                            '<td><a class="zhy_cell-title" href="../detail.html?id=' + (a.question_id || 0) + '" target="_blank" title="' + (a.question_title || '') + '">' + (a.question_title || '（问题已删除）') + '</a></td>' +
                            '<td>' + (a.author_name || '—') + '</td>' +
                            '<td>' + (a.votes || 0) + '</td>' +
                            '<td>' + zhy_fmtTime(a.created_at) + '</td>' +
                            '<td><div class="zhy_cell-actions">' +
                            '<button class="zhy_btn zhy_btn-sm" data-edit="' + a.id + '">编辑</button>' +
                            '<button class="zhy_btn zhy_btn-danger zhy_btn-sm" data-del="' + a.id + '">删除</button>' +
                            '</div></td></tr>';
                    }).join('');
                    document.querySelectorAll('[data-edit]').forEach(function (b) {
                        b.addEventListener('click', function () {
                            zhy_openEdit(zhy_list.find(function (x) { return x.id === parseInt(b.getAttribute('data-edit'), 10); }));
                        });
                    });
                    document.querySelectorAll('[data-del]').forEach(function (b) {
                        b.addEventListener('click', function () {
                            var zhy_id = parseInt(b.getAttribute('data-del'), 10);
                            zhy_confirmBox('确定删除这条回答吗？其下评论将一并删除，不可恢复。').then(function (zhy_yes) {
                                if (!zhy_yes) { return; }
                                zhy_request(zhy_adminApi + '/answer/' + zhy_id, 'DELETE').then(function (jj) {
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
    function zhy_openCreate() {
        zhy_editId = 0;
        document.getElementById('zhy_modalMsg').textContent = '';
        document.getElementById('zhy_modalTitle').textContent = '新增回答';
        document.getElementById('zhy_formQuestionId').value = '';
        document.getElementById('zhy_formContent').value = '';
        zhy_openModal('zhy_answerModal');
    }
    function zhy_openEdit(zhy_row) {
        if (!zhy_row) { return; }
        zhy_editId = zhy_row.id;
        document.getElementById('zhy_modalMsg').textContent = '';
        document.getElementById('zhy_modalTitle').textContent = '编辑回答（ID ' + zhy_row.id + '）';
        document.getElementById('zhy_formQuestionId').value = zhy_row.question_id || '';
        document.getElementById('zhy_formContent').value = zhy_row.content || '';
        zhy_openModal('zhy_answerModal');
    }
    document.getElementById('zhy_addBtn').addEventListener('click', zhy_openCreate);
    document.getElementById('zhy_modalClose').addEventListener('click', function () { zhy_closeModal('zhy_answerModal'); });
    document.getElementById('zhy_modalCancel').addEventListener('click', function () { zhy_closeModal('zhy_answerModal'); });

    // ===== 保存 =====
    document.getElementById('zhy_modalSave').addEventListener('click', function () {
        var zhy_msgEl = document.getElementById('zhy_modalMsg');
        zhy_msgEl.textContent = '';
        var zhy_qid = parseInt(document.getElementById('zhy_formQuestionId').value, 10);
        var zhy_content = document.getElementById('zhy_formContent').value.trim();
        if (!zhy_qid || zhy_qid <= 0) { zhy_msgEl.textContent = '请填写有效的问题 ID'; return; }
        if (zhy_content.length < 2 || zhy_content.length > 5000) { zhy_msgEl.textContent = '回答内容须为 2~5000 字'; return; }
        var zhy_body = { zhy_content: zhy_content, zhy_question_id: zhy_qid };
        zhy_request(zhy_adminApi + '/answer' + (zhy_editId === 0 ? '' : '/' + zhy_editId), zhy_editId === 0 ? 'POST' : 'PUT', zhy_body)
            .then(function (j) {
                if (j.code !== 0) { zhy_msgEl.textContent = j.msg || '保存失败'; return; }
                zhy_toast(j.msg || '保存成功');
                zhy_closeModal('zhy_answerModal');
                zhy_loadList();
            });
    });
})();
