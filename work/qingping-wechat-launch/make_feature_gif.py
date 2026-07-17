from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import math


ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / "outputs" / "qingping-wechat-launch" / "assets"
OUTPUT = ASSETS / "feature-showcase.gif"

WIDTH = 750
HEIGHT = 900

SLIDES = [
    ("today.png", "今日", "任务、专注与完成，只看今天", "#45aa65"),
    ("focus.png", "专注", "正计时、倒计时与分段队列", "#3a9fb4"),
    ("review-expanded.png", "回顾", "青萍环呈现真实时间流向", "#8c79d6"),
    ("plan-list.png", "计划", "把一件长事拆成阶段路线", "#5ba66d"),
    ("settings.png", "设置", "让面板和气泡适合自己的桌面", "#b28aca"),
]


def font(size, bold=False):
    name = "msyhbd.ttc" if bold else "msyh.ttc"
    path = Path("C:/Windows/Fonts") / name
    return ImageFont.truetype(str(path), size)


TITLE_FONT = font(42, True)
DESC_FONT = font(24)
HINT_FONT = font(18)


def background():
    image = Image.new("RGBA", (WIDTH, HEIGHT), "#f7fbf7")
    draw = ImageDraw.Draw(image)
    for y in range(HEIGHT):
        ratio = y / max(1, HEIGHT - 1)
        red = int(248 - ratio * 5)
        green = int(251 - ratio * 2)
        blue = int(247 + ratio * 6)
        draw.line((0, y, WIDTH, y), fill=(red, green, blue, 255))
    draw.ellipse((-170, -120, 330, 300), fill=(224, 245, 229, 145))
    draw.ellipse((520, -80, 900, 280), fill=(238, 229, 251, 130))
    draw.rounded_rectangle((28, 28, WIDTH - 28, HEIGHT - 32), radius=28, fill=(255, 255, 255, 226), outline="#d8eadc", width=2)
    return image


def slide_layer(index):
    filename, title, description, accent = SLIDES[index]
    layer = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)

    draw.ellipse((64, 72, 84, 92), fill=accent)
    draw.text((100, 58), title, font=TITLE_FONT, fill="#28573a")
    draw.text((100, 112), description, font=DESC_FONT, fill="#718078")

    source = Image.open(ASSETS / filename).convert("RGBA")
    max_width = 440
    max_height = 650
    scale = min(max_width / source.width, max_height / source.height)
    size = (round(source.width * scale), round(source.height * scale))
    source = source.resize(size, Image.Resampling.LANCZOS)

    image_x = (WIDTH - source.width) // 2
    image_y = 178
    shadow = Image.new("RGBA", (source.width + 36, source.height + 36), (0, 0, 0, 0))
    shadow_draw = ImageDraw.Draw(shadow)
    shadow_draw.rounded_rectangle((10, 10, source.width + 26, source.height + 26), radius=24, fill=(45, 86, 59, 30))
    layer.alpha_composite(shadow, (image_x - 18, image_y - 18))

    mask = Image.new("L", size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size[0], size[1]), radius=20, fill=255)
    layer.paste(source, (image_x, image_y), mask)

    dot_y = HEIGHT - 66
    dot_gap = 26
    start_x = WIDTH // 2 - (len(SLIDES) - 1) * dot_gap // 2
    for dot_index in range(len(SLIDES)):
        radius = 7 if dot_index == index else 5
        color = accent if dot_index == index else "#d5e5d9"
        x = start_x + dot_index * dot_gap
        draw.ellipse((x - radius, dot_y - radius, x + radius, dot_y + radius), fill=color)
    draw.text((WIDTH - 138, HEIGHT - 77), f"{index + 1}/{len(SLIDES)}", font=HINT_FONT, fill="#8a978f")
    return layer


def ease(value):
    return 1 - math.pow(1 - value, 3)


base = background()
layers = [slide_layer(index) for index in range(len(SLIDES))]
frames = []
durations = []

for index, current in enumerate(layers):
    frame = base.copy()
    frame.alpha_composite(current)
    frames.append(frame.convert("RGB"))
    durations.append(1450)

    following = layers[(index + 1) % len(layers)]
    for step in range(1, 6):
        progress = ease(step / 6)
        offset = round(WIDTH * progress)
        transition = base.copy()
        transition.alpha_composite(current, (-offset, 0))
        transition.alpha_composite(following, (WIDTH - offset, 0))
        frames.append(transition.convert("RGB"))
        durations.append(80)

paletted = [frame.convert("P", palette=Image.Palette.ADAPTIVE, colors=112) for frame in frames]
paletted[0].save(
    OUTPUT,
    save_all=True,
    append_images=paletted[1:],
    duration=durations,
    loop=0,
    optimize=True,
    disposal=2,
)

print(f"Created {OUTPUT} ({OUTPUT.stat().st_size} bytes, {len(frames)} frames)")
