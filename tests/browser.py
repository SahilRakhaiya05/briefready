"""Run python tests/browser.py [deployed URL] with playwright and Chromium installed."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
url = sys.argv[1] if len(sys.argv)>1 else 'http://localhost:5188'
out = Path('output/playwright')
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for width in (1360,390):
        c=browser.new_context(viewport=dict(width=width,height=920))
        if width>400:
            c.grant_permissions(['clipboard-read','clipboard-write'])
        p=c.new_page()
        p.set_default_timeout(15000)
        p.goto(url,wait_until='networkidle',timeout=60000)
        print(p.title(),width,flush=True)
        requests=[]
        p.on('request',lambda r:requests.append(r.url) if r.resource_type!='font' else None)
        def snap(name):
            p.screenshot(path=out/f'{name}{width}.png')
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        def click(name):
            p.get_by_role('button',name=name,exact=True).click()
        snap('start')
        click('Review request')
        snap('review')
        
        assert '3 tasks · 5 open' in p.locator('main').inner_text()
        click('Project brief')
        assert p.get_by_role('checkbox').count()==3
        p.get_by_label('Internal notes').fill('private note')
        click('Client reply')
        p.get_by_label('Question 1',exact=True).fill('Do you want booking now?')
        click('Copy reply')
        if width>400:
            result=p.evaluate('navigator.clipboard.readText()')
        else:
            result=p.get_by_label('Select and copy').input_value()
            click('Close')
        assert 'private note' not in result and 'Do you want booking now?' in result
        click('Findings')
        p.locator('.finding').filter(has_text='Maybe add booking').click()
        p.get_by_role('combobox',name='Status').select_option('Confirmed')
        click('Apply changes')
        assert '4 tasks' in p.locator('main').inner_text()
        click('Clear review')
        p.get_by_role('dialog').get_by_text('Clear review',exact=True).click()
        box=p.locator('#request')
        assert box.input_value()==''
        for s in ('   ','z'*10001):
            box.fill(s)
            click('Review request')
            assert p.get_by_role('alert').is_visible() and box.input_value()==s
        box.fill('<b>Hi</b> No online payments.')
        click('Review request')
        assert '<b>Hi</b>' in p.locator('.source').inner_text()
        assert '0 tasks' in p.locator('main').inner_text()
        print('Requests during review',requests)
        assert not requests
        click('Clear review')
        p.get_by_role('dialog').get_by_text('Clear review',exact=True).click()
        click('Mobile app')
        click('Deep review')
        snap('deep')
        click('Review request')
        p.locator('.finding').filter(has_text='Budget').wait_for()
        assert len(requests)==1 and requests[0].endswith('/api/analyze'),requests
        snap('server')
        p.get_by_role('button',name='Unclear',exact=False).first.click()
        p.get_by_label('Find in review').fill('Booking')
        assert p.locator('.finding').count()==1
        click('Project brief')
        p.emulate_media(media='print')
        assert p.locator('.print').is_visible()
        assert '₹85,000' in p.locator('.print').inner_text()
        p.emulate_media(media='screen')
        with p.expect_download() as download:
            click('Save .txt')
        assert '₹85,000' in download.value.path().read_text(encoding='utf8')
        click('Clear review')
        p.get_by_role('dialog').get_by_text('Clear review',exact=True).click()
        p.locator('input[type=file]').set_input_files(dict(name='sample.txt',mimeType='text/plain',buffer=b'Build a blog.'))
        p.route('**/api/analyze',lambda r:r.abort())
        click('Deep review')
        click('Review request')
        p.get_by_role('alert').wait_for()
        assert box.input_value()=='Build a blog.'
        click('Private')
        click('Review request')
        assert '1 task' in p.locator('main').inner_text()
        print('Deep review, filter, print, download, import and error recovery passed')
        c.close()
    browser.close()


