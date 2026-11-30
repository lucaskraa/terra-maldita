# TERRA MALDITA

## Reconstrucao Definitiva

A branch `reconstruicao-definitiva-terra-maldita` substitui a interface ativa pelo Episodio 01, com camera POV found footage, vila ribeirinha detalhada, investigacao, tres finais e interface de acervo. Os sistemas novos ficam em `src/definitive/`.

Capturas reais: `artifacts/definitive/`.

> Nem toda história merece ser gravada.

## Reconstrução Integral 2.0

Esta branch ativa substitui o motor de campanha anterior por uma investigação original em Vila do Ingá, com sete capítulos, mapa próprio, diário, decisões e três finais. A entrada principal é `index.html`; os sistemas novos estão em `src/rebuild/`.

Capturas reais do menu, abertura, diário e finais estão em `artifacts/rebuild-2/`. O estado técnico e as limitações verificadas estão em `REBUILD_STATUS.md`.

**EP. 01 — O Último Assobio** · build TM / 0.40.0

Um criador de vídeos investiga a Matinta Pereira em uma comunidade ribeirinha fictícia do Pará, em 2014. A narrativa e a criatura são interpretações ficcionais do folclore; versões da tradição oral variam entre regiões e famílias.

## Estado desta build

- Campanha automatizada executada no Chromium com WebGL/SwiftShader: abertura, viagem, dois ciclos diurnos, duas noites, seis evidências, perseguição e desfecho concluídos sem erros de página.
- Dublagem em arquivos MP3 locais já gerados; o jogo não chama uma API paga nem executa síntese neural durante a partida.
- Modelos humanos e da Matinta são malhas low-poly procedurais, com texturas 256×256/512×512 pintadas no código.
- Salvamento local persiste a fase, entrevistas, pistas, evidências, acontecimentos e decisões.
- A build continua dependente do Three.js por CDN. Sem conexão, o jogo não consegue iniciar o módulo 3D.

## Como jogar

Projeto estático, sem backend, instalação de pacotes ou chave de API. O Three.js 0.160.0 é importado de um CDN; requer conexão à internet.

**GitHub Pages:** Settings → Pages → Deploy from a branch → main → / (root) → Save.

Após a publicação: https://lucaskraa.github.io/terra-maldita/

Para execução local, use `python -m http.server 8000` na pasta do projeto e abra `http://localhost:8000`. Não abra o HTML diretamente via file://.

## Conteúdo

- Prólogo 3D no notebook: mensagem do inscrito, pesquisa da lenda com ilustração, decisão de viajar e transição para o barco.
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

Esta é a base inicial, não o episódio final de 30–45 minutos. Não há dublagem gravada, malhas GLB produzidas artisticamente, gravação de vídeo real ou sistema completo de canal. A transformação combina deformação articulada e troca de forma, sem morph contínuo entre malhas. Os sons misturam síntese e amostras externas licenciadas; as colisões são simplificadas. A sintaxe JavaScript foi verificada; renderização, desempenho, áudio e campanha completa ainda precisam de testes em navegador. A publicação depende da ativação do GitHub Pages.

Próximos marcos: testes em navegador, refinamento artístico dos modelos e interiores, animações, áudio, mais eventos de investigação e otimização.


## Versão 0.3
- Pesquisa no notebook em formato de navegador fictício, configurável por lenda. A Matinta é uma figura do folclore; a imagem é uma ilustração, não uma fotografia da entidade.
- Folhagem recortada em planos instanciados, galhos, gramíneas, margens irregulares e água com textura de relevo; câmera com inércia e balanço de passos/barco.
- Barqueiro sentado, transformação e ataque da Matinta refinados.
- Identificador TM / 0.3.0 na tela e imports com versão para evitar misturar módulos em cache. Se necessário, recarregue com Ctrl+F5.
- Amostras de áudio e ilustração externas são carregadas em tempo de execução, com fallback local. A disponibilidade e decodificação precisam ser verificadas em navegador real.

