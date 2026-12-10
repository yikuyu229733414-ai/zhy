# -*- coding: utf-8 -*-
# 姓名：张浩扬  学号：24001010302  建立时间：2026-12-10 14:05:00  模型：MiMo-V2.6-Pro
# 功能：生成《24001010302-张浩扬-项目演示指导书》(docx+PDF，覆盖指导书全部考分点，含手机版 2.4 节)
#       与《24001010302-张浩扬-视频录制操作指南》docx
import os
from docx import Document
from docx.shared import Pt
from docx.oxml.ns import qn
from docx.enum.text import WD_ALIGN_PARAGRAPH

BASE = r'D:\GAO JI WANG YE SHE JI\da xiang mu'


def make_doc():
    doc = Document()
    st = doc.styles['Normal']
    st.font.name = '宋体'
    st.font.size = Pt(11)
    st.element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')
    for h in ['Heading 1', 'Heading 2', 'Heading 3', 'Title']:
        s = doc.styles[h]
        s.font.name = '微软雅黑'
        s.element.rPr.rFonts.set(qn('w:eastAsia'), '微软雅黑')
    return doc


def cover(doc, title, sub, meta_lines):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run('\n\n' + title)
    r.font.size = Pt(28)
    r.font.bold = True
    r.font.name = '微软雅黑'
    r.element.rPr.rFonts.set(qn('w:eastAsia'), '微软雅黑')
    p2 = doc.add_paragraph()
    p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r2 = p2.add_run(sub)
    r2.font.size = Pt(14)
    for line in meta_lines:
        pl = doc.add_paragraph()
        pl.alignment = WD_ALIGN_PARAGRAPH.CENTER
        rl = pl.add_run(line)
        rl.font.size = Pt(13)
    doc.add_page_break()


def table(doc, headers, rows):
    t = doc.add_table(rows=1, cols=len(headers))
    t.style = 'Table Grid'
    for i, h in enumerate(headers):
        cell = t.rows[0].cells[i]
        cell.text = h
        for pr in cell.paragraphs:
            for run in pr.runs:
                run.font.bold = True
                run.font.size = Pt(10)
    for row in rows:
        cells = t.add_row().cells
        for i, v in enumerate(row):
            cells[i].text = str(v)
            for pr in cells[i].paragraphs:
                for run in pr.runs:
                    run.font.size = Pt(10)
    doc.add_paragraph()


# ================= 一、项目演示指导书 =================
doc = make_doc()
cover(doc, '知乎网站模仿 · 项目演示指导书', '高级网页设计I 期末大作业',
      ['姓名：张浩扬', '学号：24001010302', '技术栈：原生 HTML/CSS/JS + Node/Express + MySQL + HarmonyOS ArkTS', '2026 年 12 月'])

doc.add_heading('一、项目概述', level=1)
doc.add_paragraph('本项目是“知乎网站模仿”，包含 PC 网页端（9 个前台页面 + 5 个后台管理页面）、'
                  'Node/Express + MySQL 后端（30+ 个 RESTful 接口）、以及 HarmonyOS 移动端（DevEco Studio 工程，7 个页面），'
                  '并部署了 GitHub Pages 在线预览。以下按指导书考核点组织演示内容。')
table(doc, ['考核点', '本项目对应内容'], [
    ['系统运行', 'run.bat 一键启动后端，浏览器访问 localhost:8303（详见第二章）'],
    ['模拟手机版', 'DevEco Studio 鸿蒙工程 zhihu-mobile，7 页面（详见 2.4 节）'],
    ['二级页面', '列表/搜索/详情/提问/登录/注册/个人中心（详见第三章）'],
    ['三级页面及特色', 'AI 智能摘要、首页 1:1 复刻（细横幅广告/发想法框/问题流操作条/图文与广告板块）、话题筛选、分页加载等（详见第四章）'],
    ['CSS3+JS 动画', 'CSS3 过渡/动画 + 原生 JS 轮播/验证码/AI/canvas 图表（详见第五章）'],
    ['需求分析/流程/思路', '架构图、数据流程（详见第六章）'],
    ['数据库设计', '7 张 zhy_ 数据表（详见第七章）'],
    ['源码设计', '文件清单与命名规范（详见第八章）'],
    ['协作开发', 'git 提交记录 + GitHub 仓库/在线预览（详见第九章）'],
    ['界面要求', '本地素材、三端界面统一（详见第十章）'],
    ['团队分工', '详见第十一章'],
    ['项目测试', '测试用例表（详见第十二章）'],
])

doc.add_heading('二、系统运行演示', level=1)
doc.add_heading('2.1 启动后端', level=2)
doc.add_paragraph('1. 确认 MySQL 服务已启动（服务名 MySQL84）；\n'
                  '2. 双击 da xiang mu/run.bat；\n'
                  '3. 出现“Zhihu-Clone backend is starting... URL : http://localhost:8303”即成功；\n'
                  '4. 演示全程保持该窗口打开。')
