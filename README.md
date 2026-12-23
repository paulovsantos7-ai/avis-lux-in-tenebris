# AVIS: Lux in tenebris

Experiência 3D interativa em três atos sobre o AVIS. Uma cena só; o visitante carrega a luz e o Robin responde a ela.

    ./abrir.sh            # http://127.0.0.1:8790 (precisa de servidor; abrir o arquivo direto não funciona)

- **Nidus** (índigo): a luz encontra o Robin no ninho; ele acorda e voa pela mata até a clareira, seguindo o ponteiro, o dedo ou as setas. Dá para pular.
- **Gestus** (sálvia): ele vem até o vidro, segue a luz, aceita carinho (vaivém no peito) e, ao segurar sobre ele, abre as quatro direções do AVIS e a carta de Mercurius. Uma vez, sem ser chamado, ele pergunta como está o dia: 1 a 4 respondem, Esc adia. Dois cliques longe dele: vem bicar o vidro.
- Arrastar o vazio dá a volta em 360°; roda do mouse ou pinça aproxima. No toque, um toque no vazio leva a luz. Três frases do manifesto estão escondidas na mata.
- **Lux** (marfim): com duas capacidades experimentadas, levar a luz ao alto cala o mundo por instantes e traz a manhã e a revelação. Clicar de novo em Lux vai direto ao fim. Os nomes no rodapé também levam a cada ato.
- Teclado: Tab até o Robin, Enter, setas e Esc. Fora do menu, as setas giram a câmera e + e - aproximam.

Em Operação, ele contesta um mandato vago (regra fixa, de demonstração). Se a rede cair, a cena se cala e ele fica.
No fim, nove capítulos apresentam o produto, em adaptações para o navegador. Um filme opcional de 6 s mostra o AVIS real (gravação da tela, sem montagem; só recorte). `assets/avis-desktop.mp4` só é baixado no ato Lux.
O convite final abre uma issue pública neste repositório.

As janelas são um port vetorial das HUDs do AVIS (moldura, medalhas, flor e quatro temas), desenhado em canvas.
**Registro ou demonstração:** "Registro real" marca o que veio das capturas de 23/12/2026 (conversa inicial e leitura de Mercurius, da qual se omitiram duas manchetes e uma tendência; a imagem as mostra). O resto é "Demonstração simulada": regras fixas, sem modelo de IA. "Ver o caso real" abre as seis capturas, reduzidas. Os originais ficam em `docs/references/`, fora do Git.

As demonstrações rodam na própria página: não falam com o AVIS instalado e nada é enviado nem guardado (só a preferência de som).

- `src/cena.js`: mundo, luz e câmera. `src/atos.js`: atos, gestos e tutorial. `src/vozes.js`: o conteúdo das janelas. `src/janelas.js`: janelas, flor, pergunta e falas em volta do Robin. `src/hud.js`: o desenho das HUDs.
- `src/robin.js` e `src/som.js`: vindos do NATURA; só mudou a chave da preferência de som.
- `avis.js` é compilado: `NODE_MODULES=<pasta com three e esbuild> ferramentas/construir.sh`.
- `/#inspecao` expõe o estado em `window.AVIS`.

## Natalis Lucis (`natalis/`)

Edição de Natal em cinco passos (Tenebrae, Iter, Nidus, Lux, Patronus), em `/natalis/`. Usa o mesmo `src/`; o que é só dela fica sob a chave de compilação `NATALIS`. A página principal não muda.

- `ferramentas/construir.sh natalis` gera `natalis/natalis.js` e deriva `natalis/index.html` de `index.html` (`ferramentas/natalis.py`).
- `ferramentas/vale.py` gera o vale (foto de Marita Kavelashvili, Licença Unsplash) e as coníferas, desenhadas com a paleta medida na foto.

Créditos (modelos adaptados):

- "Eurasian Robin", de Nestaeric (Sketchfab), CC BY 4.0.
- "tree broken mossy branch PBR photogrammetry Free", de ScanForgeFAB (Sketchfab), CC BY 4.0.
- "Trees & Bushes", de Painkiller5555, CC BY 3.0.
- Ninho: "Grease Pencil Nest" (Blend Swap, nº 83783), CC0, aliviado.
- Céu: Poly Haven (CC0). Three.js (MIT). Fontes Fraunces, Noto Serif Display, Noto Serif e Open Sans: SIL OFL.
- Papel de parede no filme e nas capturas: "mkavelashvili_georgia", de Marita Kavelashvili (Licença Unsplash), via Linux Mint.
