"""Shows a knitting file as a 3D garment, stitch by stitch: python3 tools/visualize.py file.bmp [file.bmp ...]
Makes one page per file with everything inside it, and opens it in your browser.
  --out FOLDER    where to save the pages (default: a temporary folder)
  --shots FOLDER  save pictures of each view instead of opening a browser. Needs Playwright with Chromium.
  --no-open       make the pages without opening them"""
import argparse, base64, json, os, pathlib, re, sys, tempfile, webbrowser
TOOLS = os.path.dirname(os.path.abspath(__file__))
read = lambda f: open(os.path.join(TOOLS, f), encoding='utf-8').read()

def page(bmp):
    """visualizer.html with its scripts and the knitting file built in."""
    embed = json.dumps(dict(name=os.path.basename(bmp), data=base64.b64encode(open(bmp, 'rb').read()).decode(), swapper=pathlib.Path(TOOLS, 'color-swapper.html').as_uri())).replace('<', '\\u003c')
    html = re.sub(r'<script src="([\w.-]+)"></script>', lambda m: f'<script>{read(m[1])}</script>', read('visualizer.html'))
    return html.replace('/*EMBED*/', f'window.EMBED = {embed};')

def shots(pages, folder):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=metal' if sys.platform == 'darwin' else '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for f in pages:
            t = b.new_page(viewport=dict(width=1280, height=860)); errors = []; t.on('pageerror', lambda e: errors.append(str(e))); t.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
            t.goto(f.as_uri()); t.wait_for_function('document.body.dataset.ready || !document.getElementById("err").hidden', timeout=120000); t.evaluate('document.getElementById("bar").style.display = "none"')
            snap = lambda name: (t.wait_for_timeout(250), t.screenshot(path=os.path.join(folder, f'{f.stem}-{name}.png')))
            if t.is_visible('#err'): errors.append(t.inner_text('#err'))
            else:
                snap('angle')
                for name, y, q in (('front', 0, .06), ('back', 3.1416, .06), ('side', -1.5708, .06)): t.evaluate(f'viz.look({y}, {q})'); snap(name)
                t.evaluate('viz.look(0, .06); document.querySelectorAll("#views button").forEach(b => b.textContent === "Stitches" && b.click())'); t.wait_for_timeout(1500); snap('stitches')
            print(f.stem, '- ' + '; '.join(errors) if errors else 'ok'); t.close()
        b.close()

if __name__ == '__main__':
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument('files', nargs='+'); a.add_argument('--out'); a.add_argument('--shots'); a.add_argument('--no-open', action='store_true'); a = a.parse_args()
    for d in (a.out, a.shots): d and os.makedirs(d, exist_ok=True)
    out = pathlib.Path(a.out or tempfile.mkdtemp(prefix='knit-')).resolve(); pages = []
    for f in a.files: pages.append(out / (os.path.splitext(os.path.basename(f))[0] + '.html')); pages[-1].write_text(page(f), encoding='utf-8')
    if a.shots: shots(pages, a.shots)
    else:
        for p in pages: print(p); a.no_open or webbrowser.open(p.as_uri())
