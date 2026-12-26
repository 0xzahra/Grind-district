"""Local browser regression; use a production-flag Vite preview built with VITE_TRACKING=1.
No production requests or real player identities. Usage: CHROMIUM_EXECUTABLE=/path/to/chromium python tests/privacy-consent.browser.py http://127.0.0.1:47331
"""
import os, sys, json
from playwright.sync_api import sync_playwright
BASE=sys.argv[1]
BROWSER=os.environ['CHROMIUM_EXECUTABLE']
KEY='gd.analytics.consent.v1'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=BROWSER,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    def new(width,height):
        context=browser.new_context(viewport={'width':width,'height':height},device_scale_factor=1,is_mobile=width<500,has_touch=width<500)
        page=context.new_page(); posts=[]; errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        def route(r):
            url=r.request.url
            if not url.startswith(BASE+'/'):
                r.abort(); return
            if '/api/' in url:
                if '/api/track' in url and r.request.method=='POST':
                    posts.append(r.request.post_data_json)
                r.fulfill(status=200,content_type='application/json',body=json.dumps({'stored':0})); return
            r.continue_()
        page.route('**/*',route)
        page.goto(BASE+'/?src=privacy-test',wait_until='domcontentloaded',timeout=60000)
        page.locator('#entry').wait_for(state='visible',timeout=30000)
        page.get_by_role('button',name='Reject optional',exact=True).wait_for()
        return context,page,posts,errors
    def get(page,k):
        return page.evaluate('(key)=>localStorage.getItem(key)',k)
    def check_no_tracking(page,posts):
        assert not posts, posts
        assert get(page,'gd.events.buffer') is None
        assert get(page,'gd.attribution') is None
        assert get(page,'gd.analytics.visitor.v1') is None
        assert get(page,'gd.firstCourseStarted') is None
    c,page,posts,errs=new(390,844)
    page.wait_for_timeout(3500)
    check_no_tracking(page,posts)
    assert get(page,'gd.guestId')
    original_guest=get(page,'gd.guestId')
    banner=page.locator('.gd-privacy-banner').bounding_box()
    cta=page.locator('#try-lesson').bounding_box()
    assert banner and cta and banner['y']+banner['height'] < cta['y'], (banner,cta)
    page.screenshot(path='/tmp/gd-privacy-consent-phone.png')
    page.get_by_role('button',name='Reject optional',exact=True).click()
    assert json.loads(get(page,KEY))['choice']=='no'
    page.get_by_role('button',name='Try First Lesson',exact=True).click()
    page.get_by_role('button',name='18+ · Full city',exact=True).click()
    page.wait_for_url('**/watch.html?lesson=internet&starter=1',timeout=40000)
    page.wait_for_timeout(3500)
    check_no_tracking(page,posts)
    assert get(page,'gd.guestId')==original_guest
    assert not errs,errs
    print('PASS 390×844: no consent and reject; adult guest lesson opens without optional tracking',flush=True)
    c.close()
    c,page,posts,errs=new(390,844)
    page.get_by_role('button',name='Accept analytics',exact=True).click()
    page.wait_for_timeout(3500);check_no_tracking(page,posts)
    page.get_by_role('button',name='Try First Lesson',exact=True).click()
    page.get_by_role('button',name='Under 13 · Junior Campus',exact=True).click()
    page.locator('#junior-campus').wait_for(state='visible')
    page.wait_for_timeout(3500);check_no_tracking(page,posts)
    assert not errs,errs
    print('PASS 390×844: adult choice not made; Junior Campus remains available and analytics off',flush=True)
    c.close()
    c,page,posts,errs=new(1280,800)
    page.screenshot(path='/tmp/gd-privacy-consent-desktop.png')
    page.get_by_role('button',name='Accept analytics',exact=True).click()
    page.wait_for_timeout(3500);check_no_tracking(page,posts)
    original_guest=get(page,'gd.guestId')
    page.get_by_role('button',name='Try First Lesson',exact=True).click()
    page.get_by_role('button',name='18+ · Full city',exact=True).click()
    page.wait_for_url('**/watch.html?lesson=internet&starter=1',timeout=40000)
    page.wait_for_timeout(4000)
    assert posts, 'No post after adult opt-in'
    for batch in posts:
        assert batch['consent']['choice']=='yes' and batch['consent']['version']==1
        for event in batch['events']:
            assert event['anon_id']!=original_guest
            assert event['at']>=batch['consent']['at']
    assert get(page,'gd.analytics.visitor.v1') and get(page,'gd.analytics.visitor.v1')!=original_guest
    page.goto(BASE+'/',wait_until='domcontentloaded',timeout=60000)
    page.locator('#entry').wait_for(state='visible')
    page.locator('.en-more summary').click()
    page.get_by_role('button',name='Privacy choices',exact=True).click()
    page.locator('#gd-privacy-settings').wait_for(state='visible')
    page.get_by_role('button',name='Reject optional',exact=True).click()
    assert json.loads(get(page,KEY))['choice']=='no'
    posts.clear()
    page.wait_for_timeout(4000)
    check_no_tracking(page,posts)
    assert get(page,'gd.guestId')==original_guest
    assert not errs,errs
    page.reload(wait_until='domcontentloaded');page.locator('#entry').wait_for(state='visible')
    assert not page.locator('.gd-privacy-banner').count()
    page.wait_for_timeout(3500);check_no_tracking(page,posts)
    print('PASS 1280×800: adult opt-in sends consented pseudonymous batches, withdrawal stops/clears, persists after reload',flush=True)
    c.close()
    c,page,posts,errs=new(390,844)
    page.get_by_role('button',name='Reject optional',exact=True).click()
    page.locator('.en-more summary').click()
    page.locator('.en-signin').click()
    page.get_by_role('button',name='13–17 · Teen Campus',exact=True).click()
    page.locator('#junior-campus').wait_for(state='visible')
    assert not page.locator('#login-dlg').count()
    check_no_tracking(page,posts)
    assert not errs,errs
    print('PASS 390×844: sign-in route sends a teen to learning without opening the account form',flush=True)
    c.close();browser.close()
