// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 17:36:00  模型：MiMo-V2.6-Pro  功能：admin 仪表盘交互（统计数字滚动动画 / canvas 话题分布柱状图动画 / 最近提问列表）
(function () {
    'use strict';

    // 鉴权拦截：仅 admin 可见
    zhy_adminGuard(function () {
        zhy_request(zhy_adminApi + '/stats', 'GET').then(function (j) {
            if (j.code !== 0) { zhy_toast(j.msg || '统计加载失败', true); return; }
            var zhy_d = j.data || {};
            zhy_countUp('zhy_statUser', zhy_d.zhy_userCount || 0);
            zhy_countUp('zhy_statQuestion', zhy_d.zhy_questionCount || 0);
            zhy_countUp('zhy_statAnswer', zhy_d.zhy_answerCount || 0);
            zhy_countUp('zhy_statComment', zhy_d.zhy_commentCount || 0);
            zhy_drawTopicChart(zhy_d.zhy_topicDist || []);
            zhy_renderRecent(zhy_d.zhy_recent || []);
        });
    });

    // ===== 数字滚动动画（JS效果） =====
    function zhy_countUp(zhy_id, zhy_target) {
        var zhy_el = document.getElementById(zhy_id);
        if (!zhy_el) { return; }
        var zhy_start = null, zhy_dur = 900;
        function zhy_step(zhy_ts) {
            if (!zhy_start) { zhy_start = zhy_ts; }
            var zhy_p = Math.min(1, (zhy_ts - zhy_start) / zhy_dur);
            var zhy_eased = 1 - Math.pow(1 - zhy_p, 3); // ease-out cubic
            zhy_el.textContent = Math.round(zhy_target * zhy_eased);
            if (zhy_p < 1) { requestAnimationFrame(zhy_step); }
        }
        requestAnimationFrame(zhy_step);
    }

    // ===== canvas 话题分布柱状图（JS效果：动画） =====
    function zhy_drawTopicChart(zhy_data) {
        var zhy_cv = document.getElementById('zhy_topicChart');
        if (!zhy_cv || !zhy_cv.getContext) { return; }
        var zhy_ctx = zhy_cv.getContext('2d');
        var zhy_w = zhy_cv.width, zhy_h = zhy_cv.height;
        var zhy_padL = 44, zhy_padR = 16, zhy_padT = 20, zhy_padB = 46;
        var zhy_chartW = zhy_w - zhy_padL - zhy_padR;
        var zhy_chartH = zhy_h - zhy_padT - zhy_padB;
        var zhy_max = Math.max(1, ...zhy_data.map(function (x) { return x.zhy_count; }));
        var zhy_n = Math.max(1, zhy_data.length);
        var zhy_slot = zhy_chartW / zhy_n;
        var zhy_barW = Math.min(52, zhy_slot * 0.55);

        function zhy_render(zhy_prog) {
            zhy_ctx.clearRect(0, 0, zhy_w, zhy_h);
            // 网格线 + Y 轴刻度
            zhy_ctx.font = '12px Microsoft YaHei';
            zhy_ctx.textAlign = 'right';
            zhy_ctx.textBaseline = 'middle';
            for (var zhy_i = 0; zhy_i <= 4; zhy_i++) {
                var zhy_y = zhy_padT + zhy_chartH - (zhy_chartH / 4) * zhy_i;
                zhy_ctx.strokeStyle = '#e2e8f0';
                zhy_ctx.lineWidth = 1;
                zhy_ctx.beginPath();
                zhy_ctx.moveTo(zhy_padL, zhy_y);
                zhy_ctx.lineTo(zhy_w - zhy_padR, zhy_y);
                zhy_ctx.stroke();
                zhy_ctx.fillStyle = '#94a3b8';
                zhy_ctx.fillText(String(Math.round(zhy_max / 4 * zhy_i)), zhy_padL - 8, zhy_y);
            }
            // 柱子（高度按动画进度增长）
            zhy_data.forEach(function (zhy_item, zhy_idx) {
                var zhy_x = zhy_padL + zhy_slot * zhy_idx + (zhy_slot - zhy_barW) / 2;
                var zhy_fullH = (zhy_item.zhy_count / zhy_max) * zhy_chartH;
                var zhy_hNow = zhy_fullH * zhy_prog;
                var zhy_y = zhy_padT + zhy_chartH - zhy_hNow;
                // 渐变柱
                var zhy_grad = zhy_ctx.createLinearGradient(0, zhy_y, 0, zhy_padT + zhy_chartH);
                zhy_grad.addColorStop(0, '#3b82f6');
                zhy_grad.addColorStop(1, '#38bdf8');
                zhy_ctx.fillStyle = zhy_grad;
                zhy_ctx.beginPath();
                if (zhy_ctx.roundRect) { zhy_ctx.roundRect(zhy_x, zhy_y, zhy_barW, Math.max(0, zhy_hNow), [6, 6, 0, 0]); }
                else { zhy_ctx.rect(zhy_x, zhy_y, zhy_barW, Math.max(0, zhy_hNow)); }
                zhy_ctx.fill();
                // 数值
                if (zhy_prog > 0.98) {
                    zhy_ctx.fillStyle = '#1e293b';
                    zhy_ctx.textAlign = 'center';
                    zhy_ctx.fillText(String(zhy_item.zhy_count), zhy_x + zhy_barW / 2, zhy_y - 8);
                }
                // X 轴标签
                zhy_ctx.fillStyle = '#64748b';
                zhy_ctx.textAlign = 'center';
                zhy_ctx.fillText(String(zhy_item.zhy_name), zhy_x + zhy_barW / 2, zhy_padT + zhy_chartH + 18);
            });
        }

        var zhy_t0 = null;
        function zhy_ani(zhy_ts) {
            if (!zhy_t0) { zhy_t0 = zhy_ts; }
            var zhy_p = Math.min(1, (zhy_ts - zhy_t0) / 1100);
            zhy_render(1 - Math.pow(1 - zhy_p, 3));
            if (zhy_p < 1) { requestAnimationFrame(zhy_ani); }
        }
        if (zhy_data.length === 0) {
            zhy_ctx.fillStyle = '#94a3b8';
            zhy_ctx.font = '14px Microsoft YaHei';
            zhy_ctx.textAlign = 'center';
            zhy_ctx.fillText('暂无话题数据', zhy_w / 2, zhy_h / 2);
            return;
        }
        requestAnimationFrame(zhy_ani);
    }

    // ===== 最近提问表格 =====
    function zhy_renderRecent(zhy_list) {
        var zhy_body = document.getElementById('zhy_recentBody');
        if (!zhy_list.length) {
            zhy_body.innerHTML = '<tr><td colspan="3"><div class="zhy_empty">暂无提问</div></td></tr>';
            return;
        }
        zhy_body.innerHTML = zhy_list.map(function (zhy_q) {
            return '<tr>' +
                '<td><a class="zhy_cell-title" href="../detail.html?id=' + zhy_q.id + '" target="_blank" title="' + zhy_q.title + '">' + zhy_q.title + '</a></td>' +
                '<td>' + (zhy_q.author_name || '—') + '</td>' +
                '<td>' + (zhy_q.views || 0) + '</td>' +
                '</tr>';
        }).join('');
    }
})();
