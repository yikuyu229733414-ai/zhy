// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 14:36:21  模型：MiMo-V2.6-Pro  功能：互动路由（评论/回答/点赞/收藏），挂载于 /api/zhy
const zhy_express = require('express');
const zhy_router = zhy_express.Router();
const zhy_ctrl = require('../controllers/zhy_interactController');
const zhy_userCtrl = require('../controllers/zhy_userController');

zhy_router.get('/comment/list', zhy_ctrl.zhy_commentList);
zhy_router.post('/answer', zhy_userCtrl.zhy_auth, zhy_ctrl.zhy_postAnswer);
zhy_router.post('/comment', zhy_userCtrl.zhy_auth, zhy_ctrl.zhy_postComment);
zhy_router.post('/vote', zhy_userCtrl.zhy_auth, zhy_ctrl.zhy_postVote);
zhy_router.post('/favorite', zhy_userCtrl.zhy_auth, zhy_ctrl.zhy_postFavorite);

module.exports = zhy_router;
