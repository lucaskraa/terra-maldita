# TERRA MALDITA - Reconstrucao Definitiva

## Estado recuperavel
- Base atual: 475ddfc, merge da Reconstrucao Integral 2.0.
- Branch ativa: reconstruicao-definitiva-terra-maldita.
- Versao anterior preservada em: archive-pre-definitive-rebuild.

## Arquitetura ativa
- index.html: menu de acervo, POV e HUD da investigacao.
- src/definitive/game.js: loop, camera, interacao, capitulos e finais.
- src/definitive/world.js: Vila Santa Cata, rio, construcoes, interiores, vegetacao e rotas.
- src/definitive/characters.js: personagens e Matinta articulados por grupos.
- src/definitive/campaign.js: lore, pistas, testemunhos e decisoes do Episodio 01.
- src/definitive/audio.js: ambiente, passos, portas e vocalizacoes.

## Decisoes artísticas
- Primeira pessoa permanente por uma camera DV de 1997.
- Renderizacao 384x288 com escala responsiva, textura nearest e sem antialiasing.
- Paleta acinzentada, neblina baixa, contrastes quentes e sombras simples.
- Nova protagonista Mara Torres, 34 anos.
- Nova localizacao ficticia: Vila Santa Cata, no Marajo.
- A Matinta nao e apenas perseguidora: ela expõe promessas, nomes e testemunhos contraditorios.

## Etapa atual
- Implementar base grafica, camera POV, vila detalhada, personagens, Matinta e primeiro episodio completo.

## Testes
- Chromium/Playwright: carga do menu, abertura, mapa, evidências, escolha final e desfecho passaram sem erros de console.
- Capturas reais em artifacts/definitive/: menu, POV, escolha e finais.
- Sintaxe dos modulos src/definitive passou no Node.

## Limitacoes conhecidas
- Dublagem humana/neural nao pode ser aprovada sem testes auditivos e licencas/custos.
- Os episodios seguintes permanecem como acervo planejado ate receberem o mesmo motor completo.
