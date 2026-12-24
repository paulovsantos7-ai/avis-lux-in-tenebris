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
tr('Céu: Poly Haven, CC0.','Céu: Poly Haven, CC0. Vale ao fundo: <a href="https://unsplash.com/@maritafox">Marita Kavelashvili</a>, Licença Unsplash.')
tr('O futuro da inteligência também pode ser humano.','25 e 26 de dezembro de 2026. 48 horas, no horário da Bahia.')
# campanha: o botão só existe quando houver canal de pagamento aprovado; as recompensas, quando forem aprovadas
CANAL='' # endereço definido pelo Diretor de Arte
RECOMPENSAS=[] # textos curtos já aprovados
t,n=re.subn(r'<a class="acao" id="convite".*?</a>',f'<a class="acao" id="convite" rel="noopener" href="{CANAL}">Quero ser patrono fundador</a>' if CANAL else '',t,flags=re.S);assert n==1
if RECOMPENSAS: tr('<details class="estado">','<ul class="recompensas">'+''.join(f'<li>{r}</li>' for r in RECOMPENSAS)+'</ul><details class="estado">')
tr('O convite abre uma mensagem pública no GitHub e pede uma conta.','O canal de contribuição e as recompensas ainda serão definidos. Nada é cobrado nesta página, e apoiar não exige mensagem pública nem conta no GitHub.')
i=t.index('<li><a href="https://sketchfab.com/3d-models/tree-broken-mossy');j=t.index('</li>',i)
t=t[:i]+'<li><a href="https://polyhaven.com/a/pine_tree_01">Pine Tree 01</a>, de Rico Cilliers e Rob Tuytel, Poly Haven, CC0. Adaptado: recorte do tronco, galho refeito sobre o eixo original, malha e texturas reduzidas.'+t[j:]
DIREITOS=['conservar a autoridade sobre a execução', 'ser contrariado mediante evidências', 'compreender antes de autorizar', 'inspecionar, corrigir e excluir suas informações', 'interromper qualquer operação', 'permanecer funcional sem serviços externos', 'conhecer o custo das operações', 'ter silêncio e não ser interrompido', 'distinguir fatos, inferências, hipóteses e opiniões', 'substituir qualquer inteligência artificial sem perder identidade, memória ou autonomia', 'recuperar o sistema após falhas', 'exigir evidências antes de aceitar uma conclusão']
tr('<button type="button" data-v="mercurius">Mercurius</button><button type="button" data-v="pergunta">','<button type="button" data-v="custos">Guardião</button><button type="button" data-v="mercurius">Mercurius</button><button type="button" data-v="pergunta">')
tr('<button type="button" class="vaga" id="denovo">','<button type="button" class="vaga" id="manifesto" aria-haspopup="dialog">Manifesto</button><button type="button" class="vaga" id="denovo">')
tr('<div id="carga"','<dialog id="carta" aria-labelledby="mtit"><h2 id="mtit">CONSTITUTIO</h2><p>O operador tem o direito de:</p><ol>'+''.join(f'<li>{d}.</li>' for d in DIREITOS)+'</ol><p>O manifesto do AVIS, em uma frase: não é sobre ter um pássaro inteligente no computador. É sobre continuar sendo o operador quando o computador se torna inteligente.</p><p class="nota">Princípios do projeto. Nem todos estão implementados por completo. O Rei do Carvalho é um símbolo neopagão moderno, aqui inspiração poética; não é apresentado como tradição celta comprovada.</p><form method="dialog"><button>Fechar</button></form></dialog>\n<div id="carga"')
open('natalis/index.html','w').write(t)