doc.add_heading('2.2 访问 PC 网站', level=2)
doc.add_paragraph('浏览器打开 http://localhost:8303/index.html，首页为知乎原版 1:1 复刻布局'
                  '（细横幅广告、发想法框、问题流操作条、图文/广告板块、原版侧栏），问题流等数据来自 MySQL。')
doc.add_heading('2.3 GitHub Pages 在线预览', level=2)
doc.add_paragraph('网址：https://yikuyu229733414-ai.github.io/zhy/ —— 展示页面设计与动效；'
                  '数据与 AI 功能在本地演示（GitHub Pages 为纯静态托管，无法运行后端）。')
doc.add_heading('2.4 模拟手机版（DevEco Studio 鸿蒙移动端）', level=2)
doc.add_paragraph('工程位置：da xiang mu/zhihu-mobile（标准 ArkTS/ArkUI 工程，可用 DevEco Studio 直接打开）。')
table(doc, ['手机页面', '功能'], [
    ['Index 首页', '轮播图、话题筛选、问题流、登录态入口、底部 4 tab 导航'],
    ['Discover 发现', '话题筛选 + 问题列表 + 分页加载更多'],
    ['Search 搜索', '关键词搜索 + 结果列表'],
    ['Detail 详情', '赞同/收藏、AI 智能摘要、回答列表、写回答'],
    ['Ask 提问', '标题/内容/话题选择 + 表单校验'],
    ['Login 登录', '图形验证码（Web 渲染 SVG）、登录/注册切换、离线演示登录'],
    ['Profile 我的', '用户信息、我的提问/回答、退出登录'],
])
doc.add_paragraph('运行方式：DevEco Studio → File → Open → 选择 zhihu-mobile 文件夹 → 等待 hvigor 同步；'
                  'Previewer 预览任意页面，或点 ▶ Run 启动模拟器/真机（首次在 Project Structure → Signing 勾选自动签名）。')
doc.add_paragraph('数据连接：模拟器默认 10.0.2.2:8303 访问电脑后端（真机改为电脑局域网 IP，改 zhy_Api.ets 第 5 行）；'
                  '后端未连接时自动降级为内置离线演示数据，界面照常展示；演示账号 zhanghaoyang / 123456。')

doc.add_heading('三、二级页面演示', level=1)
table(doc, ['二级页面', '入口与演示动作'], [
    ['list.html 发现/话题', '首页导航“发现/话题” → 话题标签筛选问题列表'],
    ['search.html 搜索', '顶栏搜索框输入关键词 → 结果列表 + 关键字高亮'],
    ['detail.html 问题详情', '点击任意问题卡片 → 内容/回答/评论/赞同/收藏/写回答'],
    ['ask.html 提问', '顶栏“提问”按钮 → 表单校验 → 发布（需登录）'],
    ['login.html / register.html', 'SVG 图形验证码登录/注册'],
    ['profile.html 个人中心', '头像昵称 → 我的提问/回答/收藏 tab'],
])

doc.add_heading('四、三级页面与特色功能', level=1)
table(doc, ['特色功能', '说明'], [
    ['首页 1:1 复刻', '50px 原版顶栏、细横幅广告位、发想法框、扁平信息流、原版侧栏模块'],
    ['AI 智能摘要', '详情页紫色按钮，调用 DeepSeek 大模型（SiliconFlow），服务端代理保护密钥'],
    ['问题流操作条', '赞同分割按钮加减计数、评论/喜欢/收藏/分享高亮切换，原版格式'],
    ['图文板块', '图左文右图文卡片，hover 图片缩放'],
    ['广告板块', '大连东软信息学院品牌广告（AI 生成配图），信息流 + 侧栏白皮书卡'],
    ['话题筛选', '首页/发现按话题过滤问题流'],
    ['分页加载更多', '问题流懒加载分页'],
    ['大家都在搜', '热/新标排名 + 一键换一换（旋转反馈）'],
    ['表单校验', '提问/登录/注册 JS 实时校验提示'],
    ['SVG 图形验证码', '后端动态生成，防机器人注册'],
    ['搜索历史', 'localStorage 保存搜索历史'],
])
doc.add_paragraph('后台管理（admin）：admin/login.html 登录（admin / 123456）→ 仪表盘（统计卡 + canvas 柱状图）'
                  '→ 用户管理（增删改查）→ 问题管理 → 回答管理，全部对接真实数据库。')

