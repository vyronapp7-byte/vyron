"""Run after npm run build. Requires playwright and Chromium."""
import os,pathlib,subprocess,tempfile,time,urllib.request
from playwright.sync_api import sync_playwright
base="http://localhost:4388"
with tempfile.TemporaryDirectory() as temp,sync_playwright() as pp:
 srv=subprocess.Popen(['node','server.mjs'],env={**os.environ,'PORT':'4388','DB':temp+'/test.sqlite','STRIPE_TEST_KEY':'','BASE_URL':base})
 try:
  import socket
  for _ in range(100):
   try: socket.create_connection(("127.0.0.1",4388),timeout=.1).close();break
   except OSError: time.sleep(.1)
  b=pp.chromium.launch(executable_path=os.environ.get("CHROMIUM"))
  errors=[]
  def view(w):
   p=b.new_page(viewport=dict(width=w,height=850),accept_downloads=True)
   p.set_default_timeout(3700)
   p.on('pageerror',lambda e: errors.append(str(e)))
   p.goto(base)
   return p
  def click(t):p.get_by_text(t,exact=True).last.click()
  for w in [360,390,768,1024,1440]:
   p=view(w)
   p.wait_for_selector('h1')
   for k in ['n1','n4','n3','n0']:
    p.locator('.'+k+':visible').click()
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'),(w,k)
   p.get_by_title('Descargas').click() if w<996 else click('Descargar app')
   assert p.locator('a[download]').count()==2
   p.locator('.n0:visible').click()
   click("Empezar entrenamiento")
   p.get_by_label("kg serie 1",exact=True).first.fill("55")
   p.get_by_label("reps serie 1",exact=True).first.fill("8")
   p.get_by_label("Marcar serie 1",exact=True).first.click()
   p.wait_for_selector('.complete')
   p.reload()
   p.wait_for_selector('.complete')
   click('Finalizar');click('Guardar entrenamiento')
   p.wait_for_selector('.dialog')
   assert '440 kg' in p.locator('.dialog').inner_text()
   p.get_by_label('Cerrar').click()
   p.locator('.n1:visible').click()
   click('Crear rutina');p.get_by_placeholder('Nombre de la rutina').fill('Sesión de prueba')
   click('+ Ejercicio');click('Flexiones');click('Guardar')
   p.get_by_text('Sesión de prueba',exact=True).wait_for()
   print(w,'OK',flush=True)
   p.close()
  p=view(1280)
  click('Iniciar sesión');click('Registrarme')
  p.locator('[name=name]').fill('Ana')
  p.locator('[name=email]').fill('ana@example.test')
  p.locator('[name=password]').fill('1234567890abc')
  p.locator('form .btn').click()
  click('Ya la he guardado')
  p.get_by_text('Hola, Ana',exact=False).wait_for()
  click('Ver planes');click('Probar Premium')
  p.wait_for_timeout(800)
  p.reload()
  p.get_by_text('VYRON Premium',exact=True).first.wait_for()
  assert p.evaluate("navigator.serviceWorker.ready.then(()=>true)")
  p.context.set_offline(True)
  p.reload()
  p.wait_for_selector('h1')
  print("Registro y PWA sin conexión OK")
  assert not errors,errors
 finally:
  srv.terminate()
  srv.wait()

