"""Every page must offer the iOS Home Screen icon."""
import struct
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
ICON = "icons/apple-touch-icon.png"


@pytest.mark.parametrize("page", sorted(p.name for p in ROOT.glob("*.html")))
def test_page_links_touch_icon(page):
    html = (ROOT / page).read_text(encoding="utf-8")
    assert f'<link rel="apple-touch-icon" href="{ICON}">' in html


def test_touch_icon_is_opaque_180px_png():
    header = (ROOT / ICON).read_bytes()[:26]
    assert header[:8] == b"\x89PNG\r\n\x1a\n"
    assert struct.unpack(">II", header[16:24]) == (180, 180)
    assert header[25] == 2  # RGB, no alpha: iOS fills transparency with black
