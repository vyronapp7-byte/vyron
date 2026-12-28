"""VYRON 0.3. Comprobar la interfaz con Chromium después de npm run build."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

native = Path('generated/native.html').read_text()
assert 'data-native' in native
for label in ['Descargar app','Descargar para PC','Descargar APK','Descargas','Instalar web','vyronDownload']:
    assert label not in native, label
    assert label in Path("release/VYRON.html").read_text(), label

with TemporaryDirectory() as temp, sync_playwright() as pp:
    # Even if the native DOM marker disappears, the native build must have no downloads.
    path = Path(temp) / 'VYRON.html'
    path.write_text(native.replace(' data-native',''))
    b = pp.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    errors=[]
    for w in [2048,320,390,1280,2560]:
        p=b.new_page(viewport=dict(width=w,height=1100 if w>=1600 else 810), timezone_id='Europe/Madrid',has_touch=w<500,is_mobile=w<500,reduced_motion="reduce")
        p.set_default_timeout(10000)
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(path.absolute().as_uri()+'?v=0.3')
        p.wait_for_selector('.lineup')
        def check_bounds():
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'), w
            assert p.evaluate("Array.from(document.querySelectorAll('.dialog,.overview>*,.mobilebar')).every(e=>e.scrollWidth<=e.clientWidth+1)"),w
        def close():
            p.get_by_label("Cerrar",exact=True).click()
        def click(label):
            p.get_by_text(label,exact=True).first.click()
        check_bounds()
        assert 'Descargar' not in p.locator('body').inner_text()
        assert '0.3' in p.title()
        assert p.locator('.ex-row').count()==6
        if w>=1600:
            assert p.locator('.home').bounding_box()['width']>w*.84
            assert p.locator('.lineup').bounding_box()['y']==p.locator('.week').bounding_box()['y']
            assert p.locator('.side-month').is_visible()
            assert p.evaluate("document.querySelector('aside').scrollHeight<=innerHeight+1")
            p.get_by_title('Avanzar un mes').click()
            p.get_by_title('Retroceder un mes').click()
            p.locator('.mini-days .did').first.click()
            p.wait_for_selector('.history .cal')
            p.locator('.n0:visible').click()
        p.locator('.ex-row').first.click()
        check_bounds()
        assert p.locator('.log-entry').count()>0
        p.locator('.log-entry').first.click()
        p.wait_for_selector('.dialog')
        close()
        p.get_by_label('Periodo muscular').select_option('28')
        total=sum(int(s) for s in p.locator('.ring-list b').all_text_contents())
        assert int(p.locator('.ring strong').inner_text())==total
        p.locator('.ring-list button').first.click()
        assert '%' in p.locator('.ring strong').inner_text()
        p.locator('button.ring-footer').click()
        close()
        click('Calculadora de discos')
        p.get_by_label('Peso total en kg').fill('62,5')
        assert '21,25 kg por lado' in p.locator('.plate-result').inner_text()
        p.locator('.plate-choices button').last.click()
        assert 'faltan 2,5 kg' in p.locator('.plate-result').inner_text()
        check_bounds()
        close()
        click('Planificar semana')
        check_bounds()
        assert p.locator('.plan-list select').count()==7
        p.locator('.plan-list select').first.select_option(label='Pierna A')
        p.locator('.plan-list select').last.select_option(label='Tirón A')
        click('Guardar semana')
        p.reload()
        p.wait_for_selector('.lineup')
        assert 'Pierna A'==p.locator('.hero h2').inner_text()
        click('Planificar semana')
        assert p.locator('.plan-list select').last.locator('option:checked').inner_text()=='Tirón A'
        close()
        click('Empezar entrenamiento')
        click('Discos')
        close()
        p.locator('.n0:visible').click()
        assert 'Sesión en curso' in p.locator('.lineup').inner_text()
        if w<996: p.locator('.mobilebar .avatar').click()
        else: p.locator('.n6').click()
        assert 'Descargas' not in p.locator('body').inner_text()
        click('Tema claro')
        p.locator('.n0:visible').click()
        assert p.locator('.light .lineup').is_visible()
        check_bounds()
        p.evaluate("""const row=JSON.parse(localStorage['vyron3-guest']);Object.assign(row.data,{history:[],routines:[],active:null,next:null,schedule:{},demo:false});localStorage['vyron3-guest']=JSON.stringify(row)""")
        p.reload()
        p.wait_for_selector('.lineup')
        check_bounds()
        assert p.locator('.ring strong').inner_text()=='0'
        click('Planificar semana')
        assert 'Primero crea' in p.locator('.dialog').inner_text()
        print('Panel, controles, historial, ajustes y perfil vacío',w,'OK',flush=True)
        p.close()
    assert not errors,errors
    b.close()