### Créditos e referências
- Ilustração **Matinta Perera**, Victor Maya, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Matinta_Perera.png), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Exibida sem alterações artísticas, redimensionada na tela fictícia. Arte publicada em 2021, usada como referência visual do jogo, não como documento histórico de 2014.
- **Toucans singing in the Amazonian rainforest (Brazil)**, Felix Blume, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:404114_felix-blume_toucans-singing-in-the-amazonian-rainforest-brazil.ogg), CC0 1.0; gravação de 2017 utilizada como efeito de ambientação.
- **Demonic Woman Scream**, nick121087, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Nick121087_-_Demonic_Woman_Scream_(cc0)_(freesound).mp3), CC0 1.0; efeito sonoro de 2016, reprodução com volume e velocidade ajustados no jogo.
- Pesquisa folclórica: [Imagens da Matinta Perera em contexto amazônico](https://ojs.uel.br/revistas/uel/index.php/boitata/article/view/30706), [O mito da Matinta Perera (UFPA)](https://periodicos.ufpa.br/index.php/amazonica/article/download/1878/2275), [cartilha Museu Paraense Emílio Goeldi](https://livrozilla.com/doc/805890/cartilha---museu-paraense-em%C3%ADlio-goeldi). As variantes e oferendas não constituem uma regra universal da tradição.


## Versão 0.4
- Abertura: plataforma fictícia Vidiário, canal Rastro Noturno, mensagem, digitação de pesquisa no buscador fictício Buscai e resultados com ilustração autoral sombria. Não usa logotipos de plataformas reais.
- Vozes em português via SpeechSynthesis (`src/voices.js`), com timbres e ritmos por personagem. Dependem de uma voz portuguesa instalada/disponível no navegador; não são dublagens gravadas. As legendas continuam disponíveis. B ativa/desativa as vozes; M silencia todos os sons. H ou C recentraliza a câmera.
- Redução de polígonos, rostos com texturas pintadas e renderização de resolução limitada para estilo PS1; novas estruturas no porto e iluminação das trilhas.
- Correções preventivas de mouse ao capturar cursor, alinhamento automático nas conversas, tremor sem rotação acumulada nos sustos e pausas variadas no ambiente sonoro.
- A imagem externa da Matinta da v0.3 foi substituída por arte procedural própria nesta versão. As amostras de áudio externas continuam com fallback.
- Verificar identificador TM / 0.4.0 e recarregar com Ctrl+F5. Teste visual, disponibilidade de vozes e desempenho no navegador ainda pendentes.


## Versão 0.5
- Capa original em SVG (`assets/cover.svg`), integrada ao menu; olho de ave sobrenatural, penas e mata. Inspirada no enquadramento de capas de terror, sem usar a arte, marcas ou logotipos da referência.
- Rio com shader de ondas e reflexo aproximado do céu (sem renderização de uma câmera de reflexão adicional), céu graduado, margens estendidas, casca de árvore e terra com texturas distintas.
- Sequência de barco de 40 segundos com enquadramentos interpolados por quaternion, barqueiro sentado, diálogo e aproximação do trapiche.
- Modelos PS1 com malhas de membros remodeladas, texturas faciais e gestos; Matinta com rosto texturizado e silhueta refinada.
- Vozes: preferência por vozes mais naturais quando fornecidas pelo navegador, fallback pt-BR e teste de voz no menu. Não há dublagem humana gravada. A disponibilidade e a qualidade da síntese variam entre sistemas.
- Motor contínuo, variação de ruído da água, luzes noturnas limitadas às três mais próximas, sombras falsas e resolução interna adaptativa.
- Build TM / 0.5.0. Os módulos passaram na checagem de sintaxe e imports; o funcionamento do shader, a reprodução de áudio, os FPS e a aparência real ainda precisam ser validados em navegador WebGL conectado à internet. Não há garantia de FPS em todos os dispositivos.


## Versão 0.6 — áudio
- Assobio de Matinta: gravação humana **Soft whistle**, por stilgar, em domínio público ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Soft_whistle.ogg)), com variação de velocidade, atenuação, filtro de distância, panorâmica e eco. Há fallback procedural caso a gravação externa não carregue. Inspiração folclórica: vocalização do saci/sem-fim (Tapera naevia); não é uma gravação desse pássaro.
- Pipeline de dublagem neural com [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), Apache 2.0. Catálogo de 23 falas, 3 vozes-base pt-BR, mistura de vozes e ajustes de ritmo e altura. Não são oito modelos de voz independentes.
- O jogo busca assets/voices/index.json e reproduz MP3 já gerados; mantém a síntese do navegador como fallback. O modelo não roda durante o jogo.
- GitHub Actions: workflow Generate episode voices. Gera os MP3 no runner e tenta gravá-los no repositório. Se o workflow não executar ou não tiver permissão de escrita, execute manualmente em Actions ou localmente com Python 3.11, espeak-ng, ffmpeg, torch CPU, kokoro, soundfile e numpy: python tools/generate_voices.py. A publicação Pages pode exigir novo deploy após o commit automático do bot.
- Geração, qualidade perceptiva, disponibilidade do áudio externo e publicação precisam ser confirmadas; checagens sintáticas não substituem audição.


