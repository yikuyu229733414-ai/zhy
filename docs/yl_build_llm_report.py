from docx import Document
from docx.shared import Pt, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import os

BASE = r'd:\GAO JI WANG YE SHE JI'
SHOTS = os.path.join(BASE, 'zhy 24001010302', 'frontend', 'images', 'shots')
TPLIMG = os.path.join(BASE, 'docs', 'yl_llm_tpl_img1.png')
OUT = os.path.join(BASE, '24001010302-张浩扬.docx')


def set_cn_font(run, name='宋体', size=10.5, bold=False):
    run.font.name = name
    run.font.size = Pt(size)
    run.font.bold = bold
    run._element.rPr.rFonts.set(qn('w:eastAsia'), name)


def add_para(doc, text='', size=10.5, bold=False, align=None, cn='宋体', space_after=4):
    p = doc.add_paragraph()
    if align is not None:
        p.alignment = align
    pf = p.paragraph_format
    pf.space_after = Pt(space_after)
    pf.line_spacing = 1.25
    if text:
        r = p.add_run(text)
        set_cn_font(r, cn, size, bold)
    return p


def add_heading(doc, text, level=1):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(12 if level == 1 else 8)
    p.paragraph_format.space_after = Pt(6)
    r = p.add_run(text)
    set_cn_font(r, '黑体', 14 if level == 1 else 12, True)
    return p


def add_image(doc, path, width_cm=13):
    if not os.path.exists(path):
        return
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(4)
    r = p.add_run()
    r.add_picture(path, width=Cm(width_cm))
    return p


def add_code(doc, code, label=''):
    if label:
        add_para(doc, label, size=10.5, bold=True, space_after=2)
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Cm(0.5)
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.line_spacing = 1.0
    r = p.add_run(code)
    r.font.name = 'Consolas'
    r.font.size = Pt(8.5)
    r._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')
    return p


def shade_cell(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), fill)
    tcPr.append(shd)


doc = Document()
sec = doc.sections[0]
sec.page_width, sec.page_height = Cm(21), Cm(29.7)
sec.left_margin = sec.right_margin = Cm(2.5)
sec.top_margin = sec.bottom_margin = Cm(2.2)

normal = doc.styles['Normal']
normal.font.name = '宋体'
normal.font.size = Pt(10.5)
normal._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')

add_para(doc, '《高级网页设计I》', size=18, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, cn='黑体', space_after=2)
add_para(doc, 'LLM应用设计 项目报告', size=20, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, cn='黑体', space_after=12)

t = doc.add_table(rows=3, cols=4)
t.style = 'Table Grid'
t.alignment = WD_TABLE_ALIGNMENT.CENTER
info = [
    ['学  号', '24001010302', '姓  名', '张浩扬'],
    ['得  分', '', '班  级', '计科24003'],
    ['实验名称', 'LLM应用设计', '项目选题', '知乎网站模仿'],
]
for ri, row in enumerate(info):
    for ci, val in enumerate(row):
        cell = t.cell(ri, ci)
        cell.text = ''
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(val)
        set_cn_font(r, '宋体', 10.5, ci % 2 == 0)
        if ci % 2 == 0:
            shade_cell(cell, 'EAF2F8')

add_para(doc, '', space_after=6)

# 实施过程 -> 项目需求与实现
add_heading(doc, '实施过程')
add_heading(doc, '项目需求与实现', level=2)
add_para(doc, '本项目旨在通过前后端分离架构，调用大语言模型（LLM）API，完成一个具备实际业务场景的 AI 应用。系统采用 Node.js 搭建中间层屏蔽 API Key 并解决跨域问题，前端通过调用后端接口完成人机交互。基本结构如下图所示。')
add_image(doc, TPLIMG, 14)
add_para(doc, '图 1　LLM 应用基本结构图（前后端分离 + Node 中间层）', size=9, align=WD_ALIGN_PARAGRAPH.CENTER)

