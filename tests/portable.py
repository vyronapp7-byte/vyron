import os,pathlib,subprocess,tempfile,time,socket
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as temp,sync_playwright() as pp:
 srv=subprocess.Popen(['node','generated/servidor.cjs'],env={**os.environ,'PORT':'4477','DB':temp+'/test.sqlite','STRIPE_TEST_KEY':''})
 try:
  b=pp.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
  for i in range(50):
   try: socket.create_connection(('127.0.0.1',4477),timeout=.2).close();break
   except OSError: time.sleep(.2)
  for source in [pathlib.Path('release/VYRON.html').absolute().as_uri(),'http://localhost:4477']:
   p=b.new_page(viewport=dict(width=390,height=844),accept_downloads=True)
   p.set_default_timeout(4500)
   p.goto(source)
   p.get_by_title('Descargas').click()
   for label,name in [('Descargar para PC','VYRON-0.3-Windows.exe'),('Descargar APK de prueba','VYRON-0.3-Android.apk')]:
    with p.expect_download() as dl:
     p.get_by_text(label,exact=True).click()
    assert dl.value.suggested_filename==name
    assert dl.value.path().read_bytes()==pathlib.Path('dist/'+name).read_bytes()
    print(name,'OK')
   p.close()
 finally:
  srv.terminate()
  srv.wait()
