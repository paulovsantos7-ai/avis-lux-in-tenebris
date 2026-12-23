# AVIS: Lux in tenebris

Experiência 3D interativa em três atos sobre o AVIS. Uma cena só; o visitante carrega a luz e o Robin responde a ela.

    ./abrir.sh            # http://127.0.0.1:8790 (precisa de servidor; abrir o arquivo direto não funciona)

- **Tenebrae** (índigo): a narração pergunta quem está no controle; a luz encontra o Robin dormindo e o acorda.
- **Gestus** (sálvia): ele vem até o vidro, segue a luz, aceita carinho (vaivém no peito) e, ao segurar sobre ele, abre as quatro direções do AVIS. Dois cliques longe dele: vem bicar o vidro.
- Arrastar o vazio dá a volta em 360°; roda do mouse ou pinça aproxima. No toque, um toque no vazio leva a luz. Três frases do manifesto estão escondidas na mata.
- **Lux** (marfim): com duas capacidades experimentadas, levar a luz ao alto cala o mundo por instantes e traz a manhã e a revelação. Clicar de novo em Lux vai direto ao fim. Os nomes no rodapé também levam a cada ato.
- Teclado: Tab até o Robin, Enter, setas e Esc. Fora do menu, as setas giram a câmera e + e - aproximam.

Em Operação, ele contesta um mandato vago (regra fixa, de demonstração). Se a rede cair, a cena se cala e ele fica.
No fim, um filme de 6 s mostra o AVIS real (gravação da tela, sem montagem; só recorte). `assets/avis-desktop.mp4` só é baixado no ato Lux.
O convite final abre uma issue pública neste repositório.

As demonstrações rodam na própria página: não falam com o AVIS instalado e nada é enviado nem guardado (só a preferência de som).

- `src/cena.js`: mundo, luz e câmera. `src/atos.js`: atos, gestos e tutorial. `src/vozes.js`: as quatro demonstrações.
- `src/robin.js` e `src/som.js`: vindos do NATURA; só mudou a chave da preferência de som.
- `avis.js` é compilado: `NODE_MODULES=<pasta com three e esbuild> ferramentas/construir.sh`.
- `/#inspecao` expõe o estado em `window.AVIS`.

Créditos (modelos adaptados):

- "Eurasian Robin", de Nestaeric (Sketchfab), CC BY 4.0.
- "tree broken mossy branch PBR photogrammetry Free", de ScanForgeFAB (Sketchfab), CC BY 4.0.
- "Trees & Bushes", de Painkiller5555, CC BY 3.0.
- Céu: Poly Haven (CC0). Three.js (MIT). Fontes: SIL OFL.
- Papel de parede no filme: "mkavelashvili_georgia", de Marita Kavelashvili (Licença Unsplash), via Linux Mint.
