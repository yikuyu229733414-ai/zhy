# -*- coding: utf-8 -*-
# 姓名：张浩扬  学号：24001010302  建立时间：2026-12-14 17:20:00  模型：MiMo-V2.6-Pro
# 功能：生成《24001010302-张浩扬-视频演示指南》docx（逐步操作 + 逐句台词 + 每步时长控制）
import os
from docx import Document
from docx.shared import Pt
from docx.oxml.ns import qn
from docx.enum.text import WD_ALIGN_PARAGRAPH

BASE = r'D:\GAO JI WANG YE SHE JI\da xiang mu'
OUT = os.path.join(BASE, '24001010302-张浩扬-视频演示指南.docx')

doc = Document()
st = doc.styles['Normal']
st.font.name = '宋体'
st.font.size = Pt(11)
st.element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')
for h in ['Heading 1', 'Heading 2', 'Title']:
    s = doc.styles[h]
    s.font.name = '微软雅黑'
    s.element.rPr.rFonts.set(qn('w:eastAsia'), '微软雅黑')


def kv_line(label, text):
    p = doc.add_paragraph()
    r = p.add_run(label)
    r.font.bold = True
    r.font.size = Pt(11)
    p.add_run(text)


# ===== 封面 =====
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run('\n\n项目演示视频 · 录制指南')
r.font.size = Pt(28)
r.font.bold = True
r.font.name = '微软雅黑'
r.element.rPr.rFonts.set(qn('w:eastAsia'), '微软雅黑')
p2 = doc.add_paragraph()
p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
p2.add_run('逐步操作 + 逐句台词 · 总长约 2 分钟').font.size = Pt(14)
for line in ['姓名：张浩扬　　学号：24001010302', '高级网页设计I 期末大作业 · 2026 年 12 月']:
    pl = doc.add_paragraph()
    pl.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pl.add_run(line).font.size = Pt(13)
doc.add_page_break()

doc.add_heading('怎么用这份指南', level=1)
doc.add_paragraph('· 每一幕都写清三件事：【怎么做】画面操作步骤、【怎么说】逐句台词（念稿）、【多久】时间控制。\n'
                  '· 台词可以直接照念，也可以改成自己的话，但要点别丢。\n'
                  '· 全程约 2 分钟（118 秒），边操作边解说，语速适中、不用赶。')

doc.add_heading('开录前准备（1 分钟）', level=1)
doc.add_paragraph('1. 确认 MySQL 服务在运行（services.msc 里 MySQL84 是“正在运行”）。\n'
                  '2. 双击 da xiang mu/run.bat，出现“Zhihu-Clone backend is starting...”后保持窗口开着。\n'
                  '3. 浏览器打开 http://localhost:8303/index.html，按 Ctrl+F5 确认是新版首页。\n'
                  '4. 开一个无痕窗口提前登录好后台 admin 页面（admin / 123456），录制时直接切过去。\n'
                  '5. 录屏工具（Win+G 或 OBS）设 1080P，关掉微信/系统通知弹窗。\n'
                  '6. 浏览器窗口最大化，收藏夹栏清空。')

# ===== 逐幕 =====
doc.add_heading('第 1 幕 · 开场（约 10 秒）', level=1)
kv_line('【怎么做】', '浏览器打开 http://localhost:8303/index.html；停 2 秒；再切换（或并排展示）GitHub Pages 网址 https://yikuyu229733414-ai.github.io/zhy/ 。')
kv_line('【怎么说】', '大家好，我是张浩扬。这是我的期末大作业——知乎网站模仿，用原生 HTML、CSS、JavaScript 做前端，Node、Express、MySQL 做后端。'
                   '左边是本地运行的完整版，右边是部署在 GitHub Pages 上的在线预览。')
kv_line('【多久】', '10 秒（两个网址各停 3~4 秒）')

doc.add_heading('第 2 幕 · 首页逛起来（约 25 秒）', level=1)
kv_line('【怎么做】', '① 页面顶部停一下，展示细横幅广告自动轮播（等它切换一次）；② 鼠标划过发想法框和下面的快捷操作条（提问题/写回答/写文章/发视频）；'
                   '③ 滚动到问题卡片，指向赞同分割按钮、评论、喜欢、收藏、分享这一排操作条；④ 点一个话题标签（如“科技”），列表过滤后再点回“全部”；'
                   '⑤ 继续往下滚动，展示图文卡片和大连东软信息学院的品牌广告卡片；⑥ 鼠标移向右侧“大家都在搜”，点一下“换一换”。')
kv_line('【怎么说】', '首页是按知乎原版一比一复刻的：顶部是细横幅广告位，会自动轮播；中间是发想法框和问题流，'
                   '每张卡片有作者、赞同分割按钮、评论、喜欢、收藏、分享这些操作条；点话题标签可以按话题真实筛选，数据全部来自 MySQL；'
                   '往下还有图文板块和大连东软信息学院的品牌广告板块，右侧是“大家都在搜”热榜，可以一键换一换。')
kv_line('【多久】', '25 秒（横幅 4 秒、操作条 5 秒、筛选 5 秒、图文/广告 5 秒、换一换 3 秒，滚动过渡 3 秒）')

doc.add_heading('第 3 幕 · 注册与登录（约 20 秒）', level=1)
kv_line('【怎么做】', '① 点顶栏“注册”进注册页；② 故意输一个短密码点提交，展示即时校验提示；③ 返回登录页（或点“立即登录”）；'
                   '④ 输入 zhanghaoyang / 123456，看不清验证码就点“换一张”；⑤ 输入验证码后点登录；⑥ 登录成功自动回首页，鼠标指向顶栏头像昵称。')
