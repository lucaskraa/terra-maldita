# TERRA MALDITA

> Nem toda história merece ser gravada.

**EP. 01 — O Último Assobio** · v0.2 — protótipo, validação em navegador pendente.

Um criador de vídeos investiga a Matinta Pereira em uma comunidade ribeirinha fictícia do Pará, em 2014. A narrativa e a criatura são interpretações ficcionais do folclore.

## Como jogar

Projeto estático, sem backend, instalação de pacotes ou chave de API. O Three.js 0.160.0 é importado de um CDN; requer conexão à internet.

**GitHub Pages:** Settings → Pages → Deploy from a branch → main → / (root) → Save.

Após a publicação: https://lucaskraa.github.io/terra-maldita/

Para execução local, use `python -m http.server 8000` na pasta do projeto e abra `http://localhost:8000`. Não abra o HTML diretamente via file://.

## Conteúdo

- Prólogo 3D no notebook: mensagem do inscrito, decisão de viajar e transição para o barco.
- Viagem de barco renderizada em tempo real com câmera POV e diálogos legendados.
- Vila 3D, sete construções, seis moradores, portas interativas e vegetação instanciada.
- Investigação, duas noites, três evidências, escolha da promessa, perseguição e três finais.
- Filmadora em POV permanente durante toda a investigação, com HUD found footage, REC/standby e sustos 3D sincronizados ao áudio.
- Câmera com zoom, bateria, visão noturna e registro de evidências.
- Estúdio 3D da Matinta: forma humana, híbrida e ave, transformação animada e assobio.
- Texturas, personagens e sons procedurais; salvamento local por etapa (v0.2 usa novo slot; progresso antigo não é migrado).

## Controles

| Tecla | Ação |
|---|---|
| WASD | Andar |
| Mouse | Olhar (clique no cenário para capturar cursor) |
| Shift | Correr |
| Ctrl | Agachar |
| E | Interagir |
| C | Redefinir lente e visão noturna |
| R | Iniciar/parar gravação de evidências |
| V | Visão noturna |
| Scroll | Zoom |
| F | Lanterna |
| J | Diário |
| M | Som |
| Esc | Pausar ou pular viagem |

Controles básicos de toque estão presentes, mas o foco inicial é teclado e mouse.

## Arquivos

- `index.html`: interface, menu e HUD.
- `src/intro.js`: quarto, notebook e mensagem do inscrito.
- `src/game.js`: controles, história, evidências, salvamento e estúdio.
- `src/world.js`: vila, barco, texturas, iluminação e colisões.
- `src/characters.js`: modelos articulados e animações da Matinta e NPCs.
- `src/audio.js`: síntese sonora via Web Audio API.

## Limitações

Esta é a base inicial, não o episódio final de 30–45 minutos. Não há dublagem gravada, malhas GLB produzidas artisticamente, gravação de vídeo real ou sistema completo de canal. A transformação combina deformação articulada e troca de forma, sem morph contínuo entre malhas. Os sons são sintetizados e as colisões simplificadas. A sintaxe JavaScript foi verificada; renderização, desempenho, áudio e campanha completa ainda precisam de testes em navegador. A publicação depende da ativação do GitHub Pages.

Próximos marcos: testes em navegador, refinamento artístico dos modelos e interiores, animações, áudio, mais eventos de investigação e otimização.
