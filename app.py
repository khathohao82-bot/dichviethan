from __future__ import annotations

from pathlib import Path

import streamlit as st
import streamlit.components.v1 as components


APP_DIR = Path(__file__).parent


def read_asset(filename: str) -> str:
    file_path = APP_DIR / filename

    if not file_path.exists():
        return f"<!-- Missing file: {filename} -->"

    return file_path.read_text(encoding="utf-8")


def build_static_app() -> str:
    html = read_asset("index.html")
    css = read_asset("styles.css")
    js = read_asset("app.js")

    html = html.replace(
        '<link rel="stylesheet" href="styles.css" />',
        f"<style>{css}</style>"
    )

    html = html.replace(
        '<script src="app.js" defer></script>',
        f"<script>{js}</script>"
    )

    return html


def main() -> None:
    st.set_page_config(
        page_title="Phiên dịch Việt-Hàn",
        page_icon="🌐",
        layout="wide"
    )

    st.markdown(
        """
        <style>
        .block-container {
            padding-top: 0rem;
            padding-bottom: 0rem;
            padding-left: 0rem;
            padding-right: 0rem;
            max-width: 100%;
        }

        iframe {
            width: 100%;
        }

        header {
            visibility: hidden;
        }

        footer {
            visibility: hidden;
        }
        </style>
        """,
        unsafe_allow_html=True
    )

    components.html(
        build_static_app(),
        height=1000,
        scrolling=True
    )


if __name__ == "__main__":
    main()