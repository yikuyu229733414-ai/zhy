// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 17:22:10  模型：MiMo-V2.6-Pro  功能：后台管理路由（仪表盘统计 + 用户/问题/回答 CRUD），全部经 zhy_adminAuth 鉴权拦截，挂载于 /api/zhy/admin
const zhy_express = require('express');
const zhy_router = zhy_express.Router();
const zhy_ctrl = require('../controllers/zhy_adminController');

// 所有后台接口先过管理员鉴权（token + role==='admin'，否则 401/403）
zhy_router.use(zhy_ctrl.zhy_adminAuth);

// 仪表盘统计
zhy_router.get('/stats', zhy_ctrl.zhy_stats);

// 用户管理
zhy_router.get('/user/list', zhy_ctrl.zhy_userList);
zhy_router.post('/user', zhy_ctrl.zhy_userCreate);
zhy_router.put('/user/:id', zhy_ctrl.zhy_userUpdate);
zhy_router.delete('/user/:id', zhy_ctrl.zhy_userDelete);

// 问题管理
zhy_router.get('/question/list', zhy_ctrl.zhy_questionList);
zhy_router.post('/question', zhy_ctrl.zhy_questionCreate);
zhy_router.put('/question/:id', zhy_ctrl.zhy_questionUpdate);
zhy_router.delete('/question/:id', zhy_ctrl.zhy_questionDelete);

// 回答管理
zhy_router.get('/answer/list', zhy_ctrl.zhy_answerList);
zhy_router.post('/answer', zhy_ctrl.zhy_answerCreate);
zhy_router.put('/answer/:id', zhy_ctrl.zhy_answerUpdate);
zhy_router.delete('/answer/:id', zhy_ctrl.zhy_answerDelete);

module.exports = zhy_router;
