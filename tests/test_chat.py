import os, fitz
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.environ.get('AI_EXPORTER_PRO_MAX_CHROMIUM'))
    ctx = b.new_context()
    ctx.set_default_timeout(8000)
    for host in ['chatgpt.com', 'claude.ai']:
        p = ctx.new_page()
        qa = 'data-message-author-role="user"' if host == 'chatgpt.com' else 'data-testid="user-message"'
        aa = 'data-message-author-role="assistant"' if host == 'chatgpt.com' else 'class="font-claude-response"'
        html = f'<!doctype html><meta charset=utf-8><main><article {qa}>Prompt1</article><article {aa}>Old reply</article><article {qa}><div class="markdown">Prompt2</div></article><article><div {aa}><p><strong>PP2C active</strong><br>↓<br><strong>SnRK2 inhibited</strong><br>↓<br><strong>SLAC1 activation</strong><br>↓<br><strong>Stomatal closure signal</strong></p><p style="text-align:center">↓</p><p>FINAL ANSWER</p></div><div><button aria-label="Copy">Copy</button><button>Share</button></div></article></main>'
        p.route('**/*', lambda r: r.fulfill(content_type='text/html', body=html))
        p.goto('https://' + host + '/')
        for file in ['scan', 'notes', 'chat']:
            p.add_script_tag(path='extension/' + file + '.js')
        ctx.grant_permissions(['clipboard-read', 'clipboard-write'], origin='https://' + host)
        for m in ['last', 'all', 'full', 'pick', 'sel', 'inline', 'floating']:
            if m == 'inline':
                p.get_by_title('Convert to PDF', exact=True).last.click()
            elif m == 'floating':
                p.get_by_title('Full chat to PDF').click()
            else:
                if m == 'sel':
                    p.evaluate("getSelection().selectAllChildren(document.querySelector('p:last-child'))")
                assert p.evaluate('id=>notes(id)', m) == 'ok'
                p.wait_for_selector('#ai-exporter-pro-max-v2-view')
                if m == 'pick':
                    p.get_by_text('FINAL ANSWER').click()
            f = p.frame_locator('#ai-exporter-pro-max-v2-view')
            f.locator('main').wait_for()
            t = f.locator('main').inner_text()
            assert 'FINAL ANSWER' in t and ('Prompt2' in t) == (m in ('full', 'floating')), t
            f.locator('button').filter(has_text='Copy').click()
            clip = p.evaluate('navigator.clipboard.readText()')
            assert 'FINAL ANSWER' in clip and ('Prompt2' in clip) == (m in ('full', 'floating')), clip
            out = ctx.new_page()
            out.set_content(p.frames[-1].content())
            pdf = fitz.open(stream=out.pdf(prefer_css_page_size=True), filetype='pdf')
            assert 'FINAL ANSWER' in pdf[0].get_text()
            if m == 'last':
                xx = [a[0] for a in pdf[0].get_text('words') if a[4] == '↓']
                print(host, xx)
                assert len(xx) == 4 and xx[0] == xx[1] == xx[2] and (xx[3] > xx[0] + 100)
            print(host, m, 'verified')
            out.close()
            p.bring_to_front()
            f.get_by_text('Close ×').click()
        p.close()
    ctx.close()