doc.add_heading('五、CSS3 + JavaScript 动画效果', level=1)
table(doc, ['CSS3 效果', 'JavaScript 效果'], [
    ['细横幅广告渐隐缓缩放', '细横幅自动轮播/渐隐切换、发想法发布'],
    ['卡片 hover 上浮 + 阴影渐变', '赞同分割按钮加减计数、喜欢/收藏高亮切换'],
    ['按钮 hover 上浮 + 按下缩放', 'SVG 图形验证码生成与刷新'],
    ['入场渐隐上移动画', 'IntersectionObserver 滚动触发入场'],
    ['导航下划线滑动高亮', 'AI 摘要打字机式输出'],
    ['渐变背景（后台登录页）', 'canvas 柱状图（后台仪表盘）'],
    ['标签胶囊高亮切换', '换一换旋转、话题 tab 过滤、回到顶部、分页加载'],
])

doc.add_heading('六、需求分析、业务流程与设计思路', level=1)
doc.add_paragraph('设计思路：三层架构——\n'
                  '① 表现层：原生 HTML/CSS/JS 页面 + HarmonyOS ArkTS 页面；\n'
                  '② 业务层：Node/Express RESTful 接口（统一 {code,msg,data} 响应，token 鉴权）；\n'
                  '③ 数据层：MySQL（zhy_zhihu 库，7 张 zhy_ 表）。\n'
                  '数据流程：页面 fetch → 接口校验鉴权 → SQL 读写 → JSON 返回 → 页面 JS 渲染。')

doc.add_heading('七、数据库设计', level=1)
table(doc, ['数据表', '用途', '关键字段'], [
    ['zhy_user', '用户', 'username/password(sha256加盐)/token/role'],
    ['zhy_topic', '话题', 'name'],
    ['zhy_question', '问题', 'title/content/topic_id/author_id/views/votes'],
    ['zhy_answer', '回答', 'question_id/author_id/content/votes'],
    ['zhy_comment', '评论', 'answer_id/author_id/content'],
    ['zhy_vote', '赞同记录', 'target_type/target_id/user_id'],
    ['zhy_favorite', '收藏记录', 'target_type/target_id/user_id'],
])
doc.add_paragraph('关系：user 1—N question/answer/comment；question N—1 topic；question 1—N answer；answer 1—N comment；'
                  'vote/favorite 关联 user 与 question/answer。')

doc.add_heading('八、源码设计', level=1)
doc.add_paragraph('前端：frontend/（index、list、search、ask、ai、detail、login、register、profile + admin 5 页），'
                  'css/ 与 js/ 按页拆分，fonts/iconfont 图标字体；\n'
                  '后端：backend/（app.js + routes/ + controllers/ + config/）；\n'
                  '移动端：zhihu-mobile/（AppScope + entry，ArkTS 页面/组件/数据层）。')
table(doc, ['命名规范', '示例'], [
    ['CSS 类名/ID', 'zhy_topbar、zhy_q-item（zhy_ 前缀）'],
    ['JS 变量/函数', 'zhy_loadFeed、zhy_topicId（zhy_ 前缀）'],
    ['数据库表/字段', 'zhy_question、zhy_user（zhy_ 前缀）'],
    ['请求/响应字段', 'zhy_title、zhy_list（zhy_ 前缀）'],
    ['移动端 ArkTS', 'zhy_Api.ets、zhy_Index、zhy_request（zhy_ 前缀）'],
    ['文件注释', '姓名/学号/建立时间/模型/功能（每个文件首行）'],
])

doc.add_heading('九、协作开发', level=1)
doc.add_paragraph('git 版本管理：从环境搭建、页面开发、后台管理、run.bat 修复到鸿蒙移动端，'
                  '全程按功能提交并推送 GitHub。\n'
                  '仓库地址：github.com/yikuyu229733414-ai/zhy\n'
                  '在线预览：https://yikuyu229733414-ai.github.io/zhy/\n'
                  '演示时用 git log 展示提交历史（按功能演进）。')

doc.add_heading('十、界面要求', level=1)
doc.add_paragraph('素材来源：img/、images/、tu biao/ 为本地自制/课程素材，不使用外部 CDN 与图标库；'
                  '图标使用自建 iconfont 字体图标；首页按知乎原版 UI 一比一复刻布局'
                  '（50px 顶栏、细横幅广告位、扁平信息流、原版侧栏），广告与图文板块配图使用 AI 生成图片'
                  '（大连东软信息学院品牌广告）；PC 端与移动端统一蓝色主色 #0084FF、卡片式布局、'
                  '一致的字体与圆角风格。')

doc.add_heading('十一、团队分工', level=1)
doc.add_paragraph('独立完成：张浩扬（24001010302）——需求分析、页面设计、前后端开发、'
                  '数据库设计、鸿蒙移动端、测试与文档、视频录制讲解。')