kv_line('【怎么说】', '先看注册页，表单是实时校验的，密码不一致或者太短会立刻提示；'
                   '登录用图形验证码，服务端生成校验，防止机器人注册；密码是加盐哈希入库，不存明文；'
                   '登录之后顶栏变成我的头像和昵称，登录态用 token 保存。')
kv_line('【多久】', '20 秒（注册校验 6 秒、验证码 4 秒、登录 6 秒、顶栏 4 秒）')

doc.add_heading('第 4 幕 · 提问 + AI 智能摘要（约 25 秒）', level=1)
kv_line('【怎么做】', '① 点顶栏“提问”按钮；② 输入标题（如“如何评价国产大模型的最新进展？”），停一下让观众看到字数统计；'
                   '③ 选一个话题（如“科技”），描述随便写一两句；④ 点“发布问题”，自动跳到新问题的详情页；⑤ 在详情页点紫色的“AI 摘要”按钮；⑥ 静静展示打字机逐字输出，等摘要写完再动鼠标。')
kv_line('【怎么说】', '提一个问题，标题有字数实时校验，选话题后发布，直接跳到这个新问题的详情页，是真实入库的；'
                   '这是这个项目的亮点——AI 智能摘要，点一下就调用 DeepSeek 大模型，把问题内容总结成一段摘要，'
                   '这个调用是走后端代理的，密钥只在服务器端。')
kv_line('【多久】', '25 秒（提问 12 秒、AI 生成等待 10 秒、收尾 3 秒；AI 生成期间不用说话，等它打完字）')

doc.add_heading('第 5 幕 · 详情页互动（约 15 秒）', level=1)
kv_line('【怎么做】', '① 鼠标划过顶部浏览量、赞同数；② 点“赞同”按钮（数字 +1，再点取消）；③ 点“收藏”（图标点亮）；'
                   '④ 在回答框随便输入一句话，点“写回答”；⑤ 展示评论区，滚动看一条评论。')
kv_line('【怎么说】', '详情页可以赞同、收藏，操作即时更新数据库里的计数，再点一次就取消；'
                   '每个回答下面还能评论，我发一条回答给大家看，都是真实读写数据库的。')
kv_line('【多久】', '15 秒（赞同/收藏 6 秒、写回答 6 秒、评论 3 秒）')

doc.add_heading('第 6 幕 · 后台管理（约 25 秒）', level=1)
kv_line('【怎么做】', '① 切到提前登录好的后台标签页（admin/，别现场输密码）；② 展示仪表盘四个统计卡和 canvas 柱状图，鼠标划一下柱子；'
                   '③ 点侧栏“用户管理”，展示表格，演示搜索框输入一个用户名过滤；④ 点“问题管理”（或回答管理）一览表格数据；⑤ 不用做删除操作。')
kv_line('【怎么说】', '后台是独立的管理端，只有管理员能进。仪表盘有用户、问题、回答、评论四个统计，'
                   '还有话题分布柱状图，是 canvas 画的；下面是用户、问题、回答的管理表格，支持搜索、分页、增删改查，数据和前台完全打通。')
kv_line('【多久】', '25 秒（仪表盘 10 秒、用户管理 8 秒、问题管理 7 秒）')

doc.add_heading('第 7 幕 · 收尾（约 15 秒）', level=1)
kv_line('【怎么做】', '① 切回首页标签页；② 从顶部平滑滚动到页面底部再回到顶部；③ 停在首页全景画面，结束录制。')
kv_line('【怎么说】', '整个项目从需求分析、页面设计、前后端开发到数据库设计都是我独立完成的：'
                   '原生 HTML、CSS、JavaScript 加 Node、Express、MySQL，代码和文档都在 GitHub 上。谢谢观看！')
kv_line('【多久】', '15 秒（滚动 8 秒、结束语 7 秒）')

doc.add_heading('演示账号速查', level=1)
t = doc.add_table(rows=1, cols=3)
t.style = 'Table Grid'
for i, h in enumerate(['用途', '账号', '密码']):
    t.rows[0].cells[i].text = h
    for pr in t.rows[0].cells[i].paragraphs:
        for run in pr.runs:
            run.font.bold = True
for row in [['普通用户', 'zhanghaoyang', '123456'], ['后台管理', 'admin', '123456']]:
    cells = t.add_row().cells
    for i, v in enumerate(row):
        cells[i].text = v
doc.add_paragraph()

doc.add_heading('录制小贴士', level=1)
doc.add_paragraph('· 鼠标移动慢一点，每个操作停留 2~3 秒再进行下一步，观众才看得清。\n'
                  '· 说台词时照着念就行，卡壳就停一下，后期把停顿剪掉。\n'
                  '· AI 摘要生成的 10 秒是“安静等待”时间，不要用鼠标乱晃，可以微微推一下镜头（缩放录屏区域）。\n'
                  '· 后台标签页提前登录好，第 6 幕直接切过去，全程不会有登录页穿帮。\n'
                  '· 录完检查：① 声音清晰无杂音 ② 没有弹窗穿帮 ③ 时长在 2 分钟左右。')

doc.add_heading('常见问题', level=1)
doc.add_paragraph('· 网页打不开/拒绝连接 → 后端窗口被关了，重新双击 run.bat；\n'
                  '· 数据库初始化失败 → MySQL 服务没启动，先启动 MySQL84 再跑 run.bat；\n'
                  '· EADDRINUSE → 后端已在运行，关掉多余的后端窗口；\n'
                  '· 验证码一直错 → 点“换一张”，注意大小写无关但别输错行；\n'
                  '· AI 摘要没反应 → 检查网络；后端 .env 里大模型密钥是否配置。')

doc.save(OUT)
print('已生成:', OUT, os.path.getsize(OUT), '字节')
