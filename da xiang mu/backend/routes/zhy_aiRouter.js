// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 17:11:41  模型：MiMo-V2.6-Pro  功能：AI 相关路由（智能摘要），挂载于 /api/zhy
const zhy_express = require('express');
const zhy_router = zhy_express.Router();
const zhy_ctrl = require('../controllers/zhy_aiController');

zhy_router.post('/ai/summary', zhy_ctrl.zhy_summary);

module.exports = zhy_router;
