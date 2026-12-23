# Deriva natalis/index.html de index.html: mesma marcação, mesmas janelas, outra jornada.
import re
t=open('index.html').read()
def tr(a,b):
    global t; assert t.count(a)==1,(t.count(a),a[:60]); t=t.replace(a,b)
tr('<head>\n','<head>\n<base href="../">')
tr('AVIS: Lux in tenebris</title>','AVIS: Natalis Lucis</title>')
tr('content="Um instrumento para a inteligência. Conheça Robin','content="Uma jornada de Natal com o AVIS. Conheça Robin')
tr('<link rel="stylesheet" href="estilo.css">','<link rel="stylesheet" href="estilo.css"><link rel="stylesheet" href="natalis/natalis.css">')
tr('src="avis.js"','src="natalis/natalis.js"')
tr('<button type="button" data-a="1">Nidus</button><button type="button" data-a="2">Gestus</button><button type="button" data-a="3">Lux</button>',''.join(f'<button type="button" data-a="{a}">{n}</button>' for a,n in ((1,'Tenebrae'),(1.5,'Iter'),(1.8,'Nidus'),(2,'Lux'),(3,'Patronus'))))
tr('Papel de parede no filme e nas capturas:','Vale ao fundo e papel de parede no filme e nas capturas:')
tr('O futuro da inteligência também pode ser humano.','O AVIS está em desenvolvimento. Seja um dos primeiros a apoiar.')
t,n=re.subn(r'issues/new\?title=[^"]*"','issues/new?title=Quero%20ser%20patrono%20fundador&amp;body=Conte%20por%20que%20o%20AVIS%20interessa%20a%20voc%C3%AA.%0A%0A%28Esta%20mensagem%20%C3%A9%20p%C3%BAblica.%20N%C3%A3o%20inclua%20dados%20pessoais.%29"',t);assert n==1
tr('Conheça antes de todo mundo</a>','Quero ser patrono fundador</a>')
tr('O convite abre uma mensagem pública no GitHub e pede uma conta.','Valores e benefícios ainda não foram definidos; nada é cobrado aqui. O convite abre uma mensagem pública no GitHub e pede uma conta.')
open('natalis/index.html','w').write(t)