## Versão 0.7.1 — dublagem exclusiva
- Removida a síntese SpeechSynthesis por completo. Sem pacote neural, o jogo mantém legendas e informa que a dublagem não está publicada; nenhuma voz genérica substitui as falas.
- Catálogo de 23 falas com presets próprios por personagem. Kokoro usa vozes pt-BR e misturas de embeddings de outros locutores, mantendo a pronúncia pt-BR; a naturalidade e os sotaques ainda precisam ser ouvidos e ajustados.
- O carregador tenta o pacote estático no Pages e depois os arquivos do próprio repositório via raw.githubusercontent.com, evitando que o commit do bot dependa de um novo build do Pages.
- Em Actions → Generate episode voices → Run workflow, caso a execução automática não ocorra. A execução valida 23 MP3 e disponibiliza o artefato terra-maldita-dublagem antes de tentar commit. Os arquivos são produzidos fora do jogo.
- Não há confirmação de geração completa no momento desta revisão. O menu Ouvir elenco verifica disponibilidade e reproduz amostras dos sete personagens.


## Dublagem cinematográfica — revisão 0.8
- Nova geração com [Qwen3-TTS VoiceDesign](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign) e [Qwen3-TTS Base](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-Base), modelos Apache 2.0. Cada identidade vocal é sintética, original e definida por instruções de atuação em português brasileiro. Raimundo e Seu Raimundo compartilham a identidade.
- `tools/generate_cinematic_voices.py` e workflow `Render cinematic cast`: gera referências próprias, reutiliza-as para consistência e valida duração, sinal e inteligibilidade por transcrição Whisper, com até três tentativas por fala. Não comprova naturalidade nem sotaque por audição humana.
- Publica `assets/voices/cinematic.json` apenas após reunir todas as 23 falas validadas. O jogo prefere esse pacote e preserva o anterior até a publicação. Não há SpeechSynthesis nem inferência neural na gameplay. O menu indica qual pacote está carregado.
- A revisão só deve ser considerada aprovada artisticamente após escuta do elenco; a publicação de código não significa que a geração do novo pacote terminou.


## Versão 0.9 — elenco low-poly
- Reconstrução de todos os moradores, piloto e três formas da Matinta em `src/characters.js`. Malhas explicitamente trianguladas, UVs, atlas 256×256, roupas, rostos pintados e geometria articulada. Os modelos são gerados no código, não são sprites planos ou arquivos GLB importados.
- Aproximadamente 920–1060 triângulos por morador, 1060 na Matinta humana, 1214 na híbrida e 352 na ave, sem acessórios externos. 10–19 malhas por modelo ativo, com materiais em cache. Animação humana/híbrida amostrada a 15 Hz, voo a 20 Hz; o renderizador mantém FPS independente.
- Estúdio de personagens: seleção dos moradores, formas da Matinta, repouso, caminhada/voo, fala simulada, transformação e ataque, com rotação da câmera. Os modelos adicionais são criados somente ao selecioná-los.
- Áudio e campanha preservados. Teste estrutural de malhas, UVs e poses realizado em ambiente JS simulado; visual em WebGL, FPS e aparência final ainda precisam ser conferidos no navegador real.


