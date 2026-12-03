// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 14:36:21  模型：MiMo-V2.6-Pro  功能：用户路由（验证码/注册/登录/当前用户/退出/我的内容），挂载于 /api/zhy/user
const zhy_express = require('express');
const zhy_router = zhy_express.Router();
const zhy_ctrl = require('../controllers/zhy_userController');

zhy_router.get('/captcha', zhy_ctrl.zhy_captcha);
zhy_router.post('/register', zhy_ctrl.zhy_register);
zhy_router.post('/login', zhy_ctrl.zhy_login);
zhy_router.get('/me', zhy_ctrl.zhy_auth, zhy_ctrl.zhy_me);
zhy_router.post('/logout', zhy_ctrl.zhy_logout);
zhy_router.get('/my/questions', zhy_ctrl.zhy_auth, zhy_ctrl.zhy_myQuestions);
zhy_router.get('/my/answers', zhy_ctrl.zhy_auth, zhy_ctrl.zhy_myAnswers);

module.exports = zhy_router;
