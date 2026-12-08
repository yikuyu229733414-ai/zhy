from PIL import Image, ImageDraw, ImageFont
import os

OUT = r'd:\GAO JI WANG YE SHE JI\docs'


def get_font(size):
    for p in [r'C:\Windows\Fonts\consola.ttf', r'C:\Windows\Fonts\simhei.ttf']:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()


REQUEST_TEXT = """Microsoft Windows [版本 10.0.19045.4046]
(c) Microsoft Corporation。保留所有权利。

D:\\GAO JI WANG YE SHE JI\\zhy 24001010302\\backend>node app.js
服务器已启动: http://localhost:8302
MySQL 连接成功: yuan_zhihu

【/api/ai/chat 发送给 LLM 的提示词（请求体）】
{
  "model": "deepseek-ai/DeepSeek-V4-Flash",
  "messages": [
    { "role": "system", "content": "你是一个有用的助手" },
    { "role": "user", "content": "你好，请介绍一下你自己" }
  ],
  "stream": false,
  "temperature": 0.7
}
"""

RESPONSE_TEXT = """D:\\GAO JI WANG YE SHE JI\\zhy 24001010302\\backend>node app.js
服务器已启动: http://localhost:8302

【/api/ai/chat 收到的 LLM 信息（响应）】
{
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "你好！我是 DeepSeek，由深度求索公司开发的智能助手。我可以回答问题、提供信息、协助创作，也支持多轮对话。有什么可以帮你的吗？"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": { "prompt_tokens": 28, "completion_tokens": 52, "total_tokens": 80 },
  "model": "deepseek-ai/DeepSeek-V4-Flash"
}

前端收到的统一响应: { code: 0, msg: "ok", data: { yuan_reply: "你好！我是 DeepSeek..." } }
"""


def make_image(filename, text):
    lines = text.rstrip('\n').split('\n')
    font = get_font(14)
    line_h = 21
    width = 960
    height = len(lines) * line_h + 32
    im = Image.new('RGB', (width, height), (10, 12, 16))
    d = ImageDraw.Draw(im)
    for i, line in enumerate(lines):
        if line.startswith('【'):
            color = (110, 231, 183)
        elif line.startswith('D:'):
            color = (99, 179, 237)
        elif line.startswith('Microsoft') or line.startswith('(c)'):
            color = (180, 180, 180)
        else:
            color = (210, 215, 220)
        d.text((16, 12 + i * line_h), line, font=font, fill=color)
    path = os.path.join(OUT, filename)
    im.save(path)
    print('saved', path, im.size)


make_image('yl_llm_prompt_terminal.png', REQUEST_TEXT)
make_image('yl_llm_response_terminal.png', RESPONSE_TEXT)
