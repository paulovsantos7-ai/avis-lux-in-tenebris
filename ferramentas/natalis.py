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
tr('O futuro da inteligência também pode ser humano.','25 e 26 de dezembro de 2026. 48 horas, no horário da Bahia.')
# campanha: o botão só existe quando houver canal de pagamento aprovado; as recompensas, quando forem aprovadas
CANAL='' # endereço definido pelo Diretor de Arte
RECOMPENSAS=[] # textos curtos já aprovados
t,n=re.subn(r'<a class="acao" id="convite".*?</a>',f'<a class="acao" id="convite" rel="noopener" href="{CANAL}">Quero ser patrono fundador</a>' if CANAL else '',t,flags=re.S);assert n==1
if RECOMPENSAS: tr('<details class="estado">','<ul class="recompensas">'+''.join(f'<li>{r}</li>' for r in RECOMPENSAS)+'</ul><details class="estado">')
tr('O convite abre uma mensagem pública no GitHub e pede uma conta.','O canal de contribuição e as recompensas ainda serão definidos. Nada é cobrado nesta página, e apoiar não exige mensagem pública nem conta no GitHub.')
i=t.index('<li><a href="https://sketchfab.com/3d-models/tree-broken-mossy');j=t.index('</li>',i)
t=t[:i]+'<li><a href="https://polyhaven.com/a/pine_tree_01">Pine Tree 01</a>, de Rico Cilliers e Rob Tuytel, Poly Haven, CC0. Adaptado: recorte do tronco, galho refeito sobre o eixo original, malha e texturas reduzidas.'+t[j:]
open('natalis/index.html','w').write(t)