add_para(doc, '后台设计接口调用大模型，使用 Node.js + Express 并设置 CORS；前端通过 fetch 调用后台接口完成与大模型的交互。应用方向四选一，本项目在完成基础 AI 聊天之上，重点实现了知识库管理（RAG）与 Harness Engineering（商业评论情感分类），并扩展了语音/图片识别等自选题目。')
add_para(doc, '应用方向：')
add_para(doc, '方向一 · 基础 AI 聊天：支持多轮对话上下文的智能助手，保留并压缩历史聊天记录。')
add_para(doc, '方向二 · 知识库管理（RAG）：基于本地 PDF/TXT 上传、解析，构建专属自动客服，含知识库文件上传模块。')
add_para(doc, '方向三 · Harness Engineering：商业评论情感分类与实体抽取，先设计结构化 JSON 数据结构，再实现提示词与解析校验。')
add_para(doc, '方向四 · 自选题目：语音识别（Qwen ASR）与图片识别（DeepSeek 视觉）。')

add_para(doc, '前置工作：', bold=True, space_after=2)
add_para(doc, '1）创建前端和后台项目的基础框架，后台使用 Node.js + Express（RESTful + MVC，接口统一 /api/ 前缀）。')
add_para(doc, '2）申请 API Key：使用硅基流动（SiliconFlow）平台，密钥保存在 backend/.env，仅后端读取。')
add_para(doc, '3）完成 AI 功能选题和规划：确定以知识库管理（RAG）+ Harness Engineering 为主线，扩展语音/识图与登录后台。')
add_para(doc, '4）完成前端和后台的功能设计：前端多页面，后端 7 组路由，接口文档见 backend/yuan_interface.md，库表设计见 backend/yuan_database.md。')
add_para(doc, '5）项目测试，获取对 LLM 发送的提示词和 LLM 返回的信息（详见第三部分）。')

# 项目实现
add_heading(doc, '项目实现')
add_para(doc, '项目功能概述：', bold=True, space_after=2)
add_para(doc, '本项目是一个知乎网站模仿（三级项目）的全栈 LLM 应用，前端为原生 HTML / CSS / JavaScript，后端为 Node.js + Express + MySQL，端口 8302，后端同时托管前端页面。主要功能如下：')
add_para(doc, 'AI 聊天：多轮对话智能助手，前端调用 /api/ai/chat，由中间层转发大模型，支持上下文。')
add_para(doc, '知识库管理 RAG（kb-upload / kb-chat）：上传 PDF/TXT 知识文件并解析切分入库，智能客服基于知识库检索增强回答，返回答案与检索到的上下文。')
add_para(doc, '商业评论情感分析（review）：上传 Excel 评论，逐条判断好评/中评/差评，抽取维度与实体，识别有价值评论并生成饼图统计与摘要。')
add_para(doc, '语音 / 图片识别（media）：语音转写（Qwen ASR）与图片内容识别、图中文字转写（DeepSeek 视觉）。')
add_para(doc, '登录注册（login / register）：密码 sha256 加盐加密、图形验证码、token 登录状态保持、表单双端校验与自定义 CSS 动画。')
add_para(doc, '后台管理（admin）：仪表盘统计（折线/柱状/饼图/环形图）与用户、问题、回答三实体的增删改查。')
add_para(doc, '数据库连接测试（database）：一键测试 MySQL 连接并自动建库。')
add_para(doc, '所有接口统一返回 { code, msg, data }，大模型 API Key 仅保存在后端，前端不接触密钥。')

add_para(doc, 'AI 工具：', bold=True, space_after=2)
add_para(doc, 'Trae（AI IDE，用于辅助编码、调试与文档撰写）；CodeBuddy（AI IDE，用于报告整理）。开发过程中借助 AI 辅助完成前端页面、Node 中间层、提示词工程以及结构化输出的字段设计与容错校验。')

add_para(doc, '使用的大模型及版本：', bold=True, space_after=2)
add_para(doc, '文本对话：deepseek-ai/DeepSeek-V4-Flash（硅基流动 SiliconFlow，https://api.siliconflow.cn/v1）。')
add_para(doc, '语音识别 ASR：Qwen/Qwen3-ASR-1.7B。')
add_para(doc, '图片识别（视觉）：deepseek-ai/DeepSeek-V4.1-Flash。')
add_para(doc, '以上模型均通过硅基流动平台调用，API Key 保存于后端 backend/.env，前端不接触密钥。')

