from pathlib import Path
import streamlit as st
import streamlit.components.v1 as components

APP_DIR = Path(__file__).parent

def load_file(filename):
    path = APP_DIR / filename
    return path.read_text(encoding="utf-8")

html = load_file("index.html")
css = load_file("styles.css")
js = load_file("app.js")

html = html.replace(
    '<link rel="stylesheet" href="styles.css" />',
    f"<style>{css}</style>"
)

html = html.replace(
    '<script src="app.js" defer></script>',
    f"<script>{js}</script>"
)

st.set_page_config(
    page_title="Phiên dịch Việt-Hàn",
    layout="wide"
)

st.markdown("""
<style>
.block-container {
    padding:0;
    max-width:100%;
}

header, footer {
    display:none;
}
</style>
""", unsafe_allow_html=True)

components.html(
    html,
    height=1400,
    scrolling=True
)