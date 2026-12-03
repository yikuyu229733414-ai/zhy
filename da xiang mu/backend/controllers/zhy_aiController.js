// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 17:11:41  模型：MiMo-V2.6-Pro  功能：AI 控制器（大模型智能摘要，调用硅基流动 SiliconFlow 接口，密钥仅存于服务端 .env）
const zhy_ok = function (zhy_res, zhy_msg, zhy_data) { zhy_res.json({ code: 0, msg: zhy_msg, data: zhy_data }); };
const zhy_fail = function (zhy_res, zhy_code, zhy_msg) { zhy_res.json({ code: zhy_code, msg: zhy_msg, data: null }); };

// POST /api/zhy/ai/summary —— AI 智能摘要 body: { zhy_text }
exports.zhy_summary = async function (zhy_req, zhy_res) {
    try {
        const zhy_text = ((zhy_req.body || {}).zhy_text || '').trim();
        if (!zhy_text) { return zhy_fail(zhy_res, 1, '请填写需要生成摘要的内容'); }
        if (zhy_text.length > 5000) { return zhy_fail(zhy_res, 1, '内容不能超过 5000 字'); }
        const zhy_key = process.env.LLM_API_KEY;
        const zhy_base = process.env.LLM_BASE_URL || 'https://api.siliconflow.cn/v1';
        const zhy_model = process.env.LLM_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';
        if (!zhy_key) { return zhy_fail(zhy_res, 1, '未配置大模型密钥（LLM_API_KEY），请在 backend/.env 中设置'); }

        // 调用大模型（60 秒超时保护）
        const zhy_ctrl = new AbortController();
        const zhy_timer = setTimeout(function () { zhy_ctrl.abort(); }, 60000);
        let zhy_llmRes;
        try {
            zhy_llmRes = await fetch(zhy_base + '/chat/completions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + zhy_key },
                signal: zhy_ctrl.signal,
                body: JSON.stringify({
                    model: zhy_model,
                    messages: [
                        { role: 'system', content: '你是知乎风格的中文内容摘要助手，输出简洁、准确、自然的中文摘要。' },
                        { role: 'user', content: '请为以下内容生成 3~5 句简洁摘要，直接输出摘要文本，不要任何前缀或标题：\n\n' + zhy_text }
                    ],
                    temperature: 0.7,
                    max_tokens: 500,
                    stream: false
                })
            });
        } finally { clearTimeout(zhy_timer); }

        if (!zhy_llmRes.ok) {
            const zhy_errBody = await zhy_llmRes.text().catch(function () { return ''; });
            return zhy_fail(zhy_res, 1, '大模型服务调用失败（HTTP ' + zhy_llmRes.status + '）：' + zhy_errBody.slice(0, 200));
        }
        const zhy_llmJson = await zhy_llmRes.json();
        const zhy_summary = zhy_llmJson.choices && zhy_llmJson.choices[0] && zhy_llmJson.choices[0].message
            ? String(zhy_llmJson.choices[0].message.content || '').trim() : '';
        if (!zhy_summary) { return zhy_fail(zhy_res, 1, '大模型未返回有效内容'); }
        zhy_ok(zhy_res, '摘要生成成功', { zhy_summary: zhy_summary, zhy_model: zhy_model });
    } catch (zhy_err) {
        if (zhy_err.name === 'AbortError') { return zhy_fail(zhy_res, 1, '大模型响应超时，请稍后重试'); }
        zhy_fail(zhy_res, 1, '摘要生成失败：' + zhy_err.message);
    }
};
