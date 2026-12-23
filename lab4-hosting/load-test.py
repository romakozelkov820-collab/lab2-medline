from urllib.request import urlopen,Request
from concurrent.futures import ThreadPoolExecutor
from time import perf_counter
from pathlib import Path
import json
base='https://tech-next-variant15.halloween12345678910.chatgpt.site'
def request(path):
    t=perf_counter()
    try:
        with urlopen(Request(base+path,headers={'User-Agent':'Lab15-check/1.0'}),timeout=15) as r:
            r.read()
            return {'status':r.status,'seconds':round(perf_counter()-t,3),'headers':{k:v for k,v in r.headers.items() if k.lower() in {'content-type','strict-transport-security','content-security-policy','x-frame-options','x-content-type-options'}}}
    except Exception as e:return {'error':str(e),'seconds':round(perf_counter()-t,3)}
result={'url':base,'pages':{x:request(x) for x in ['/','/index.html','/program.html','/speakers.html','/registration.html','/styles.css','/conference.css','/app.js','/favicon.ico']},'load':[]}
for n in [10,50]:
    t=perf_counter()
    with ThreadPoolExecutor(max_workers=n) as pool:r=list(pool.map(request,['/']*100))
    result['load'].append({'concurrency':n,'requests':100,'success':sum(x.get('status')==200 for x in r),'total_seconds':round(perf_counter()-t,2),'mean_seconds':round(sum(x['seconds'] for x in r)/100,3),'errors':list({x.get('error') for x in r if x.get('error')})})
Path(__file__).with_name('load-results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'pages':{k:v.get('status',v.get('error')) for k,v in result['pages'].items()},'load':result['load']},ensure_ascii=False))