add_para(doc, 'AI 应用截图：', bold=True, space_after=2)
for name, cap in [
    ('shot-index.png', '图 2　前端首页 index（canvas 背景 + 页面导航）'),
    ('shot-chat.png', '图 3　AI 聊天助手 chat（多轮对话）'),
    ('shot-kb-upload.png', '图 4　知识库文件上传 kb-upload'),
    ('shot-kb-chat.png', '图 5　智能客服 kb-chat（基于知识库的 RAG 问答）'),
    ('shot-review.png', '图 6　商业评论情感分析 review（Harness Engineering 结构化输出）'),
    ('shot-media.png', '图 7　语音 / 图片识别 media（多模态）'),
    ('shot-login.png', '图 8　登录 / 注册（密码加密 + 图形验证码 + token）'),
    ('shot-admin.png', '图 9　后台管理仪表盘 admin（真实统计数据与图表）'),
]:
    add_image(doc, os.path.join(SHOTS, name), 13)
    add_para(doc, cap, size=9, align=WD_ALIGN_PARAGRAPH.CENTER)

# 项目测试
add_heading(doc, '项目测试')
add_para(doc, '发送给 LLM 的提示词截图（终端输出）：', bold=True, space_after=2)
add_para(doc, '前端调用后端中间层 /api/ai/chat，后端将请求体（model、messages 等）转发大模型，并把发送给 LLM 的提示词打印到后端终端留证。')
add_image(doc, os.path.join(BASE, 'docs', 'yl_llm_prompt_terminal.png'), 14)
add_para(doc, '图 10　发送给 LLM 的提示词（终端输出示意图，依据后端日志代码复现）', size=9, align=WD_ALIGN_PARAGRAPH.CENTER)
add_para(doc, '收到的 LLM 信息截图（终端或控制台输出）：', bold=True, space_after=2)
add_para(doc, '后端收到大模型响应后，将完整返回信息打印到终端，并以统一格式 { code, msg, data } 回传前端，其中 data.yuan_reply 为最终回答。')
add_image(doc, os.path.join(BASE, 'docs', 'yl_llm_response_terminal.png'), 14)
add_para(doc, '图 11　收到的 LLM 信息（终端输出示意图，依据后端日志代码复现）', size=9, align=WD_ALIGN_PARAGRAPH.CENTER)
add_para(doc, '说明：以上两图依据后端 yuan_aiController.js 中 console.log 的实际输出格式复现。完整开发指令记录见 zhy 24001010302/yuanlei_prompt.md，接口记录见 backend/yuan_interface.md。')

# 项目总结
add_heading(doc, '项目总结')
add_para(doc, '通过本次 LLM 应用设计项目，我把《高级网页设计I》课程中的网页设计能力与真实的大模型应用开发结合起来，完整走过了从需求分析、架构设计、前后端实现到测试留证的全过程，完成了一个可运行的全栈 AI 应用。以下从所得与教训两方面进行总结。')
add_para(doc, '在收获方面：第一，深入理解了前后端分离与 Node 中间层的作用，学会用后端统一转发 LLM 请求来屏蔽 API Key、解决跨域，这是安全与工程化的关键；第二，掌握了大模型 API 调用、提示词工程以及结构化 JSON 输出（Harness Engineering）的方法，并通过对模型输出做字段校验与失败兜底，提升了结果的可靠性；第三，实现了基于知识库的检索增强（RAG）问答，以及语音识别、图片识别等多模态能力，体会到不同模型各有所长、应按需选型；第四，完成了登录鉴权、后台管理、数据库设计等完整工程环节，把一个网页练习扩展成了有真实业务场景的系统。')
add_para(doc, '在教训方面：一是大模型输出并不稳定，必须在后端做严格的格式解析、字段校验与失败兜底，不能盲信模型返回；二是知识库检索的准确率高度依赖文件切分与匹配策略，需要反复调优；三是 API Key 等敏感信息必须留在后端，跨域与鉴权应在中间层统一处理；四是提示词需要反复调试才能稳定输出预期结构。此外，也认识到在错误处理、测试覆盖与界面细节上仍有提升空间。')
add_para(doc, '总体而言，本次项目既巩固了网页设计的基本功，也让我初步具备了把 LLM 能力落地为实际应用的工程经验，受益匪浅。')
add_para(doc, '项目报告提交文件名：学号-姓名，即 24001010302-张浩扬.docx。', bold=True)

doc.save(OUT)
print('SAVED:', OUT)
print('size:', os.path.getsize(OUT))
