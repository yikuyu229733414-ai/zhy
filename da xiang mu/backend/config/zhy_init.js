// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-03 14:36:21  模型：MiMo-V2.6-Pro  功能：幂等建库建表 + 灌入知乎示例数据（话题/用户/问题/回答/评论）
const zhy_path = require('path');
require('dotenv').config({ path: zhy_path.join(__dirname, '..', '.env') });
const zhy_crypto = require('crypto');
const zhy_mysql = require('mysql2/promise');
const zhy_pool = require('./zhy_db');

const zhy_dbName = process.env.DB_NAME || 'zhy_zhihu';
const zhy_salt = 'zhy_2026_salt';

// 密码加密：sha256(盐 + 明文) 后入库，数据库不存明文（高阶功能）
function zhy_hashPassword(zhy_pw) {
    return zhy_crypto.createHash('sha256').update(zhy_salt + zhy_pw).digest('hex');
}

// 1) 确保数据库存在（先连服务器、不指定库，再 CREATE DATABASE）
async function zhy_ensureDatabase() {
    const zhy_conn = await zhy_mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        charset: 'utf8mb4',
        allowPublicKeyRetrieval: true
    });
    await zhy_conn.query('CREATE DATABASE IF NOT EXISTS `' + zhy_dbName + '` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    await zhy_conn.end();
}

// 2) 建表（幂等）
const zhy_tables = [
    'CREATE TABLE IF NOT EXISTS zhy_user (' +
    '  id INT AUTO_INCREMENT PRIMARY KEY,' +
    '  username VARCHAR(50) NOT NULL UNIQUE,' +
    '  password VARCHAR(64) NOT NULL,' +
    '  nickname VARCHAR(50) NOT NULL DEFAULT "",' +
    '  avatar VARCHAR(255) NOT NULL DEFAULT "",' +
    '  bio VARCHAR(255) NOT NULL DEFAULT "",' +
    '  gender VARCHAR(10) NOT NULL DEFAULT "",' +
    '  role VARCHAR(10) NOT NULL DEFAULT "user",' +
    '  token VARCHAR(64) NOT NULL DEFAULT "",' +
    '  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP' +
    ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci',

    'CREATE TABLE IF NOT EXISTS zhy_topic (' +
    '  id INT AUTO_INCREMENT PRIMARY KEY,' +
    '  name VARCHAR(50) NOT NULL,' +
    '  description VARCHAR(255) NOT NULL DEFAULT "",' +
    '  icon VARCHAR(50) NOT NULL DEFAULT "",' +
    '  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP' +
    ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci',

    'CREATE TABLE IF NOT EXISTS zhy_question (' +
    '  id INT AUTO_INCREMENT PRIMARY KEY,' +
    '  title VARCHAR(200) NOT NULL,' +
    '  content TEXT,' +
    '  topic_id INT NOT NULL DEFAULT 0,' +
    '  author_id INT NOT NULL DEFAULT 0,' +
    '  views INT NOT NULL DEFAULT 0,' +
    '  votes INT NOT NULL DEFAULT 0,' +
    '  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,' +
    '  INDEX zhy_idx_topic (topic_id),' +
    '  INDEX zhy_idx_author (author_id),' +
    '  INDEX zhy_idx_created (created_at)' +
    ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci',

    'CREATE TABLE IF NOT EXISTS zhy_answer (' +
    '  id INT AUTO_INCREMENT PRIMARY KEY,' +
    '  question_id INT NOT NULL,' +
    '  content TEXT,' +
    '  author_id INT NOT NULL DEFAULT 0,' +
    '  votes INT NOT NULL DEFAULT 0,' +
    '  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,' +
    '  INDEX zhy_idx_question (question_id)' +
    ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci',

    'CREATE TABLE IF NOT EXISTS zhy_comment (' +
    '  id INT AUTO_INCREMENT PRIMARY KEY,' +
    '  answer_id INT NOT NULL,' +
    '  content VARCHAR(500) NOT NULL,' +
    '  author_id INT NOT NULL DEFAULT 0,' +
    '  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,' +
    '  INDEX zhy_idx_answer (answer_id)' +
    ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci',

    'CREATE TABLE IF NOT EXISTS zhy_vote (' +
    '  id INT AUTO_INCREMENT PRIMARY KEY,' +
    '  user_id INT NOT NULL,' +
    '  target_type VARCHAR(10) NOT NULL,' +
    '  target_id INT NOT NULL,' +
    '  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,' +
    '  UNIQUE KEY zhy_uk_vote (user_id, target_type, target_id)' +
    ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci',

    'CREATE TABLE IF NOT EXISTS zhy_favorite (' +
    '  id INT AUTO_INCREMENT PRIMARY KEY,' +
    '  user_id INT NOT NULL,' +
    '  target_type VARCHAR(10) NOT NULL,' +
    '  target_id INT NOT NULL,' +
    '  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,' +
    '  UNIQUE KEY zhy_uk_fav (user_id, target_type, target_id)' +
    ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
];
async function zhy_ensureTables() {
    for (const zhy_sql of zhy_tables) { await zhy_pool.query(zhy_sql); }
}

