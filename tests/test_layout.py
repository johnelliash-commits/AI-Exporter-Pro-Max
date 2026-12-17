from playwright.sync_api import sync_playwright
import fitz, os, base64
pix = fitz.Pixmap(fitz.csRGB, fitz.IRect(0, 0, 320, 240), False)
pix.clear_with(150)
src = 'data:image/png;base64,' + base64.b64encode(pix.tobytes('png')).decode()
with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.environ.get('AI_EXPORTER_PRO_MAX_CHROMIUM'))
    for display in ['grid', 'flex']:
        p = b.new_page()
        p.set_content(f'<style>main{{width:780px}}.row{{display:{display};grid-template-columns:1fr 32px 1fr;align-items:center;gap:6px;border:1px solid #eee;padding:12px;border-radius:14px}}.panel{{flex:1;min-width:0;text-align:center}}img{{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:13px}}.step{{display:flex;flex-direction:column;align-items:center;gap:6px;background:#f2f2f2;border:1px solid #ccc;border-radius:8px;padding:10px}}.arrow{{text-align:center}}</style><main><article data-turn="assistant"><div class="row"><div class="panel"><img src="{src}"><b>Seed dormancy</b></div><span>→</span><div class="panel"><img src="{src}"><b>Seed germination</b></div></div><div class="step"><b>Violaxanthin</b><span>40-carbon carotenoid</span></div><div class="arrow">↓</div><div class="step"><b>Neoxanthin</b></div></article></main>')
        for file in ['scan', 'notes', 'chat']:
            p.add_script_tag(path='extension/' + file + '.js')
        for mode in ['last', 'sel', 'full']:
            if mode == 'sel':
                p.evaluate("getSelection().selectAllChildren(document.querySelector('article'))")
            assert p.evaluate('m=>notes(m)', mode) == 'ok'
            f = p.frames[-1]
            o = b.new_page()
            o.set_content(f.content())
            doc = fitz.open(stream=o.pdf(prefer_css_page_size=True), filetype='pdf')
            page = doc[0]
            i, j = [x['bbox'] for x in page.get_image_info()][:2]
            boxes = [x for x in page.get_drawings() if x['fill'] and 0.94 < x['fill'][0] < 0.96]
            print(display, mode, len(doc), i, j, len(boxes))
            assert abs(i[1] - j[1]) < 2 and i[2] < j[0] and (len(boxes) >= 2)
            a = page.search_for('Seed dormancy')[0]
            z = page.search_for('Seed germination')[0]
            assert abs(a.y0 - z.y0) < 2 and a.x0 < z.x0
            for label in ['Violaxanthin', 'Neoxanthin']:
                r = page.search_for(label)[0]
                assert abs((r.x0 + r.x1) / 2 - page.rect.width / 2) < 5
            o.close()
            for choice in ['stacked', 'side']:
                f.get_by_label('Image layout').select_option(choice)
                out = b.new_page()
                out.set_content(f.content())
                pdf = fitz.open(stream=out.pdf(prefer_css_page_size=True), filetype='pdf')
                ims = [(k, im['bbox']) for k, page in enumerate(pdf) for im in page.get_image_info()]
                (k, i), (l, j) = ims
                if choice == 'stacked':
                    assert (l > k or j[1] >= i[3]) and abs(i[0] - j[0]) < 4, ims
                else:
                    assert abs(i[1] - j[1]) < 2 and i[2] < j[0], ims
                out.close()
            f.get_by_text('Close ×').click()
    b.close()