## Versão 0.9.1
- Revisão dos rostos, cabelos com mechas volumétricas, proporções dos braços, manto e mandíbula da Matinta. Moradores: 1016–1175 triângulos; híbrida: 1482; ave: 352. Testes estruturais de vértices, UVs e poses executados em JS simulado.
- Menu noturno com fundo 3D do próprio mapa, Matinta no cenário e iluminação exclusiva do menu. Sem segundo passe de renderização. Estúdio com enquadramento ajustado.
- Áudio: redução temporária de volume ambiental enquanto houver fala, tratamento de falhas de carregamento e suporte aos arquivos v091. As 13 falas cinematográficas já publicadas foram preservadas; workflow Finish protagonist dialogue gera as 10 restantes, com normalização da variante de transcrição deixe-me/deixa eu. A nova geração não equivale a aprovação artística; exige audição.
- Validação visual, FPS e qualidade sonora ainda pendentes em navegador real.


## Versão 0.11.0 — personagens de survival horror
- Atlas 512×512 (face de 128×128), pintura de olhos, rugas, sombras de pele e figurinos individuais. Normais suavizadas apenas entre superfícies com ângulos compatíveis, conservando silhuetas low-poly.
- Matinta híbrida reconstruída com crânio assimétrico, mandíbula com interior e dentes modelados, garras segmentadas, manto em camadas e poses de ataque. Forma humana discreta; ave com cauda longa e asas articuladas.
- Geometria ativa: moradores aproximadamente 1078–1279 triângulos, humana 1245, híbrida 2031, ave 544 (sem acessórios externos). Testes de vértices, normais, UVs e poses em ambiente JS simulado passaram. Menu e resolução adaptativa preservados.
- Confirmado manifesto completo cinematográfico de 23 falas. Player não usa Kokoro nem SpeechSynthesis como fallback. Web Audio com mix separado, pré-carregamento limitado, cache dos áudios e sincronização das falas. Os MP3 existentes não foram substituídos; naturalidade e pronúncia ainda requerem avaliação auditiva.
- Aparência e desempenho em WebGL real ainda não verificados nesta revisão.


## Versão 0.12.0 — Matinta encapuzada
- Novo capuz aberto, plumagem verde-oliva com textura direcional, asas articuladas, garras e roupas em dobras pintadas. Moradores receberam mangas, cabelos e mãos remodelados.
- Transformação de 5,6 segundos com penas emergentes, contorções, crescimento, troca de malha e expansão das asas. Registro da evidência só após a sequência. Estúdio reproduz animação e efeitos sonoros. Não é morph contínuo.
- Trilha de transformação com gritos da amostra externa quando disponível, alternativa procedural, ruídos de esforço e estalos. Dublagem existente e menu preservados.
- Verificações de sintaxe e geometria em ambiente simulado; aparência, áudio real e FPS ainda não validados em navegador WebGL. Modelos procedurais, não arquivos de captura 3D.


## 0.13.0
Cabeças com topologia anatômica integrada, penteados contínuos, proporções específicas por morador, tecidos e pele repintados. Matinta encapuzada com asas mais visíveis e olhos escuros avermelhados. Transformação de oito segundos, nove poses interpoladas, gritos em três momentos quando a amostra está disponível, alternativa sintetizada. A troca de malha ainda ocorre na metade da sequência. Testados sintaxe e poses em ambiente JS simulado; avaliação visual e sonora real pendente. Modelos de moradores entre 1538 e 1712 triângulos; híbrida 3151. Menu e falas preservados.


## 0.14.0
Revisão de tecidos, pele e plumagem, capuz mais profundo, dentes menos uniformes, asas maiores, anatomia assimétrica e comportamento predatório da Matinta. Transformação de oito segundos com 13 poses, deformação facial por vértices, manto de penas que disfarça a troca de malhas, gritos e efeitos de asas sincronizados. Jumpscare com nova curva de aproximação e iluminação menos intensa. Testes estruturais em ambiente JS simulado: 1678 triângulos humana, 3259 híbrida, 3511 pico durante transformação, 544 ave; moradores 1538–1712. Ainda exige avaliação visual, auditiva e de desempenho no navegador real. Menu e dublagem preservados.


