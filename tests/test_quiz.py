from playwright.sync_api import sync_playwright
import fitz, os
with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.environ.get('AI_EXPORTER_PRO_MAX_CHROMIUM'))
    for kind in ['label', 'aria', 'custom']:
        p = b.new_page()
        parts = []
        for i, t in enumerate(['केला', 'सेब', 'अंगूर', 'टमाटर']):
            parts.append({'label': f"<label><input type=radio name=q {('checked' if i == 2 else '')}><span>{t}</span></label>", 'aria': f'<button role=radio aria-checked="{str(i == 2).lower()}"><span>{t}</span></button>', 'custom': f'<div><span style="display:inline-block;box-sizing:border-box;border-radius:50%;width:20px;height:20px;border:{(6 if i == 2 else 1)}px solid"></span>{t}</div>'}[kind])
        p.set_content('<main><article data-turn="assistant"><p>6. Question</p><div>' + ''.join(parts) + '</div><p>सही उत्तर</p></article></main>')
        for file in ['scan', 'notes', 'chat']:
            p.add_script_tag(path='extension/' + file + '.js')
        for mode in ['last', 'sel', 'full']:
            if mode == 'sel':
                p.evaluate("getSelection().selectAllChildren(document.querySelector('article'))")
            assert p.evaluate('m=>notes(m)', mode) == 'ok'
            f = p.frames[-1]
            assert f.locator('[data-choice]').evaluate_all('els=>els.map(e=>e.dataset.choice)') == ['empty', 'empty', 'selected', 'empty']
            assert 'अंगूर' in f.locator('[data-choice=selected]').locator('..').inner_text()
            o = b.new_page()
            o.set_content(f.content())
            doc = fitz.open(stream=o.pdf(print_background=False), filetype='pdf')
            assert [x['width'] > 3 for x in doc[0].get_drawings() if x['type'] == 's'] == [False, False, True, False]
            o.close()
            f.get_by_text('Close ×').click()
        p.close()
