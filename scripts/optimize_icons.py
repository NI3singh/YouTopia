from pathlib import Path

from PIL import Image


ICON_PATHS = [
    Path("assets/images/icon.png"),
    Path("assets/images/splash-icon.png"),
    Path("assets/images/favicon.png"),
    Path("assets/images/android-icon-foreground.png"),
]


def main() -> None:
    for icon_path in ICON_PATHS:
        image = Image.open(icon_path).convert("RGBA")
        image.thumbnail((1024, 1024), Image.Resampling.LANCZOS)
        image.save(icon_path, format="PNG", optimize=True, compress_level=9)
        print(f"Optimized {icon_path}: {image.size[0]}x{image.size[1]}")


if __name__ == "__main__":
    main()
