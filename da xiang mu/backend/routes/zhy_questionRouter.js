// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 14:36:21  模型：MiMo-V2.6-Pro  功能：问题相关路由（列表/详情/搜索/话题/回答），挂载于 /api/zhy
const zhy_express = require('express');
const zhy_router = zhy_express.Router();
const zhy_ctrl = require('../controllers/zhy_questionController');
const zhy_userCtrl = require('../controllers/zhy_userController');

// 主数据：列表 / 详情 / 搜索（必做接口）
zhy_router.get('/question/list', zhy_ctrl.zhy_list);
zhy_router.get('/question/detail/:id', zhy_ctrl.zhy_detail);
zhy_router.get('/search', zhy_ctrl.zhy_search);
// 发布问题（需登录鉴权）
zhy_router.post('/question', zhy_userCtrl.zhy_auth, zhy_ctrl.zhy_postQuestion);
// 支撑接口
zhy_router.get('/topic/list', zhy_ctrl.zhy_topicList);
zhy_router.get('/answer/list', zhy_ctrl.zhy_answerList);

module.exports = zhy_router;
