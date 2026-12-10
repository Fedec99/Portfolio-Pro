from playwright.sync_api import sync_playwright
from pathlib import Path
url=(Path(__file__).resolve().parents[1] / 'index.html').as_uri()
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(url);page.wait_for_timeout(1200)
 page.screenshot(path='Portfolio-desktop.png')
 assert page.locator('.project-card:visible').count()==13
 page.locator('[data-filter="Full stack"]').click()
 assert page.locator('.project-card:visible').count()==3
 page.locator('#project-search').fill('websocket')
 assert page.locator('.project-card:visible').count()==1
 page.locator('#project-search').fill('azerty')
 assert page.locator('#empty').is_visible()
 page.locator('#clear').click()
 assert page.locator('.project-card:visible').count()==13
 page.locator('#language').click()
 assert page.locator('html').get_attribute('lang')=='en'
 assert page.locator('#results').inner_text()=='13 projects'
 page.locator('#theme').click()
 assert page.locator('html').get_attribute('data-theme')=='light'
 page.reload();assert page.locator('html').get_attribute('lang')=='en'
 assert page.locator('html').get_attribute('data-theme')=='light'
 page.locator('#language').click();page.locator('#theme').click()
 page.locator('#portfolio').scroll_into_view_if_needed();page.wait_for_timeout(1000)
 page.screenshot(path='Portfolio-progetti.png')
 page.locator('[data-project="orbit"] summary').click()
 assert page.locator('[data-project="orbit"] details').get_attribute('open') is not None
 page.locator('[data-project="orbit"] summary').click()
 for w in [1440,1024,768,600,390,320]:
  page.set_viewport_size({'width':w,'height':850});page.wait_for_timeout(200)
  dims=page.evaluate('({width:innerWidth, scroll:document.documentElement.scrollWidth})')
  print(w,dims)
  assert dims['scroll']<=dims['width']+1,dims
 page.set_viewport_size({'width':390,'height':844});page.goto(url);page.wait_for_timeout(800)
 page.screenshot(path='Portfolio-mobile.png')
 page.locator('#menu').click();assert page.locator('#nav').is_visible()
 page.locator('#nav a[href="#skills"]').click();assert not page.locator('#nav').is_visible()
 page.wait_for_timeout(1200);assert page.locator('#nav a[href="#skills"]').get_attribute('aria-current')=='location'
 page.evaluate("window.scrollTo(0,0)")
 page.locator('#menu').click();page.keyboard.press('Escape');assert not page.locator('#nav').is_visible()
 assert not errors, errors
 nojs=b.new_page(java_script_enabled=False, viewport={'width':390,'height':844})
 nojs.goto(url);assert nojs.locator('.project-card:visible').count()==13
 print('PASS: 13 projects, filter, search, empty state, reset, theme + persistence, language, details, mobile nav, responsive widths, no JS, no page errors.')
 b.close()
