from pathlib import Path
import base64
import re


ROOT = Path(__file__).resolve().parents[2]
OUTPUT_DIR = ROOT / "outputs" / "qingping-wechat-launch"
SOURCE = OUTPUT_DIR / "wechat_article.html"
TARGET = OUTPUT_DIR / "wechat_article_copy.html"

html = SOURCE.read_text(encoding="utf-8")


def inline_image(match):
    relative = match.group(1)
    path = OUTPUT_DIR / relative
    suffix = path.suffix.lower()
    mime = "image/gif" if suffix == ".gif" else "image/png"
    encoded = base64.b64encode(path.read_bytes()).decode("ascii")
    return f'src="data:{mime};base64,{encoded}"'


html = re.sub(r'src="(assets/[^"]+\.(?:png|gif))"', inline_image, html)
html = html.replace(
    "</body>",
    '<p style="max-width:720px;margin:0 auto;padding:12px 18px 28px;box-sizing:border-box;color:#7b887f;font-size:12px;text-align:center;">复制专用版：图片已内嵌。粘贴到公众号后台后仍请检查图片和 GIF 是否完整。</p>\n</body>',
)
TARGET.write_text(html, encoding="utf-8")
print(f"Created {TARGET} ({TARGET.stat().st_size} bytes)")
