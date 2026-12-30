from pathlib import Path
import sys,base64
demo='demo' in sys.argv or 'menu' in sys.argv
test='test' in sys.argv
def load(path):return Path(path).read_text(encoding='utf-8')
def b64(path):return base64.b64encode(Path(path).read_bytes()).decode()
scripts=['core','render','sky','land','landmarks','wild','crane','route','forge','trial','machinery','dragon','storm','voyage','challenge','echo','audio','movie','trial-ui','app']
if demo:scripts=scripts[:-4]+['demo']
html=load('demo.html' if demo and not 'menu' in sys.argv else 'main.html')
script='\n'.join(load(s+'.js') for s in scripts if Path(s+'.js').is_file())
if not demo and test and Path('lab.js').is_file():script+='\n'+load('lab.js')
pics=','.join('"data:image/webp;base64,'+b64('cl%d.webp'%i)+'"' for i in range(7))
script=script.replace('/*CLOUDS*/',pics)
html=html.replace('/*SCRIPT*/',script)
if '/*CSS*/' in html:html=html.replace('/*CSS*/',load('ui.css')+'\n'+load('trial.css')+'\n'+load('voyage.css')+'\n'+load('echo.css'))
for i in range(3):
    name='card%d.webp'%i
    if Path(name).exists():html=html.replace('/*CARD%d*/'%i,'url(data:image/webp;base64,'+b64(name)+'),')
if '<!--TITLE-->' in html:html=html.replace('<!--TITLE-->',load('title.svg'))
target=Path('run.html' if demo or test else '../outputs/逐风.html')
target.write_text(html,encoding='utf-8')
print(target,target.stat().st_size)
