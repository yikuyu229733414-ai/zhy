// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 14:36:21  模型：MiMo-V2.6-Pro  功能：MySQL 连接池配置（凭据从 backend/.env 读取，不在代码硬编码）
const zhy_path = require('path');
require('dotenv').config({ path: zhy_path.join(__dirname, '..', '.env') });

const zhy_mysql = require('mysql2/promise');

// 连接池：库名默认 zhy_zhihu，utf8mb4 支持中文与 emoji
const zhy_pool = zhy_mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'zhy_zhihu',
    waitForConnections: true,
    connectionLimit: 10,
    charset: 'utf8mb4',
    allowPublicKeyRetrieval: true
});

module.exports = zhy_pool;
