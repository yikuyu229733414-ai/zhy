// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 14:36:21  模型：MiMo-V2.6-Pro  功能：后端入口（Express，端口 8303，静态托管 frontend/，接口统一 /api/zhy 前缀）
const zhy_path = require('path');
require('dotenv').config({ path: zhy_path.join(__dirname, '.env') });
const zhy_express = require('express');
const zhy_cors = require('cors');
const { zhy_init } = require('./config/zhy_init');
const zhy_questionRouter = require('./routes/zhy_questionRouter');
const zhy_userRouter = require('./routes/zhy_userRouter');
const zhy_interactRouter = require('./routes/zhy_interactRouter');
const zhy_aiRouter = require('./routes/zhy_aiRouter');
const zhy_adminRouter = require('./routes/zhy_adminRouter');

const zhy_app = zhy_express();
const zhy_PORT = process.env.PORT || 8303;

// 跨域 + body 解析 + 静态前端
zhy_app.use(zhy_cors());
zhy_app.use(zhy_express.json());
zhy_app.use(zhy_express.urlencoded({ extended: true }));
zhy_app.use(zhy_express.static(zhy_path.join(__dirname, '..', 'frontend')));

// 接口前缀 /api/zhy
zhy_app.use('/api/zhy', zhy_questionRouter);
zhy_app.use('/api/zhy', zhy_interactRouter);
zhy_app.use('/api/zhy', zhy_aiRouter);
zhy_app.use('/api/zhy/user', zhy_userRouter);
zhy_app.use('/api/zhy/admin', zhy_adminRouter);

// 统一 404（JSON）
zhy_app.use(function (zhy_req, zhy_res) {
    zhy_res.status(404).json({ code: 404, msg: '接口不存在：' + zhy_req.method + ' ' + zhy_req.originalUrl, data: null });
});

// 启动：先幂等建库建表 + 灌种子，再监听
zhy_init().then(function () {
    zhy_app.listen(zhy_PORT, function () {
        console.log('【知乎模仿】后端已启动：http://localhost:' + zhy_PORT);
        console.log('【知乎模仿】静态前端目录：' + zhy_path.join(__dirname, '..', 'frontend'));
        console.log('【知乎模仿】数据库初始化完成（建库建表 + 示例数据）');
    });
}).catch(function (zhy_err) {
    console.error('【知乎模仿】数据库初始化失败：' + zhy_err.message);
    process.exit(1);
});
