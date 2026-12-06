t=open('src/template.html').read()
e=open('src/engine.js').read().replace("if (typeof module !== 'undefined')","if (typeof module !== 'undefined' && typeof window === 'undefined')")
t=t.replace('/*ENGINE*/',e).replace('/*UI*/',open('src/ui.js').read())
open('index.html','w').write(t)