// 3) 种子数据（仅当 zhy_question 为空时灌入，幂等）
async function zhy_seed() {
    const [zhy_cnt] = await zhy_pool.query('SELECT COUNT(*) AS zhy_n FROM zhy_question');
    if (zhy_cnt[0].zhy_n > 0) { return; }

    // 话题
    const zhy_topics = [
        ['互联网', '互联网产品、运营与行业观察', 'zhy_icon_internet'],
        ['科技', '前沿科技、AI 与数码趋势', 'zhy_icon_tech'],
        ['职场', '求职、面试与职业发展', 'zhy_icon_work'],
        ['生活', '生活方式、健康与日常', 'zhy_icon_life'],
        ['教育', '学习方法、考试与自我提升', 'zhy_icon_edu'],
        ['金融', '理财、投资与经济观察', 'zhy_icon_finance'],
        ['数码', '手机、电脑与智能硬件', 'zhy_icon_digital'],
        ['健康', '医学常识、运动与心理', 'zhy_icon_health']
    ];
    for (const zhy_t of zhy_topics) {
        await zhy_pool.query('INSERT INTO zhy_topic (name, description, icon) VALUES (?, ?, ?)', zhy_t);
    }

    // 用户（含管理员 admin / 123456）
    const zhy_users = [
        ['admin', '123456', '超级管理员', 'avatar_admin.jpg', '知乎管理员', '保密', 'admin'],
        ['zhanghaoyang', '123456', '张浩扬', 'avatar_01.jpg', '全栈学习者，热爱前端与 AI', '男', 'user'],
        ['liming', '123456', '李明', 'avatar_02.jpg', '互联网产品经理', '男', 'user'],
        ['wangfang', '123456', '王芳', 'avatar_03.jpg', '关注健康与生活方式', '女', 'user'],
        ['chenjing', '123456', '陈静', 'avatar_04.jpg', '教育行业从业者', '女', 'user'],
        ['zhaolei', '123456', '赵磊', 'avatar_05.jpg', '数码爱好者', '男', 'user']
    ];
    for (const zhy_u of zhy_users) {
        await zhy_pool.query(
            'INSERT INTO zhy_user (username, password, nickname, avatar, bio, gender, role) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [zhy_u[0], zhy_hashPassword(zhy_u[1]), zhy_u[2], zhy_u[3], zhy_u[4], zhy_u[5], zhy_u[6]]
        );
    }

    // 问题（作者 id 1~6，话题 id 1~8）
    const zhy_questions = [
        ['如何评价国产大模型在多模态方向上的最新进展？', '最近多家公司发布了多模态大模型，文本、图像、语音全面打通。想听听大家对技术路线和落地前景的看法。', 2, 2, 28640, 512, '2026-11-22 09:15:00'],
        ['长期熬夜对身体到底有多大危害？', '身边很多朋友习惯晚睡，想了解熬夜对身体各系统的具体影响，以及是否有科学的补救方法。', 8, 4, 17650, 388, '2026-11-21 08:20:00'],
        ['刚毕业进入互联网大厂，如何快速适应职场节奏？', '应届生入职不久，感觉节奏很快、信息量大，想请教如何高效上手、少踩坑。', 3, 2, 24310, 461, '2026-11-20 14:05:00'],
        ['有哪些值得推荐的 Python 学习路径？', '零基础想系统学 Python，希望有循序渐进的路线和练习建议。', 5, 5, 15820, 296, '2026-11-19 11:40:00'],
        ['普通人应该如何做好个人理财规划？', '收入不算高，想学会合理分配、稳健理财，避免踩坑。', 6, 3, 21350, 402, '2026-11-20 08:40:00'],
        ['为什么现在越来越多人选择远程办公？', '远程办公越来越普遍，想了解它的优缺点以及如何保证效率。', 1, 3, 12980, 233, '2026-11-18 16:30:00'],
        ['iPhone 和安卓旗舰到底该怎么选？', '预算充足，纠结于生态、拍照、系统体验，想听听长期使用的真实感受。', 7, 6, 19420, 351, '2026-11-17 20:10:00'],
        ['如何高效地读完一本专业书籍？', '经常读不完或读了就忘，想请教高效阅读和笔记的方法。', 5, 5, 11260, 205, '2026-11-16 09:55:00'],
        ['年轻人第一份工作应该看重薪资还是成长？', '手上有两个 offer，一个薪资高但成长一般，一个平台好但薪资低，很纠结。', 3, 2, 26780, 488, '2026-11-22 19:45:00'],
        ['有哪些提升幸福感的生活小习惯？', '想在忙碌的生活中保持好状态，大家有哪些低成本但有效的小习惯？', 4, 4, 14320, 276, '2026-11-15 07:35:00'],
        ['人工智能会取代哪些岗位？又会创造哪些新岗位？', 'AI 发展很快，担心职业前景，想理性分析哪些工作受影响、哪些会新增。', 2, 3, 23150, 437, '2026-11-21 21:15:00'],
        ['有哪些性价比高的降噪耳机推荐？', '通勤和办公都需要，预算 1000 元以内，关注降噪、佩戴和续航。', 7, 6, 16580, 318, '2026-11-14 13:25:00']
    ];
    for (const zhy_q of zhy_questions) {
        await zhy_pool.query(
            'INSERT INTO zhy_question (title, content, topic_id, author_id, views, votes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
            zhy_q
        );
    }

    // 回答
    const zhy_answers = [
        [1, '多模态的核心是把文本、图像、语音映射到统一语义空间。国产模型在工程落地和中文理解上有优势，未来比拼的是数据质量与场景闭环。', 2, 328, '2026-11-22 10:20:00'],
        [1, '从应用看，客服、内容生成、教育是最先落地的方向。真正的壁垒在私有数据和行业 know-how。', 3, 216, '2026-11-22 11:05:00'],
        [2, '熬夜会打乱生物钟，影响免疫力、内分泌和心血管。补觉只能部分缓解，规律作息才是根本。', 4, 402, '2026-11-21 09:30:00'],
        [2, '建议固定起床时间、睡前一小时远离屏幕、白天多晒太阳，必要时就医排查。', 5, 188, '2026-11-21 10:15:00'],
        [3, '主动对齐目标、写好周报、遇到问题先带着方案提问，是新人快速建立信任的三个关键。', 2, 356, '2026-11-20 15:10:00'],
        [3, '多做复盘、找一位 mentor、把大任务拆成小里程碑，能显著降低焦虑。', 6, 142, '2026-11-20 16:20:00'],
        [4, '先打牢语法基础，再做小项目，配合刷题。推荐路线：基础语法 → 数据结构 → Web/数据分析方向。', 5, 274, '2026-11-19 12:30:00'],
        [5, '先记账搞清现金流，留出 3~6 个月应急金，再用指数基金做长期定投，远离高杠杆。', 3, 318, '2026-11-20 09:50:00'],
        [6, '远程省通勤、时间更灵活，但沟通成本高。关键是异步协作规范和清晰的文档。', 3, 176, '2026-11-18 17:25:00'],
        [7, '看重生态就 iPhone，看重自由度和性价比就安卓旗舰。长期体验差别没想象中大。', 6, 244, '2026-11-17 21:15:00'],
        [9, '第一份工作更该看成长和平台，前几年是能力复利期，薪资差距以后很容易追平。', 2, 388, '2026-11-22 20:40:00'],
        [11, 'AI 会替代重复性执行岗位，但会创造提示词工程、AI 训练、模型运维等新岗位。人的判断力依然稀缺。', 3, 298, '2026-11-21 22:05:00']
    ];
    for (const zhy_a of zhy_answers) {
        await zhy_pool.query(
            'INSERT INTO zhy_answer (question_id, content, author_id, votes, created_at) VALUES (?, ?, ?, ?, ?)',
            zhy_a
        );
    }

    // 评论
    const zhy_comments = [
        [1, '分析得很到位，特别是数据质量那部分。', 4, '2026-11-22 11:20:00'],
        [3, '熬夜危害确实被低估了，感谢科普。', 2, '2026-11-21 10:40:00'],
        [5, '带着方案提问这点很实用，学到了。', 6, '2026-11-20 16:35:00'],
        [7, '请问有具体的学习资源推荐吗？', 2, '2026-11-19 13:15:00'],
        [8, '记账 + 定投确实是普通人最稳的路径。', 5, '2026-11-20 10:25:00'],
        [11, '同意，能力复利比起步薪资重要。', 3, '2026-11-22 21:10:00']
    ];
    for (const zhy_c of zhy_comments) {
        await zhy_pool.query(
            'INSERT INTO zhy_comment (answer_id, content, author_id, created_at) VALUES (?, ?, ?, ?)',
            zhy_c
        );
    }

    console.log('【zhy 数据库】示例数据灌入完成：话题 8、用户 6、问题 12、回答 12、评论 6');
}

// 入口：启动时幂等建库建表 + 灌种子
async function zhy_init() {
    await zhy_ensureDatabase();
    await zhy_ensureTables();
    await zhy_seed();
}

module.exports = { zhy_init, zhy_hashPassword };
