"""Portable UI checks, with iOS standalone / display-mode and audio probes."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from zipfile import ZipFile
import os
native=Path('generated/native.html')
assert ZipFile('dist/VYRON-0.3-Android.apk').read('assets/VYRON.html')==native.read_bytes()
assert native.read_bytes() in Path('dist/VYRON-0.3-Windows.exe').read_bytes()
errors=[]
with sync_playwright() as pp:
 b=pp.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for width,mode in [(360,'ios'),(390,'android'),(320,'standalone'),(1024,'windows'),(1366,'browser')]:
  p=b.new_page(viewport=dict(width=width,height=810),is_mobile=width<500,has_touch=width<500)
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.set_default_timeout(5800)
  p.add_init_script('''window.tones=[];const start=OscillatorNode.prototype.start; OscillatorNode.prototype.start=function(...args){tones.push(this.frequency.value);return start.apply(this,args)};''')
  if mode=='ios':p.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})")
  if mode=='standalone':p.add_init_script("""const check=window.matchMedia.bind(window);window.matchMedia=(q)=>q.includes('display-mode: standalone')?check('(min-width:1px)'):check(q)""")
  src=native if mode in ('android','windows') else Path('release/VYRON.html')
  p.goto(src.absolute().as_uri())
  p.wait_for_selector('.dailybars')
  assert p.locator('[title="Descargas"]').count()==(1 if mode=='browser' else 0)
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.locator('.activity-tabs button').nth(1).click()
  for period in (14,28,7):
   p.locator('[aria-label="Periodo diario"]').select_option(str(period))
   assert p.locator('.dailybars button').count()==period
   assert p.evaluate('document.body.scrollWidth <= innerWidth')
  p.locator('[aria-label="Periodo anterior"]').click()
  p.locator('[aria-label="Periodo siguiente"]').click()
  p.locator('.muscle:not([data-level="0"])').first.click()
  p.locator('.split-detail .search-item').first.click()
  p.wait_for_selector('.dialog')
  p.get_by_label('Cerrar').click()
  p.keyboard.press('Control+k')
  p.get_by_label('Buscar en VYRON').fill('sonido')
  p.keyboard.press('Enter')
  p.wait_for_selector('.switchrow')
  if mode!='browser':assert p.get_by_text('Descargas',exact=True).count()==0
  p.locator('[aria-label="Aviso de prueba"]').select_option('rest')
  p.evaluate('tones.length=0')
  p.get_by_title('Escuchar aviso').click()
  assert p.evaluate('tones.length')==9
  p.get_by_text('Bruma',exact=True).click()
  p.get_by_role('switch',name='Sonidos de entrenamiento').click()
  p.get_by_role('switch',name='Animaciones').click()
  p.evaluate('tones.length=0')
  p.locator('.n0:visible').click()
  assert p.evaluate("tones.length===0&&document.documentElement.classList.contains('still')")
  p.reload()
  p.wait_for_selector('.dailybars')
  assert p.evaluate("document.getAnimations().length===0")
  print(mode,width,'OK',flush=True)
  p.close()
 assert not errors,errors
