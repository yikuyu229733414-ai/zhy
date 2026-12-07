// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 17:44:00  模型：MiMo-V2.6-Pro  功能：admin 问题管理交互（搜索 / 分页 / 弹窗新增编辑 / 删除确认级联）
(function () {
    'use strict';
    var zhy_page = 1, zhy_size = 10, zhy_keyword = '', zhy_editId = 0, zhy_topicMap = {};

    zhy_adminGuard(function () {
        // 先加载话题下拉，再加载列表
        fetch('/api/zhy/topic/list').then(function (r) { return r.json(); }).then(function (j) {
            var zhy_topics = (j.data && j.data.zhy_list) || [];
            zhy_topics.forEach(function (t) { zhy_topicMap[t.id] = t.name; });
            document.getElementById('zhy_formTopic').innerHTML =
                '<option value="">请选择话题</option>' +
                zhy_topics.map(function (t) { return '<option value="' + t.id + '">' + t.name + '</option>'; }).join('');
            zhy_loadList();
        }).catch(function () { zhy_loadList(); });
    });

    // ===== 列表加载 =====
    function zhy_loadList() {
        document.getElementById('zhy_tableBody').innerHTML = '<tr><td colspan="9"><div class="zhy_loading">加载中……</div></td></tr>';
        zhy_request(zhy_adminApi + '/question/list?keyword=' + encodeURIComponent(zhy_keyword) + '&zhy_page=' + zhy_page + '&zhy_size=' + zhy_size, 'GET')
            .then(function (j) {
                if (j.code !== 0) { zhy_toast(j.msg || '查询失败', true); return; }
                var zhy_d = j.data, zhy_list = zhy_d.zhy_list || [];
                if (!zhy_list.length) {
                    document.getElementById('zhy_tableBody').innerHTML = '<tr><td colspan="9"><div class="zhy_empty">没有符合条件的问题</div></td></tr>';
                } else {
                    document.getElementById('zhy_tableBody').innerHTML = zhy_list.map(function (q) {
                        return '<tr>' +
                            '<td>' + q.id + '</td>' +
                            '<td><a class="zhy_cell-title" href="../detail.html?id=' + q.id + '" target="_blank" title="' + q.title + '">' + q.title + '</a>' +
                            '<span class="zhy_cell-text" title="' + (q.content || '') + '">' + (q.content || '（无描述）') + '</span></td>' +
                            '<td>' + (q.topic_name || '—') + '</td>' +
                            '<td>' + (q.author_name || '—') + '</td>' +
                            '<td>' + (q.views || 0) + '</td>' +
                            '<td>' + (q.votes || 0) + '</td>' +
                            '<td>' + (q.answer_count || 0) + '</td>' +
                            '<td>' + zhy_fmtTime(q.created_at) + '</td>' +
                            '<td><div class="zhy_cell-actions">' +
                            '<button class="zhy_btn zhy_btn-sm" data-edit="' + q.id + '">编辑</button>' +
                            '<button class="zhy_btn zhy_btn-danger zhy_btn-sm" data-del="' + q.id + '">删除</button>' +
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
                            var zhy_row = zhy_list.find(function (x) { return x.id === zhy_id; });
                            zhy_confirmBox('确定删除问题「' + zhy_row.title + '」吗？其下回答与评论将一并删除，不可恢复。').then(function (zhy_yes) {
                                if (!zhy_yes) { return; }
                                zhy_request(zhy_adminApi + '/question/' + zhy_id, 'DELETE').then(function (jj) {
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
        document.getElementById('zhy_modalTitle').textContent = '新增问题';
        document.getElementById('zhy_formTitle').value = '';
        document.getElementById('zhy_formContent').value = '';
        document.getElementById('zhy_formTopic').value = '';
        zhy_openModal('zhy_questionModal');
    }
    function zhy_openEdit(zhy_row) {
        if (!zhy_row) { return; }
        zhy_editId = zhy_row.id;
        document.getElementById('zhy_modalMsg').textContent = '';
        document.getElementById('zhy_modalTitle').textContent = '编辑问题（ID ' + zhy_row.id + '）';
        document.getElementById('zhy_formTitle').value = zhy_row.title || '';
        document.getElementById('zhy_formContent').value = zhy_row.content || '';
        document.getElementById('zhy_formTopic').value = zhy_row.topic_id || '';
        zhy_openModal('zhy_questionModal');
    }
    document.getElementById('zhy_addBtn').addEventListener('click', zhy_openCreate);
    document.getElementById('zhy_modalClose').addEventListener('click', function () { zhy_closeModal('zhy_questionModal'); });
    document.getElementById('zhy_modalCancel').addEventListener('click', function () { zhy_closeModal('zhy_questionModal'); });

    // ===== 保存 =====
    document.getElementById('zhy_modalSave').addEventListener('click', function () {
        var zhy_msgEl = document.getElementById('zhy_modalMsg');
        zhy_msgEl.textContent = '';
        var zhy_title = document.getElementById('zhy_formTitle').value.trim();
        var zhy_content = document.getElementById('zhy_formContent').value.trim();
        var zhy_topicId = document.getElementById('zhy_formTopic').value;
        if (zhy_title.length < 5 || zhy_title.length > 100) { zhy_msgEl.textContent = '标题长度须为 5~100 字'; return; }
        if (zhy_content.length > 2000) { zhy_msgEl.textContent = '描述不能超过 2000 字'; return; }
        if (!zhy_topicId) { zhy_msgEl.textContent = '请选择话题'; return; }
        var zhy_body = { zhy_title: zhy_title, zhy_content: zhy_content, zhy_topic_id: parseInt(zhy_topicId, 10) };
        zhy_request(zhy_adminApi + '/question' + (zhy_editId === 0 ? '' : '/' + zhy_editId), zhy_editId === 0 ? 'POST' : 'PUT', zhy_body)
            .then(function (j) {
                if (j.code !== 0) { zhy_msgEl.textContent = j.msg || '保存失败'; return; }
                zhy_toast(j.msg || '保存成功');
                zhy_closeModal('zhy_questionModal');
                zhy_loadList();
            });
    });
})();