## 0.15.0
Redesign da Matinta híbrida (bico mais curvado, mandíbula alongada, postura predatória e membros assimétricos), ave reconstruída e acessórios individuais de moradores. Transformação de dez segundos com 15 poses, deformação facial, crescimento dos membros e asas. Assobios espaciais com pausas ambientais e variação de intervalo. Efeitos de voz: WuxiaScrub, [Female high-pitched scream SFX](https://opengameart.org/content/female-high-pitched-scream-sfx), CC0; amostra demoníaca Nick121087 e assobio stilgar já existentes. Áudio externo pode falhar e usa alternativa sintetizada; carregamento e audição não verificados no navegador. Testes de sintaxe, malhas, poses e agendamento sonoro em ambiente simulado passaram. Geometria ativa: híbrida 3259, ave 1677, pico de transformação 3511 triângulos. Menu e dublagem de diálogos preservados.


## 0.16.0
Ave remodelada com penas no plano de voo, três articulações por asa, cauda móvel, bico curvo e ameaça em repouso. Elenco com costuras, texturas e anatomia facial refinadas. Transformação com contrações assimétricas e abertura escura da boca; jumpscare com antecipação de 0,18 s, avanço de 0,36 s, som sincronizado e teste no estúdio. Workflow Vendor licensed horror sound effects prepara cópias locais normalizadas dos áudios CC0 já creditados; o carregador tenta arquivos locais, URLs externas e alternativa sintetizada. Testes em JS simulado: ave 2604 triângulos, híbrida 3259, pico de transformação 3511; poses e quatro caminhos de agendamento sonoro passaram. WebGL, audição e FPS reais ainda pendentes.


## 0.17.0
Crânio da Matinta híbrida reconstruído como superfície única, sem olhos e boca duplicados na textura; capuz, manto, pernas e materiais revisados. Ave com malha própria de asas recolhidas, transição de voo planado e postura de ameaça. Transformação com pausas, contrações mais controladas e abertura de mandíbula dirigida pelo sinal de áudio vocal. Novas gravações CC0 de AuraVoice: [Female Scream 1](https://opengameart.org/content/female-scream-1), [Female Hurt Grunts & Groans](https://opengameart.org/content/female-hurt-grunts-groans), [Evil Screech 1](https://opengameart.org/content/evil-screech-1). Três arquivos locais normalizados e validados com FFmpeg, publicados com sucesso. Testes estruturais simulados: híbrida 3152 triângulos, ave em voo 2604, repouso 2068, pico transformação 3404. Sintaxe e poses verificadas; aparência WebGL, audição e FPS ainda precisam de avaliação real. Menu e dublagem dos diálogos preservados.


## 0.18.0
Remove capuz da Matinta humana e híbrida; couro cabeludo exposto e mechas esparsas. Deformação secundária dos vértices de saia, manto e cabelo, ponderada pela altura e movimento das poses. Transformação com desequilíbrio, flexão de joelhos, torção de quadril, alongamento do tronco e pescoço; penas aparecem mais tarde. Intensidade vocal controla mandíbula, não a dor corporal. Troca de malha permanece, com breve cobertura de penas. Teste estrutural simulado confirmou 356 vértices de tecido deslocados durante pose de sofrimento silenciosa, poses finitas e geometria válida em ciclos repetidos; híbrida 3309 triângulos, pico 3561. Avaliação visual e FPS no navegador real ainda pendentes. Áudios da versão anterior preservados.


## 0.20.0
Introdução com braços, pulsos e dedos articulados, teclado texturizado e teclas pressionadas, resposta ao inscrito e pesquisa digitadas. Casco de madeira aberto e contínuo, bancos, motor de popa, corda, galão e movimentos de navegação; rio com ondas, reflexos aproximados de céu e mata, espuma procedural e margem. A água usa uma única passagem de renderização, sem reflexos espelhados reais. Caminhadas, respiração, gestos e câmera refinados. Roteiro completo com 23 falas coloquiais em tools/voice_lines_v112.json; workflow dialogue-v112 renderiza e verifica gravações e publica somente atores aprovados. O jogo conserva áudio e legenda anteriores juntos até existir a versão revisada de cada fala. Testes de sintaxe, 1105 quadros simulados da abertura, seis moradores e transformação passaram; inspeção WebGL, audição e desempenho reais pendentes. A geração de áudio ocorre no CI e não é considerada concluída até a publicação dos arquivos.


## 0.21.0
Reencenação da introdução: quarto com materiais pintados, iluminação mais contida, mãos menores, mensagem sobre desaparecimento, arquivo fictício de madrugada com assobio, caderno de campo, olhar para janela, fechar notebook e guardar gravador. Pistas no diário e nos relatos dos moradores. Proa fechada e convés de madeira, máscara da água dentro do casco e reflexos menos intensos. Boca dos moradores com abertura reduzida e sem linha de boca duplicada. Preparação inicial limitada a 1,1 s; falas cinematográficas atrasadas por mais de 1,8 s são descartadas com legenda mantida; cenas esperam apenas áudio em reprodução por até 5,5 s. Testes de sintaxe e 1801 quadros simulados da abertura (antes do ajuste final de alcance da mão), seis moradores e transição da Matinta passaram. Sem validação visual ou auditiva em WebGL real nesta revisão. A dublagem v111 foi publicada; o novo roteiro v112 é ativado apenas quando suas gravações são publicadas pelo CI.


## 0.22.0
Caso de Elias, morador desaparecido de São Jerônimo. Anexo de 15 segundos em cena 3D separada, renderizado em tempo real a 16 fps em textura no notebook: quintal, figura, transformação, falha de gravação e efeitos sincronizados. Pesquisa ocorre após o vídeo. Caderno e pista examinável de Elias persistida no save. Trilhas curvadas, barracas, passarelas, quintal com oferenda, proa reforçada e sincronização da máscara de água. Filmadora DV com saturação moderada, vinheta, enquadramento e HUD discretos. Verificação de sintaxe e integração dos módulos concluída; execução WebGL, áudio e FPS reais não verificados neste ambiente (DNS externo indisponível). A revisão de diálogos v112 tem oito arquivos publicados; demais linhas usam o pacote anterior. 


## 0.23.0
Revisão do modelo híbrido: pele com variação violácea, cabelo grisalho, tecido vermelho e plumagem em três tons, olhos claros, manto e detalhes de peito. Ave com variações de pena. Transformação com contrações, movimento de punhos, tecido e abertura das asas revisados. Nova edição dos efeitos vocais gravados existentes, com mais destaque para dor humana; não houve novas gravações. Moradores com pequenas rotas diurnas, parada junto ao jogador, piscadas e gestos. Digitação e pegada da filmadora revisadas; vídeo recebido tem cenário texturizado e transformação de nove segundos. Caderno J com tradição oral, hipóteses fictícias do caso e orientação de rotas. Mapa recebeu trilha, poças, fachadas e fitas animadas. Testes de sintaxe em seis módulos e execução em ambiente JS simulado: 1629 poses, 1537 quadros da introdução, 240 quadros do vídeo e seis NPCs. WebGL real, audição, FPS e navegação completa não verificados; acesso HTTP externo indisponível no ambiente de teste.


## 0.24.0
Abertura com relógio independente da voz, digitação em ritmo reduzido, câmera aproxima a tela durante leitura, quadro de anotações texturizado, janela com silhueta urbana, página fictícia Arquivo do Norte com relato de 2008. Fechamento do notebook entre 69 e 72,2 s, pegada da câmera entre 74 e 77,8 s e saída após 79,5 s. Seis falas inéditas com pacote neural separado v116; legendas novas funcionam sem as gravações. Margem com palafitas decorativas, raízes e pedras instanciadas, clareira e deck de pesca. Testes de sintaxe e 2389 quadros simulados da introdução passaram. Não houve validação visual, auditiva ou WebGL real, pois o ambiente não resolve o domínio GitHub Pages. A dublagem nova depende da conclusão do workflow de geração.


## 0.25.0
Preserva a paleta e silhueta híbrida, acrescenta dedos com duas articulações e garras, mechas mais finas, relevos faciais, tecido rasgado e penas secundárias. Forma híbrida com 4264 triângulos; pico de transformação 4516. Testes estruturais de 1089 poses passaram. A sequência de transformação deixa de carregar e tocar o pacote de gemidos, e usa apenas gravações existentes de gritos humanos/monstruosos, pausas e ruído de tecido. Quatro caminhos de áudio simulados passaram (dois tipos de gravação presentes, apenas um ou nenhum). Não foram realizadas novas gravações nem inspeção visual/auditiva em navegador real.


## 0.27.0
Mantém o grito humano de 6,2 segundos da versão anterior. Substitui o final por rugido de 3,45 segundos, de JalynCatbtg (CC0), e o ataque por uma mixagem de vocalização de colorsCrimsonTears (CC0) com grito de ave de Dan Knoflicek (CC BY 3.0). Créditos em assets/sfx/matinta-roars.CREDITS.txt. Ambos publicados e verificados por FFmpeg. Coreografia híbrida específica: agachamento, aproximação lateral, extensão de garras, agarrão, golpe lateral na filmadora e recuo, com mesma sequência no estúdio. Sintaxe validada; teste automatizado Chromium da versão nova solicitado. Qualidade artística e auditiva não avaliada pessoalmente.


## 0.29.0
Modelo híbrido: braços e pernas usam malhas contínuas deformadas entre articulações, com iluminação interpolada. Conexões flexíveis no quadril/tronco, ombros, punhos, pescoço, crânio, mandíbula e asas preservam o visual e a paleta retrô. Quinze superfícies de ligação com atualização somente quando a matriz local da articulação muda. Jumpscare usa gravação humana de DanJFilms, CC0 (https://freesound.org/people/DanJFilms/sounds/845164/), com pitch moderadamente reduzido e corte de 1,16 segundo; alternativa também exclusivamente humana. Áudio da transformação preservado integralmente. Arquivo novo publicado e sintaxe conferida; teste de navegador verifica áudio, movimentos e retorno do painel. Qualidade visual e sonora subjetiva não avaliada pessoalmente.


## 0.31.0 — campanha ampliada
- Abertura com câmera suavizada por tempo real, fechamento do notebook, filmadora e desembarque contínuo. Grão DV variável, foco de movimento e data de fita atualizada.
- Duas noites, quatro evidências com captura manual (clique esquerdo ou Espaço por 2,1 segundos), duas pistas obrigatórias no segundo dia, dois moradores adicionais (oito no total), rádio, caderno e oferenda. Descanso com entrada na hospedagem, fade, alteração de luz, vista pela janela real, aparição e saída. Resgate com Raimundo, perseguição até o trapiche, embarque e partida; preserva três desfechos.
- Novas expressões faciais e atuação dos moradores; dublagem neural v123 em geração, com checagem ASR e fallback para versões anteriores. Falas novas sem áudio disponível mantêm legendas. A qualidade auditiva subjetiva não foi avaliada pessoalmente.
- Referências de tradição oral: O mito da Matinta Perera (https://periodicos.ufpa.br/index.php/amazonica/article/view/1878), Imagens da Matinta Perera em contexto amazônico (https://ojs.uel.br/revistas/uel/index.php/boitata/article/view/30706), e Conto Ribeirinho (https://radio.ufpa.br/index.php/podcast-conto-ribeirinho/podcast-conto-ribeirinho/). O chamado dobrado, as variações da lenda e a oferta de fumo/café inspiram a investigação; Elias e São Jerônimo são fictícios.
- Primeira regressão Chromium 46309103942: 990 poses de locomoção, 15 junções deformáveis, áudio de transformação e ataque, campanha com quatro arquivos e final resgatado, sem exceções JS. O screenshot final excedeu o timeout; nova regressão remove a dependência dessa captura. A campanha automatizada usa posições e tempo determinísticos, não substitui teste humano completo da navegação e do visual.
