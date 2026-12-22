# Run against pnpm start with uv run --with playwright tests/export.py
from playwright.sync_api import sync_playwright
import json
from time import monotonic

base = 'http://127.0.0.1:4178/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    desktop = browser.new_page(viewport={'width':960,'height':640})
    desktop.goto(base)
    desktop.wait_for_selector('.open-shelf[data-near=true]', state='attached')
    assert desktop.locator('.markers').is_hidden()
    assert desktop.locator('.room-items').is_hidden()
    assert desktop.locator('.directions img').count() == 4
    assert 'Press Space to interact with items or dialogue.' in desktop.locator('.instructions').inner_text()
    assert 'Press Esc to start the introduction.' in desktop.locator('.instructions').inner_text()
    for first in ['d', 'Space']:
        if first == 'Space':
            desktop.keyboard.press(first)
            desktop.wait_for_selector('.speech .words')
        started=monotonic()
        desktop.keyboard.down('d')
        desktop.wait_for_selector('.open-shelf[data-near=false]',state='attached',timeout=1500)
        desktop.keyboard.up('d')
        assert desktop.locator('.speech .words').is_visible()
        assert desktop.locator('.room-items').is_hidden()
        desktop.wait_for_selector('.open-shelf',timeout=2000)
        assert 0.9 <= monotonic()-started < 1.9
        desktop.reload()
        desktop.wait_for_selector('.open-shelf[data-near=true]',state='attached')
    desktop.keyboard.press('Space')
    desktop.wait_for_function('''() => document.querySelector('.words')?.innerText.includes('Vicente Matus')''')
    greeting = monotonic()
    assert desktop.locator('.markers').is_hidden()
    assert desktop.locator('.room-items').is_hidden()
    desktop.wait_for_selector('.open-shelf',timeout=4500)
    assert monotonic()-greeting >= 2.7
    assert desktop.locator('#item-github').is_visible()
    github=desktop.locator('#item-github')
    assert desktop.locator('.room-items[inert], .markers[inert]').count()==2
    github.click(force=True)
    assert desktop.locator('.link-prompt, .action-key').count()==0
    assert desktop.locator('.open-shelf').evaluate("el=>getComputedStyle(el).backgroundColor") != 'rgb(32, 41, 88)'
    if desktop.locator('.speech .advance[aria-label="Show full text"]').count():
        desktop.keyboard.press('Space')
    desktop.wait_for_selector('.speech .advance[aria-label="Next"]')
    assert 'Chile’s largest hackathon' in desktop.locator('.speech .words').inner_text()
    assert 'Velum Labs' in desktop.locator('.speech .words').inner_text()
    desktop.keyboard.press('Space')
    desktop.locator('.speech .words').filter(has_text='founding engineer').wait_for(timeout=2500)
    desktop.keyboard.press('Escape')
    photo_requests=[]
    desktop.on('request', lambda req: photo_requests.append(req.url) if '/room/photos/' in req.url else None)
    desktop.locator('#item-flickr').click()
    photos=desktop.locator('.photos[open]')
    photos.wait_for(timeout=2000)
    photos.get_by_role('button',name='Photo information').click()
    gallery=json.loads(open('src/room/photos.json').read())
    expected_requests=set()
    for index,photo in enumerate(gallery):
        assert photos.locator('h2').text_content() == photo['title']
        assert photos.locator('p').text_content() == photo['description']
        image=photos.locator('.photo-frame > img:not([hidden])')
        assert image.get_attribute('src') == '/room/photos/'+photo['id']+'.webp'
        image.evaluate('img => img.decode()')
        assert image.evaluate('''img => {
            const {width,height}=img.getBoundingClientRect()
            return Math.abs(width - height * img.naturalWidth / img.naturalHeight) < 1
                && getComputedStyle(img).objectFit === 'contain'
        }''')
        nearby={base+'room/photos/'+gallery[i%len(gallery)]['id']+'.webp' for i in range(index-2,index+3)}
        loaded=photos.locator('.photo-frame > img').evaluate_all('''async images=>{
            await Promise.all(images.map(img=>img.decode()))
            return images.map(img=>img.src)
        }''')
        assert set(loaded)==nearby
        expected_requests.update(nearby)
        assert set(photo_requests)==expected_requests
        assert image.bounding_box()['y']+image.bounding_box()['height'] < photos.locator('nav').bounding_box()['y']
        desktop.keyboard.press('ArrowRight')
    assert photos.locator('h2').text_content() == gallery[0]['title']
    photos.get_by_role('button',name='Previous photo').click()
    assert photos.locator('h2').text_content() == gallery[-1]['title']
    desktop.keyboard.press('Escape')
    desktop.wait_for_selector('.photos',state='detached')
    desktop.locator('#item-spotify').click()
    music=desktop.locator('.music[open]')
    music.wait_for(timeout=2000)
    desktop.wait_for_function('''() => {
        const covers = document.querySelectorAll('.records img');
        return covers.length === 48 && [...covers].every(img => img.naturalWidth > 0);
    }''')
    desktop.keyboard.press('ArrowRight')
    assert 'The Low End Theory' in music.locator('footer').inner_text()
    assert music.locator('footer a').get_attribute('href').endswith('/1p12OAWwudgMqfMzjMvl2a')
    desktop.keyboard.press('End')
    assert music.locator('.records').evaluate('grid => grid.scrollTop > 0 && grid.scrollTop + grid.clientHeight >= grid.scrollHeight - 1')
    assert '3rd Eye Vision' in music.locator('footer').inner_text()
    desktop.keyboard.press('Escape')
    desktop.wait_for_selector('.music',state='detached')
    desktop.locator('#item-github').click()
    def check_choice(label):
        desktop.wait_for_function('''label => {
            const [yes,no] = document.querySelectorAll('.choices img');
            const [active,other] = label === 'Yes' ? [yes,no] : [no,yes];
            const a = active.getBoundingClientRect(), b = other.getBoundingClientRect();
            return document.querySelector('.choices [data-selected=true] .answer').innerText === label &&
              a.width > 1.4*b.width && a.top < b.top;
        }''',arg=label,timeout=2000)
    check_choice('Yes')
    desktop.keyboard.press('ArrowRight')
    check_choice('No')
    desktop.locator('.choices button').first.hover()
    check_choice('Yes')
    desktop.keyboard.press('ArrowRight')
    desktop.keyboard.press('Enter')
    desktop.wait_for_selector('.link-prompt',state='detached')
    desktop.locator('canvas').click(position={'x':180,'y':60})
    assert desktop.locator('.exit-stairs').count()==0
    assert desktop.locator('.open-shelf .action-key.keyboard').is_visible()
    assert desktop.locator('.exit-stairs .action-key').count() == 0
    assert desktop.locator('.speech, .library').count() == 0
    assert 'Curriculum' in desktop.locator('.open-shelf').inner_text()
    desktop.locator('canvas').click(position={'x':180,'y':60})
    desktop.keyboard.press('Space')
    bio=desktop.locator('.curriculum[open]')
    bio.wait_for(timeout=2000)
    assert 'Vicente Matus' in bio.inner_text() and 'hip hop culture' in bio.inner_text()
    assert desktop.locator('.speech').count()==0
    bio.get_by_role('link',name='Puente OS').click()
    desktop.wait_for_selector('.link-prompt[open]')
    desktop.keyboard.press('Escape')
    bio.get_by_role('button',name='Close').click(timeout=2000)
    desktop.keyboard.down('d')
    desktop.wait_for_selector('#item-linkedin[data-near=true]',timeout=2500)
    desktop.keyboard.up('d')
    desktop.locator('.open-shelf[data-near=false]').click(timeout=2000)
    desktop.locator('.curriculum[open]').filter(has_text='Vicente Matus').wait_for(timeout=2000)
    desktop.keyboard.press('Escape')
    desktop.keyboard.press('Space')
    desktop.wait_for_selector('.link-prompt[open]')
    desktop.context.route('https://linkedin.com/**',lambda route: route.fulfill(body='test'))
    desktop.evaluate('''() => {
        const open=window.open.bind(window);
        window.open=(url,target)=>{
            window.lastOpen={url,time:performance.now()};
            return open(url,target);
        };
    }''')
    for _ in range(2):
        with desktop.expect_popup(timeout=3500) as popup:
            started=desktop.evaluate('performance.now()')
            desktop.keyboard.press('Space')
            desktop.wait_for_selector('.link-loading[open] img',timeout=700)
            assert 'LinkedIn' in desktop.locator('.link-loading').inner_text()
            desktop.wait_for_timeout(450)
            assert desktop.evaluate('!window.lastOpen')
        result=desktop.evaluate('window.lastOpen')
        assert result['time']-started >= 850
        assert result['url']==desktop.locator('#item-linkedin').get_attribute('href')
        popup.value.wait_for_url('https://linkedin.com/**',timeout=3000)
        assert popup.value.evaluate('window.opener === null')
        popup.value.close()
        desktop.evaluate('window.lastOpen=null')
    desktop.keyboard.press('Space')
    desktop.wait_for_selector('.link-loading[open]')
    desktop.keyboard.press('Escape')
    desktop.wait_for_selector('.link-loading',state='detached')
    desktop.wait_for_timeout(900)
    assert desktop.evaluate('!window.lastOpen')
    desktop.evaluate('window.open=()=>null')
    desktop.keyboard.press('Space')
    desktop.wait_for_selector('.link-loading a',timeout=2000)
    desktop.locator('.link-loading button').click()
    desktop.close()
    print('Desktop tutorial, bookshelf, WASD and Space passed')

    for js in [False, True]:
        page = browser.new_page(java_script_enabled=js, viewport={'width':390,'height':844}, has_touch=True)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
        page.goto(base)
        assert page.locator('#profile, .read, .skip, a[href="#profile"]').count() == 0
        assert page.locator('[rel=canonical]').get_attribute('href') == 'https://vicentematus.cl/'
        person = json.loads(page.locator('[type="application/ld+json"]').text_content())
        assert person['@type']=='Person' and person['worksFor']['name']=='Puente OS'
        assert page.locator('.room canvas').is_visible() == js
        if js:
            page.wait_for_selector('.open-shelf[data-near=true]', state='attached')
            assert page.locator('canvas').evaluate('(c) => c.width === 960 && c.height === 640')
            signature=page.locator('.signature')
            assert signature.inner_text()=='Vicente Matus'
            assert signature.locator('img').get_attribute('src')=='/room/art/mars.gif'
            box=signature.bounding_box()
            controls=page.locator('.room > .controls').bounding_box()
            assert controls['y']+controls['height'] <= box['y']+1
            assert box['y']+box['height'] <= page.viewport_size['height']+1
            assert page.evaluate('document.documentElement.scrollHeight <= innerHeight')
        else:
            assert 'Enable JavaScript' in page.locator('body').inner_text()
        print(js,errors)
        assert not errors
        if js:
            mobile_gallery=browser.new_page(viewport=page.viewport_size,has_touch=True)
            mobile_gallery.goto(base+'#photos')
            next_photo=mobile_gallery.get_by_label('Next photo')
            next_photo.wait_for()
            target=next_photo.bounding_box()
            for photo in gallery[1:10]:
                mobile_gallery.touchscreen.tap(target['x']+target['width']/2,target['y']+target['height']/2)
                assert mobile_gallery.locator('.photo-frame > img:visible').get_attribute('alt')==photo['title']
            mobile_gallery.close()
            page.goto(base+'#music')
            music=page.locator('.music[open]')
            music.get_by_role('button',name='Modal Soul by Nujabes').tap(timeout=3000)
            assert 'Nujabes' in music.locator('footer').inner_text()
            music.get_by_role('button',name='Close').tap()
            assert not music.count()
            page.goto(base)
            page.wait_for_selector('.open-shelf[data-near=true]', state='attached')
            assert page.locator('.instructions .touch img').is_visible()
            page.locator('.tutorial .advance').tap()
            page.wait_for_selector('.speech .words')
            page.evaluate("window.open = () => null")
            page.wait_for_selector('#item-github')
            page.locator("#item-github").tap(force=True)
            assert page.locator('.link-prompt').count()==0
            page.keyboard.press('Escape')
            page.locator("#item-github").tap()
            prompt=page.locator('.link-prompt')
            assert signature.bounding_box()==box
            assert prompt.locator('.speaker').count()==0
            assert prompt.locator('.answer').all_inner_texts()==['Yes','No']
            scene=page.locator('.scene').bounding_box()
            shade=prompt.locator('.prompt-scene').bounding_box()
            assert all(abs(shade[k]-scene[k])<1 for k in scene)
            prompt.get_by_role('button',name='Right').tap()
            assert prompt.locator('[data-selected=true]').inner_text()=='No'
            prompt.locator('.action').tap()
            assert not prompt.count()
            assert not page.evaluate("localStorage.getItem('openWebLinks')")
            page.locator("#item-github").tap()
            prompt.get_by_role('button',name='No',exact=True).tap()
            page.locator("#item-github").tap()
            prompt.get_by_role('button',name='Yes',exact=True).tap()
            assert page.locator('.link-loading').count()==0
            assert page.evaluate("localStorage.getItem('openWebLinks')") == "yes"
            page.reload()
            page.wait_for_selector('.open-shelf[data-near=true]', state='attached')
            assert page.locator('#item-github').is_hidden()
            page.keyboard.down('Escape')
            page.wait_for_selector('.speech .words',timeout=1500)
            page.keyboard.down('Escape')
            page.keyboard.up('Escape')
            page.locator('.speech .words').filter(has_text='Vicente Matus').wait_for(timeout=1500)
            assert page.locator('.room-items').is_hidden()
            page.keyboard.press('Escape')
            page.wait_for_selector(".open-shelf[data-near=true]")
            page.evaluate("window.open = () => null")
            page.locator("#item-github").tap()
            assert not page.locator(".link-prompt").is_visible()
            page.keyboard.press('Escape')
            page.keyboard.press('e')
            assert page.locator('.curriculum[open]').is_visible()
            page.keyboard.press('Escape')

            assert page.locator('.controls').evaluate("""area => {
                const pad = area.querySelector('.pad')
                const {left, top, right, bottom} = pad.getBoundingClientRect()
                const corners = [left+4,right-4].flatMap(x =>
                    [top+4,bottom-4].map(y => document.elementFromPoint(x,y)))
                return corners.every(el => el === pad)
                    && [area,...corners].every(el => ['touchstart','selectstart','contextmenu'].every(type =>
                        !el.dispatchEvent(new Event(type, {bubbles:true, cancelable:true}))))
            }""")
            buttons = page.locator('.controls button')
            assert buttons.count() == 5
            for button in buttons.all():
                assert button.evaluate("""button => {
                    const sprite = button.querySelector('img')
                    return getComputedStyle(button).userSelect === 'none'
                        && getComputedStyle(sprite).pointerEvents === 'none'
                        && ['contextmenu', 'dragstart'].every(type =>
                            !sprite.dispatchEvent(new Event(type, {bubbles:true, cancelable:true})))
                }""")
            page.locator('.pad [aria-label="Left"]').hover()
            page.mouse.down()
            page.wait_for_selector('.open-shelf[data-near=false]',state='attached')
            page.wait_for_timeout(650)
            page.mouse.up()
            page.locator('.open-shelf[data-near=false]').tap(timeout=2000)
            page.locator('.curriculum[open]').filter(has_text='Vicente Matus').wait_for(timeout=2000)
            page.keyboard.press('Escape')
            page.locator('.action').tap()
            assert page.locator('.village, .exit-stairs, .link-loading').count()==0
            print('Mobile room exit locked, no touch loading delay')
    browser.close()
