from docx import Document
from docx.shared import Pt, Cm, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import os

BASE = r'd:\GAO JI WANG YE SHE JI'
IMG = os.path.join(BASE, 'img', 'report')
OUT = os.path.join(BASE, '24001010302-张浩扬1.docx')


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


def add_image(doc, filename, width_cm=15):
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
sec.page_width = Cm(21)
sec.page_height = Cm(29.7)
sec.left_margin = Cm(2.5)
sec.right_margin = Cm(2.5)
sec.top_margin = Cm(2.2)
sec.bottom_margin = Cm(2.2)

normal = doc.styles['Normal']
normal.font.name = '宋体'
normal.font.size = Pt(10.5)
normal._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')

# 封面标题
add_para(doc, '《高级网页设计I》', size=18, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, cn='黑体', space_after=2)
add_para(doc, '网页元素设计 项目报告', size=20, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, cn='黑体', space_after=12)

# 基本信息表
t = doc.add_table(rows=3, cols=4)
t.style = 'Table Grid'
t.alignment = WD_TABLE_ALIGNMENT.CENTER
info = [
    ['学  号', '24001010302', '姓  名', '张浩扬'],
    ['班  级', '计科24003', '课程名称', '高级网页设计I'],
    ['实验名称', '网页元素设计', '项目选题', '知乎网站模仿'],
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

# 一、项目选题名称
add_heading(doc, '一、项目选题名称')
add_para(doc, '知乎网站模仿 —— 网页元素设计（三级项目）')

# 二、实施过程
add_heading(doc, '二、实施过程')
add_para(doc, '本项目以知乎网站为参照，选取三个典型网页元素进行临摹实现：顶部导航、列表（帖子列表/左图右文）、上图下文卡片。实施过程严格按照实验指导书要求进行。')
add_para(doc, '1. 写 HTML：根据项目语义为网页元素的所有内容选择合适的 HTML 元素，使用 header / nav / main / article / section / footer 等语义化标签，避免使用表格布局。')
add_para(doc, '2. 测量与设计：使用浏览器开发者工具测量网页元素及其主要部分的宽度、高度、间距与颜色，部分复杂效果做合理简化；使用 img/ 目录下的炫狗图片和 tu biao/ 目录下的图标素材作为内容填充。')
add_para(doc, '3. 设置全局 CSS：在页面头部统一书写全局样式（* { margin:0; padding:0; box-sizing:border-box; }、body 字体与背景色、a 与 img 的基础样式），公共样式只定义一次，注意复用；布局使用 flex 为主，不使用 float。')
add_para(doc, '4. 为 HTML 元素写 CSS 选择器：全部使用 class 选择器（均以 yl_ 风格命名），尽量少用 id 选择器；通过 @media 查询完成多视口适配。')
add_para(doc, '5. 测试与发布：在 Edge 浏览器中以 375px、1366px、1920px 三种视口运行查看效果，检查响应式表现；项目源码在本地完成，并尝试在 GitHub Pages 发布。')

# 三、项目需求与实现
add_heading(doc, '三、项目需求与实现')
add_para(doc, '根据实验指导书要求，在三级项目对应选题中选择三个典型部分完成显示效果设计，三处效果均包含图片作为参考对比。所有实现均使用原生 HTML + CSS，未引入任何第三方框架与 CDN。')

add_para(doc, '网页元素 1：顶部导航（导航类）', bold=True, space_after=2)
add_para(doc, '实现要点：使用 flex 布局横向排列 Logo、菜单、搜索框、提问按钮与头像；菜单项使用 flex 间距控制，搜索框使用 flex:1 自适应伸缩，右侧功能区使用 margin-left:auto 靠右对齐。主要颜色：知乎蓝 #0084ff、深蓝 #175199、浅灰背景 #f6f6f6。窄视口下隐藏菜单与搜索框，保留 Logo 与提问按钮。')
add_para(doc, '原图（知乎首页顶部导航）：', size=10, bold=True, space_after=2)
add_image(doc, 'yuan-zhy-orig1.png', 15)
add_para(doc, '实现图（网页元素1 · 顶部导航）：', size=10, bold=True, space_after=2)
add_image(doc, 'yuan-zhy-elem1.png', 15)

add_para(doc, '网页元素 2：左图右文（帖子列表）', bold=True, space_after=2)
add_para(doc, '实现要点：帖子卡片使用 flex 布局，左侧配图固定宽度 190px（flex-shrink:0），右侧文字区 flex:1 自适应；文字区内部再次使用 flex 纵向布局，标题、摘要、作者信息与赞同数分层展示；操作栏使用图标 + 文字按钮组。窄视口下通过 flex-direction:column 将图片置于文字上方。')
add_para(doc, '原图（知乎帖子列表）：', size=10, bold=True, space_after=2)
add_image(doc, 'yuan-zhy-orig2.png', 15)
add_para(doc, '实现图（网页元素2 · 左图右文）：', size=10, bold=True, space_after=2)
add_image(doc, 'yuan-zhy-elem2.png', 15)

add_para(doc, '网页元素 3：上图下文（配图卡片）', bold=True, space_after=2)
add_para(doc, '实现要点：使用 flex 等分布局（每个卡片 flex:1），卡片内部 flex 纵向排列，上方图片固定高度 180px、object-fit:cover 裁剪，下方文字区设置内边距；窄视口下改为 flex-direction:column 纵向堆叠。')
add_para(doc, '原图（知乎功能入口/推荐卡片）：', size=10, bold=True, space_after=2)
add_image(doc, 'yuan-zhy-orig3.png', 15)
add_para(doc, '实现图（网页元素3 · 上图下文）：', size=10, bold=True, space_after=2)
add_image(doc, 'yuan-zhy-elem3.png', 15)

# 四、项目代码
add_heading(doc, '四、项目代码')
add_para(doc, '说明：代码中包含学号 24001010302 与姓名张浩扬（类名以 yl_ 前缀区分），采用全局 CSS 与 class 选择器，未使用 id 选择器进行样式定义。')

add_code(doc,
'''/* 全局 CSS（24001010302 张浩扬） */
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: "PingFang SC", "Microsoft YaHei", "Segoe UI", Arial, sans-serif;
       background: #f6f6f6; color: #121212; font-size: 14px; }
a { text-decoration: none; color: inherit; }
img { display: block; }

/* 网页元素1：顶部导航 */
.yuan-zhy-nav { background: #fff; border-bottom: 1px solid #ebebeb; }
.yuan-zhy-nav-inner { max-width: 1200px; height: 52px; margin: 0 auto; padding: 0 16px;
                      display: flex; align-items: center; gap: 18px; }
.yuan-zhy-menu { display: flex; align-items: center; gap: 4px; }
.yuan-zhy-search { flex: 1; max-width: 380px; height: 34px; background: #f6f6f6;
                   border-radius: 17px; display: flex; align-items: center; padding: 0 14px; }
.yuan-zhy-nav-right { margin-left: auto; display: flex; align-items: center; gap: 14px; }
.yuan-zhy-btn { background: #0084ff; color: #fff; padding: 6px 16px; border-radius: 4px; }''',
'网页元素1核心代码（顶部导航）：')

add_code(doc,
'''/* 网页元素2：左图右文 */
.yuan-zhy-post-list { max-width: 1000px; margin: 0 auto; padding: 0 16px; }
.yuan-zhy-post { display: flex; gap: 16px; background: #fff; border: 1px solid #ebebeb;
                 border-radius: 8px; padding: 16px; margin-bottom: 14px; align-items: stretch; }
.yuan-zhy-post-img { width: 190px; height: 130px; flex-shrink: 0; object-fit: cover; border-radius: 6px; }
.yuan-zhy-post-text { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.yuan-zhy-post-title { font-size: 17px; font-weight: 600; line-height: 1.4; margin-bottom: 8px; }
.yuan-zhy-post-sum { font-size: 13px; color: #666; line-height: 1.7; flex: 1; overflow: hidden; }
.yuan-zhy-post-meta { display: flex; align-items: center; gap: 12px; margin-top: 10px;
                      color: #8590a6; font-size: 13px; }
.yuan-zhy-actions { display: flex; align-items: center; gap: 2px; margin-top: 12px;
                    padding-top: 10px; border-top: 1px solid #f0f0f0; flex-wrap: wrap; }''',
'网页元素2核心代码（左图右文）：')

add_code(doc,
'''/* 网页元素3：上图下文 */
.yuan-zhy-grid { max-width: 1000px; margin: 0 auto; padding: 0 16px;
                 display: flex; gap: 16px; }
.yuan-zhy-cell { flex: 1; background: #fff; border: 1px solid #ebebeb;
                 border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; }
.yuan-zhy-cell-img { width: 100%; height: 180px; object-fit: cover; }
.yuan-zhy-cell-body { padding: 12px 14px 14px; }
.yuan-zhy-cell-title { font-size: 15px; font-weight: 600; line-height: 1.4; margin-bottom: 6px; }
.yuan-zhy-cell-sum { font-size: 12px; color: #666; line-height: 1.6; }

/* 响应式：多视口适配 */
@media (max-width: 900px) {
  .yuan-zhy-menu { display: none; }
  .yuan-zhy-grid { flex-direction: column; }
}
@media (max-width: 560px) {
  .yuan-zhy-post { flex-direction: column; }
  .yuan-zhy-post-img { width: 100%; height: 180px; }
  .yuan-zhy-search { display: none; }
}''',
'网页元素3核心代码（上图下文 + 响应式）：')

# 五、测试与发布
add_heading(doc, '五、测试与发布')
add_para(doc, '在 Edge 浏览器中分别以 375px、1366px、1920px 三种视口宽度打开 zhihu-elements.html，检查各网页元素的显示效果与响应式表现。测试结果：三种视口下页面均无横向溢出，元素间距与对齐正常；375px 窄视口下导航菜单与搜索框按预期隐藏，帖子卡片由横向排列变为纵向排列，上图下文卡片由三列变为单列。')
add_para(doc, '网页元素测试图（375px 窄视口）：', size=10, bold=True, space_after=2)
add_image(doc, 'yuan-zhy-test-375.png', 9)
add_para(doc, '网页元素测试图（1366px 视口）：', size=10, bold=True, space_after=2)
add_image(doc, 'yuan-zhy-test-1366.png', 15)
add_para(doc, '网页元素测试图（1920px 视口）：', size=10, bold=True, space_after=2)
add_image(doc, 'yuan-zhy-test-1920.png', 15)
add_para(doc, '发布图（可选）：本次尝试通过 GitHub Pages 发布，因网络响应超时未能成功加载，故不附截图。', size=10)

# 六、项目总结
add_heading(doc, '六、项目总结')
add_para(doc, '通过本次“网页元素设计”项目，我进一步掌握了 HTML 语义化标签与 CSS 布局的核心用法。在三个典型网页元素的临摹过程中，我学会先使用浏览器开发者工具测量原图的尺寸、间距与颜色，再选择合适的 HTML 结构进行搭建，最后用 flex 布局完成视觉还原，而不是依赖 float 或表格布局。')
add_para(doc, '在收获方面：第一，理解了 flex 容器的主轴与交叉轴概念，能够用 flex:1、margin-left:auto 等技巧实现自适应与靠右对齐；第二，掌握了 object-fit:cover、overflow:hidden 等图片处理细节，使卡片视觉更接近原图；第三，通过 @media 查询实现了多视口适配，体会到响应式设计的重要性；第四，养成了类名统一前缀、公共样式复用的规范意识。')
add_para(doc, '在教训方面：一是测量环节不够细致，部分间距与颜色只能凭目测近似；二是窄视口下部分图标与文字的对齐仍需微调；三是发布环节受网络环境限制未能完成，后续会重试。')
add_para(doc, '本项目使用了 AI 辅助：借助 AI IDE（CodeBuddy / Trae）完成代码编写、调试与报告整理，使用的大模型包括 Xiaomi MiMo-V2.6-Pro、DeepSeek-V4-Pro 与 Tencent Hunyuan Hy。AI 主要辅助生成布局代码与提供调试建议，核心测量与效果比对由本人完成。')

add_para(doc, '项目报告提交文件名：学号-姓名，即 24001010302-张浩扬.docx。', size=10.5, bold=True)

doc.save(OUT)
print('SAVED:', OUT)
print('size:', os.path.getsize(OUT))