doc.add_heading('十二、项目测试', level=1)
table(doc, ['测试项', '测试方法', '预期/结果'], [
    ['页面访问', '浏览器逐页打开', '9 前台 + 5 后台页面全部正常 ✓'],
    ['注册/登录', '真实注册登录流程', 'SVG 验证码校验、token 下发 ✓'],
    ['提问/回答/评论', '登录后发布内容', '写入数据库并即时展示 ✓'],
    ['赞同/收藏', '详情页点击动作', '计数更新、重复操作提示 ✓'],
    ['AI 摘要', '详情页生成摘要', 'DeepSeek 返回摘要 ✓'],
    ['话题筛选/分页', '首页/发现操作', '过滤与加载更多正常 ✓'],
    ['后台管理', 'admin 全流程操作', '统计图表/用户/问题/回答管理 ✓'],
    ['移动端', 'DevEco 预览/模拟器', '7 页面渲染、离线降级演示 ✓'],
    ['接口', '30+ 接口 smoke 测试', '统一响应结构、鉴权拦截 ✓'],
])

doc.add_paragraph('\n附：演示时建议顺序——系统启动 → 首页浏览 → 注册登录 → 提问 + AI 摘要 → '
                  '详情互动 → 后台管理 → 手机版（DevEco）→ 收尾总结。')

docx_path = os.path.join(BASE, '24001010302-张浩扬-项目演示指导书.docx')
doc.save(docx_path)
print('已生成:', docx_path)


# ================= 二、视频录制操作指南 =================
doc2 = make_doc()
cover(doc2, '项目演示视频 · 录制操作指南', '高级网页设计I 期末大作业',
      ['姓名：张浩扬', '学号：24001010302', '2026 年 12 月'])

doc2.add_heading('一、录制准备', level=1)
doc2.add_paragraph('1. 双击 run.bat 启动后端（MySQL 服务先确认运行）；\n'
                   '2. 浏览器打开 http://localhost:8303/index.html 并登录好后台 admin 页面；\n'
                   '3. DevEco Studio 打开 zhihu-mobile 并让 Previewer/模拟器就绪；\n'
                   '4. 录屏工具（Xbox Game Bar Win+G 或 OBS）设置 1080P，关闭无关通知。')

doc2.add_heading('二、录制大纲（约 2 分钟）', level=1)
table(doc2, ['幕', '内容', '时长'], [
    ['1 开场', '项目名 + 技术栈一句话；本地站 + GitHub Pages 网址', '10s'],
    ['2 首页', '1:1 复刻布局、细横幅广告、发想法框、问题流操作条、图文/广告板块、大家都在搜', '25s'],
    ['3 账号', '注册/登录（SVG 验证码）', '20s'],
    ['4 核心', '提问 → 详情页 AI 智能摘要', '25s'],
    ['5 互动', '赞同/收藏/写回答/评论', '15s'],
    ['6 后台', '仪表盘统计图、用户/问题管理', '20s'],
    ['7 收尾', '回到首页全景 + 技术栈总结', '15s'],
])

doc2.add_heading('三、手机版演示要点（对应 2.4 节）', level=1)
doc2.add_paragraph('DevEco Studio 打开 zhihu-mobile → Previewer 展示首页/详情/AI 摘要；'
                   '说明：ArkTS 原生开发、对接同一套 8303 后端、离线自动降级演示数据。')
doc2.add_paragraph('（注：正式演示视频按《视频演示大纲》不含手机端展示环节，本节供课程现场演示与答辩问答参考。）')

doc2.add_heading('四、演示账号速查', level=1)
table(doc2, ['用途', '账号', '密码'], [
    ['普通用户', 'zhanghaoyang', '123456'],
    ['后台管理', 'admin', '123456'],
])

doc2.add_heading('五、常见问题', level=1)
doc2.add_paragraph('· 网页打不开 → 检查 run.bat 窗口是否还开着、MySQL 是否运行；\n'
                   '· 端口占用 EADDRINUSE → 后端已在运行，关掉多余窗口；\n'
                   '· 验证码错误 → 点“换一张”重新获取；\n'
                   '· 手机端无数据 → 确认 10.0.2.2:8303 后端已启动，或直接用离线演示模式。')

doc2x_path = os.path.join(BASE, '24001010302-张浩扬-视频录制操作指南.docx')
doc2.save(doc2x_path)
print('已生成:', doc2x_path)


# ================= 三、Word 导出 PDF =================
import win32com.client as win32
word = win32.Dispatch('Word.Application')
word.Visible = False
pdf_path = os.path.join(BASE, '24001010302-张浩扬-项目演示指导书.pdf')
d = word.Documents.Open(docx_path)
d.ExportAsFixedFormat(pdf_path, 17)
d.Close(False)
word.Quit()
print('已导出PDF:', pdf_path, os.path.getsize(pdf_path), '字节')
