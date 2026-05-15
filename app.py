from __future__ import annotations

from pathlib import Path

import streamlit as st
import streamlit.components.v1 as components


APP_DIR = Path(__file__).parent


def read_asset(name: str) -> str:
    return (APP_DIR / name).read_text(encoding="utf-8")


def build_static_app() -> str:
    html = read_asset("index.html")
    css = read_asset("styles.css")
    js = read_asset("app.js")

    html = html.replace('<link rel="stylesheet" href="styles.css" />', f"<style>{css}</style>")
    html = html.replace('<script src="app.js" defer></script>', f"<script>{js}</script>")
    return html


def main() -> None:
    st.set_page_config(page_title="Phiên dịch Việt-Hàn", page_icon="🌐", layout="wide")
    components.html(build_static_app(), height=980, scrolling=True)


if __name__ == "__main__":
    main()
