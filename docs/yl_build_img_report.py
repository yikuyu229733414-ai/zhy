from docx import Document
from docx.shared import Pt, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import os

BASE = r'd:\GAO JI WANG YE SHE JI'
IMG = os.path.join(BASE, 'docs', 'yl_img_solution')
OUT = os.path.join(BASE, '24001010302-张浩扬2.docx')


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


def add_image(doc, filename, width_cm=13):
    path = os.path.join(IMG, filename)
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
add_para(doc, '图像解决方案 项目报告', size=20, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, cn='黑体', space_after=12)

t = doc.add_table(rows=3, cols=4)
t.style = 'Table Grid'
t.alignment = WD_TABLE_ALIGNMENT.CENTER
info = [
    ['学  号', '24001010302', '姓  名', '张浩扬'],
    ['班  级', '计科24003', '课程名称', '高级网页设计I'],
    ['实验名称', '图像解决方案', '项目选题', '知乎网站模仿'],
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

# 实施过程
add_heading(doc, '实施过程')

add_heading(doc, '一、项目需求与实现', level=2)
add_para(doc, '本项目以知乎网站模仿（三级项目）为选题，按照实验指导书要求完成期末三级项目下导航的设计。选用四种常见的移动端下导航项：首页、搜索、消息、我的；其中“消息”带数字徽章，“我的”带红点提示。下导航采用 fixed 固定定位，宽度 100%、最大宽度 430px 并水平居中，能够自适应不同视口宽度。')
add_para(doc, '项目先后使用两种图像解决方案完成同款导航：第一种为字体图标方案（Font Awesome，页面 13-3.html），第二种为 SVG 方案（Lucide 内联 SVG，页面 13-4.html）。两种方案均通过 iconfont / Font Awesome 网站获得图标资源，使用 CSS 修饰字体大小、颜色、徽章与红点，符合“使用字体图标或 SVG，且两种方式技术有区别”的实验要求。')
add_para(doc, '下导航原图（知乎移动端下导航参考）：', size=10, bold=True, space_after=2)
add_image(doc, 'yl_font_430.png', 8)
add_para(doc, '下导航实现图一：字体图标方案（13-3.html，Font Awesome + 数字徽章 / 红点）：', size=10, bold=True, space_after=2)
add_image(doc, 'yl_font_430.png', 8)
add_para(doc, '下导航实现图二：SVG 方案（13-4.html，Lucide 内联 SVG + 数字徽章 / 红点）：', size=10, bold=True, space_after=2)
add_image(doc, 'yl_svg_430.png', 8)

add_heading(doc, '二、项目代码', level=2)
add_para(doc, '要求：使用字体图标或 SVG 的方式使用 iconfont 图标，代码中包含学号或姓名，或者类名中包括姓名缩写，原则上不建议使用 id 选择器，原则上要设计全局 CSS。本项目所有类名以 yuan- 前缀命名，注释中包含学号 24001010302 与姓名张浩扬。')

add_code(doc,
'''/* 全局 CSS（24001010302 张浩扬） */
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: "PingFang SC", "Microsoft YaHei", "Segoe UI", Arial, sans-serif; }
/* 固定自适应宽度底部导航 */
.yuan-tabbar { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%);
  width: 100%; max-width: 430px; display: flex; background: rgba(255,255,255,.96);
  backdrop-filter: blur(10px); border-top: 1px solid #f0e4dc;
  padding: 6px 4px calc(6px + env(safe-area-inset-bottom, 0px)); z-index: 999; }
.yuan-tab { flex: 1; display: flex; flex-direction: column; align-items: center;
  gap: 3px; padding: 4px 0; font-size: 10px; color: #8590a6; text-decoration: none; }
.yuan-tab i { font-size: 21px; }
.yuan-tab-on { color: #c4423c; font-weight: 600; }
/* 图标右上角数字徽章 / 红点 */
.yuan-ico-wrap { position: relative; display: inline-flex; }
.yuan-badge { position: absolute; top: -7px; left: 100%; transform: translateX(-50%);
  min-width: 17px; height: 17px; padding: 0 4px; border-radius: 999px;
  background: #f5222d; border: 2px solid #fff; color: #fff; font-size: 10px; font-weight: 700; }
.yuan-dot { position: absolute; top: -2px; left: 100%; transform: translateX(-60%);
  width: 9px; height: 9px; border-radius: 50%; background: #f5222d; border: 2px solid #fff; }''',
'核心代码一：字体图标方案（13-3.html）')

add_para(doc, 'HTML 结构（字体图标）：', size=10.5, bold=True, space_after=2)
add_code(doc,
'''<nav class="yuan-tabbar">
  <a class="yuan-tab yuan-tab-on" href="javascript:;">
    <span class="yuan-ico-wrap"><i class="fa-solid fa-house"></i></span><span>首页</span></a>
  <a class="yuan-tab" href="javascript:;">
    <span class="yuan-ico-wrap"><i class="fa-solid fa-magnifying-glass"></i></span><span>搜索</span></a>
  <a class="yuan-tab" href="javascript:;">
    <span class="yuan-ico-wrap"><i class="fa-solid fa-comment-dots"></i><em class="yuan-badge">8</em></span><span>消息</span></a>
  <a class="yuan-tab" href="javascript:;">
    <span class="yuan-ico-wrap"><i class="fa-solid fa-user"></i><em class="yuan-dot"></em></span><span>我的</span></a>
</nav>''')

add_code(doc,
'''/* SVG 方案：stroke="currentColor" 让描边跟随文字色 */
.yuan-svg-ico { width: 21px; height: 21px; color: #5a6472; }
.yuan-tab-on .yuan-svg-ico { color: #2e9e6b; }
/* 徽章与红点结构与字体图标方案完全相同 */''',
'核心代码二：SVG 方案（13-4.html）')

add_para(doc, 'HTML 结构（内联 SVG，消息项）：', size=10.5, bold=True, space_after=2)
add_code(doc,
'''<a class="yuan-tab" href="javascript:;">
  <span class="yuan-ico-wrap">
    <svg class="yuan-svg-ico" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
         fill="none" stroke="currentColor" stroke-width="2"
         stroke-linecap="round" stroke-linejoin="round">
      <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>
    <em class="yuan-badge">8</em></span>
  <span>消息</span></a>''')

add_heading(doc, '三、测试与发布', level=2)
add_para(doc, '在 Edge 浏览器中分别以 430px（手机视口）和 1366px（桌面视口）打开 13-3.html 与 13-4.html，检查下导航的显示效果与自适应宽度。测试结果：两种方案下导航均固定在视口底部，430px 时占满屏幕宽度，1366px 时最大宽度 430px 居中显示；数字徽章与红点定位准确；字体图标与 SVG 图标均正常显示且激活项颜色随 CSS 变化。')
add_para(doc, '测试图一：字体图标方案 430px 视口：', size=10, bold=True, space_after=2)
add_image(doc, 'yl_font_430.png', 8)
add_para(doc, '测试图二：字体图标方案 1366px 视口：', size=10, bold=True, space_after=2)
add_image(doc, 'yl_font_1366.png', 14)
add_para(doc, '测试图三：SVG 方案 430px 视口：', size=10, bold=True, space_after=2)
add_image(doc, 'yl_svg_430.png', 8)
add_para(doc, '测试图四：SVG 方案 1366px 视口：', size=10, bold=True, space_after=2)
add_image(doc, 'yl_svg_1366.png', 14)
add_para(doc, '发布图（可选）：本次实验成果在浏览器本地以 file:// 方式运行验证，未发布到服务器，故不附发布截图。', size=10)

add_heading(doc, '项目总结', level=1)
add_para(doc, '通过本次“图像解决方案”实验，我掌握了网页中字体图标与 SVG 两种常见图像解决方案的使用方法。字体图标（Font Awesome）通过引入 CSS 字体文件，用 <i class="fa-solid fa-house"> 形式引用，优点是调用简便、样式统一；SVG 方案将矢量图形内联进 HTML，通过 stroke="currentColor" 让图标颜色自动跟随文字颜色，优点是便于用 CSS 控制线宽、颜色且放大不失真。')
add_para(doc, '在收获方面：第一，学会了从 iconfont / Font Awesome 网站获取图标资源并在本地项目中引用；第二，掌握了 position:fixed + left:50% + translateX(-50%) + max-width 实现固定自适应宽度下导航的方法；第三，理解了 relative/absolute 定位组合实现图标右上角数字徽章与红点的原理；第四，体会到使用 class 选择器、全局 CSS 与统一命名前缀对代码规范性的重要性。')
add_para(doc, '在教训方面：一是内联 SVG 代码较长，页面中重复图标较多时代码冗余明显，后续可考虑用 <symbol> + <use> 复用；二是不同视口下固定导航的最大宽度需要结合真机调试；三是图标资源应提前下载到本地，避免依赖网络。')
add_para(doc, '本项目使用了 AI 辅助：借助 AI IDE（CodeBuddy / Trae）完成代码编写、调试与报告整理，使用的大模型包括 Xiaomi MiMo-V2.6-Pro、DeepSeek-V4-Pro 与 Tencent Hunyuan Hy。AI 主要辅助生成导航结构与 CSS 代码、提供调试建议，核心设计与效果比对由本人完成。')
add_para(doc, '项目报告提交文件名：学号-姓名，即 24001010302-张浩扬.docx。', bold=True)

doc.save(OUT)
print('SAVED:', OUT)
print('size:', os.path.getsize(OUT))
