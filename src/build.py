import re
t=open('template.html').read().replace('%%VER%%',re.search(r"VER = '([\d.]+)'",open('../sw.js').read()).group(1))
eng=open('engine.js').read().replace("if (typeof module !== 'undefined') module.exports = CM;","")
for k,v in {'%%ENGINE%%':eng,'%%LOGO%%':open('assets/logo.b64').read().strip(),'%%REGELS%%':open('regels.html').read(),'%%RCSS%%':open('regels.css').read(),'%%RJS%%':open('regels.js').read(),'%%SPELEN%%':open('spelen.html').read(),'%%SCSS%%':open('spelen.css').read(),'%%SJS%%':open('spelen.js').read()}.items():
    assert k in t, k; t=t.replace(k,v)
open('../index.html','w').write(t); print(len(t))
