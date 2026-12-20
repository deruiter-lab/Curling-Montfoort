import re
t=open('template.html').read().replace('%%VER%%',re.search(r"VER = '([\d.]+)'",open('../sw.js').read()).group(1))
eng=open('engine.js').read().replace("if (typeof module !== 'undefined') module.exports = CM;","")
for k,v in {'%%ENGINE%%':eng,'%%LOGO%%':open('assets/logo.b64').read().strip(),'%%REGELS%%':open('regels.html').read(),'%%RCSS%%':open('regels.css').read(),'%%RJS%%':open('regels.js').read(),'%%SPELEN%%':open('spelen.html').read(),'%%SCSS%%':open('spelen.css').read(),'%%THEMA%%':open('thema.css').read(),'%%SJS%%':open('spelen.js').read()}.items():
    assert k in t, k; t=t.replace(k,v)
# light-dark(licht,donker) -> variabele per waarde: werkt ook op telefoons die light-dark() niet kennen
i=t.index('<style>'); j=t.index('</style>'); css=t[i:j]; seen={}
def zet(m):
    k=(m.group(1).strip(),m.group(2).strip()); seen.setdefault(k,'--t%d'%len(seen)); return 'var(%s)'%seen[k]
W=r'((?:[^(),]|\([^()]*\))+)'
css=re.sub(r'(?<!\/\* )light-dark\('+W+','+W+r'\)(?! wordt)',zet,css)
L=''.join(f'{v}:{a};' for (a,b),v in seen.items()); D=''.join(f'{v}:{b};' for (a,b),v in seen.items())
css=css.replace('<style>','<style>\n:root{'+L+'}\n@media(prefers-color-scheme:dark){:root:not([data-theme=light]){'+D+'}}\n:root[data-theme=dark]{'+D+'}\n',1)
t=t[:i]+css+t[j:]
open('../index.html','w').write(t); print(len(t))
