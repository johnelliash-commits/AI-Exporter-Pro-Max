from playwright.sync_api import sync_playwright
import fitz, os
with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.environ.get('AI_EXPORTER_PRO_MAX_CHROMIUM'))
    p = b.new_page(viewport={'width': 580, 'height': 800})
    flow = 'Promoter Recognition (σ70 + Core) → Binding at −35 and −10 box → DNA Unwinding → Transcription Initiation → Elongation → Termination'
    p.set_content(f'<main><article data-turn="assistant"><h3>Summary Flow (Overview)</h3><p style="white-space:nowrap;font-size:20px">{flow}</p><span class="katex-display" style="display:block"><span class="katex" style="white-space:nowrap"><span class="katex-html"><span class="base" style="display:inline-block;white-space:nowrap;width:1410px"><span class="mord text">{flow}</span></span></span></span></span></article></main>')
    for file in ['scan', 'notes', 'chat']:
        p.add_script_tag(path='extension/' + file + '.js')
    print(p.evaluate("notes('last')"))
    f = p.frames[-1]
    print(f.evaluate('[document.body.scrollWidth,innerWidth]'))
    assert f.evaluate('document.body.scrollWidth<=innerWidth')
    o = b.new_page()
    o.set_content(f.content())
    doc = fitz.open(stream=o.pdf(prefer_css_page_size=True), filetype='pdf')
    print(doc[0].get_text())
    assert len(doc[0].search_for('Termination')) == 2
    assert max((word[2] for word in doc[0].get_text('words'))) < 571
