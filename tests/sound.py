"""Measure the generated audio in Chromium at default gain."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pp:
 b=pp.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 p=b.new_page()
 p.set_default_timeout(9000)
 p.add_init_script('''
 const orig=AudioNode.prototype.connect;
 window.peaks=[];
 AudioNode.prototype.connect=function(node,...args){
 if(node===this.context.destination && !window.meter){
   window.meter=this.context.createAnalyser();
   meter.fftSize=2048;
   orig.call(this,meter);
   const v=new Float32Array(2048);
   setInterval(()=>{meter.getFloatTimeDomainData(v);peaks.push(Math.max(...v.map(Math.abs)))},10)
 }
 return orig.call(this,node,...args)
 }
 ''')
 p.goto(Path('generated/native.html').absolute().as_uri())
 p.locator('.n6:visible').click()
 for timbre in ['Pulso','Bruma']:
  p.get_by_text(timbre,exact=True).click()
  p.wait_for_timeout(1000)
  for event in ['start','set','rest','finish']:
   p.get_by_label('Aviso de prueba').select_option(event)
   p.evaluate('peaks.length=0')
   p.get_by_title('Escuchar aviso').click()
   p.wait_for_timeout(1250)
   peak=p.evaluate('Math.max(...peaks)')
   print(timbre,event,round(peak,3),flush=True)
   assert .005 < peak < .98
 b.close()
