from PIL import Image, ImageDraw
from pathlib import Path

# Xác định thư mục project
ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "assets" / "mob-uv-test.png"

# Tạo ảnh 96x64
img = Image.new("RGB", (96, 64))
draw = ImageDraw.Draw(img)

colors = [
    (255, 0, 0),       # Red
    (0, 255, 0),       # Green
    (0, 0, 255),       # Blue
    (255, 255, 0),     # Yellow
    (255, 0, 255),     # Purple
    (255, 165, 0)      # Orange
]

for i, color in enumerate(colors):
    x = (i % 3) * 32
    y = (i // 3) * 32

    draw.rectangle(
        (x, y, x + 31, y + 31),
        fill=color
    )

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
img.save(OUTPUT)

# Kiểm tra
check = Image.open(OUTPUT)

print("SUCCESS!")
print("File:", OUTPUT)
print("Size:", check.size)
print("Colors:", len(check.getcolors()))