
import os
from PIL import Image, ImageDraw, ImageFont

# Simple tile generator script
# Usage: python3 generate_tiles.py

def generate_tile(z, x, y, path):
    img = Image.new('RGB', (256, 256), color = (200, 230, 255))
    d = ImageDraw.Draw(img)
    d.rectangle([10, 10, 246, 246], outline=(100, 100, 100), width=2)
    d.text((20, 110), f"Z={z} X={x} Y={y}", fill=(0, 0, 0))
    
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path)
    print(f"Generated {path}")

base_dir = "tiles"
# Generate a few tiles for zoom 0, 1, 2
# World at z=0 is 0/0/0
generate_tile(0, 0, 0, f"{base_dir}/0/0/0.png")

# z=1
for x in range(2):
    for y in range(2):
        generate_tile(1, x, y, f"{base_dir}/1/{x}/{y}.png")

# z=2
for x in range(4):
    for y in range(4):
        generate_tile(2, x, y, f"{base_dir}/2/{x}/{y}.png")
