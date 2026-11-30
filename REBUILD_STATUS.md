# Terra Maldita - Reconstrucao Integral 2.0

## Estado inicial
- Base atual: commit 21fe3ee, origin/main apos o merge do PR 1.
- Branch ativa: reconstruicao-integral-2.
- Versao anterior preservada em: branch archive-pre-rebuild-2, commit 016f497.
- Projeto atual: jogo estatico Three.js 0.160, HTML/CSS em index.html e modulos em src/.
- O antigo motor de campanha e concentrado em src/game.js, src/world.js, src/case.js e src/intro.js.

## Arquitetura relevante
- index.html: menu, HUD e carga do modulo src/game.js.
- src/game.js: loop principal, historia antiga, save, interacoes e estados.
- src/world.js: vila antiga, barco, personagens, shader de agua e colisoes.
- src/characters.js: bonecos articulados procedurais e transformacao da Matinta.
- src/intro.js: abertura antiga no quarto/notebook.
- src/audio.js e src/voices.js: motores sonoros e dublagem pregravada.

## Decisoes desta reconstrucao
- Substituir a campanha ativa por um motor novo, modular e independente.
- Nova protagonista: Lara Almeida, 31 anos, produtora independente de radio comunitario.
- Nova comunidade: Vila do Ingá, no Para, 1998.
- Novo misterio: uma batida descoberta pela antiga radio da vila pode estar escondendo o registro de um assoreamento criminoso; a Matinta foi usada pela comunidade como memoria viva e nao apenas como criatura.
- Nove areas jogaveis por reutilizacao geometrica, composicao propria e objetivos distintos.
- Sinais e escolhas persistem em saves locais.
- Grafico baixo: canvas 384x216 com textura nearest, shader simples, geometria low-poly, neblina e vertex shading.

## Sistemas novos
- index.html: nova interface jogavel do menu, HUD, diario e finais.
- src/rebuild/campaign.js: narrativa, capitulos, evidencias e finais.
- src/rebuild/world.js: mapa integral novo e interacoes.
- src/rebuild/game.js: loop, movimento, dia/noite, diario, progresso e finais.

## Tarefas restantes
- Gravar/provisionar dublagem neural em portugues brasileiro.
- Revisar duracao real em jogo e ampliar rotinas dos personagens.
- Executar a bateria final em todas as areas e finais.

## Testes executados
- Chromium/Playwright: menu, inicio da investigacao, seis avancos de capitulo, diario e desfecho verdadeiro passaram sem erros de console.
- Os tres finais foram acionados no mesmo motor: verdade, silencio e vinganca.
- Capturas reais geradas em artifacts/rebuild-2/: menu, abertura/jogo, diario e finais.

## Problemas conhecidos
- Ferramentas de dublagem neural nao foram selecionadas/aprovadas nesta etapa; esta build nao usa speechSynthesis como dublagem definitiva.
- Nao ha lip-sync fonemico nem sincronizacao facial em tempo real; a boca nao esta simulada sem audio.
- A versao usa um mundo novo, mas a duracao ainda precisa de medicao humana.
