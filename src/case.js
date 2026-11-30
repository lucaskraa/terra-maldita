// A última sessão: fictional investigation.
export const caseFiles=[
  {
    "id": "letter",
    "label": "Envelope da hospedagem",
    "x": -7.9,
    "z": 19.2,
    "title": "A reserva",
    "text": "A ficha da hospedagem tem o nome do meu canal. Elias preencheu antes de a mensagem chegar. Saída prevista: 22 de agosto, 04:13. No verso: NÃO REBOBINAR.",
    "stage": "day1"
  },
  {
    "id": "ledger",
    "label": "Livro de fiado",
    "x": -8.5,
    "z": -1.3,
    "title": "A encomenda",
    "text": "Elias comprou uma fita virgem, pilhas e uma chave da sala de projeção. O recibo foi assinado com o nome do meu canal. A loja não tinha computador.",
    "stage": "day1"
  },
  {
    "id": "photo",
    "label": "Fotografia do cinema",
    "x": -14.8,
    "z": -19.2,
    "title": "Os sete lugares",
    "text": "Seis pessoas diante de um lençol branco. Na sétima cadeira, uma filmadora idêntica à minha. A fotografia é de 2008.",
    "stage": "day1"
  },
  {
    "id": "tape",
    "label": "Fita do repetidor",
    "x": 10.1,
    "z": -23,
    "title": "O lado B",
    "text": "A fita tem o som do barco chegando ontem. Depois, minha tosse. Ela foi lacrada em 2008.",
    "stage": "day2"
  },
  {
    "id": "register",
    "label": "Registro do sino",
    "x": 3.8,
    "z": -32.5,
    "title": "A dívida",
    "text": "Em 2008 tentaram abafar o assobio gravando-o. Elias guardou a cópia. Quando tentou devolver a promessa, desapareceu. Não ofereça a voz de outra pessoa como pagamento.",
    "stage": "day2"
  },
  {
    "id": "reel",
    "label": "Rolo da projeção",
    "x": -5.1,
    "z": -28.1,
    "stage": "day2",
    "title": "A última sessão",
    "text": "A etiqueta diz 22/08/2014 — 04:13. A cena final mostra o trapiche e a minha câmera. Dois finais estão escritos à mão: DEVOLVER A FITA ou LEVAR A FITA."
  },
  {
    "id": "log",
    "label": "Diário do repetidor",
    "x": 16.8,
    "z": -14.2,
    "stage": "day2",
    "title": "O sinal impossível",
    "text": "O repetidor está desligado desde 2008. Hoje transmite sem energia. Irene escreveu: quando a voz for a sua, não responda."
  }
];
export const hauntEvents=[
  {
    "id": "dayWindow",
    "phase": "day1",
    "x": -11,
    "z": 19,
    "r": 5,
    "after": 0,
    "duration": 5,
    "text": "",
    "kind": "window",
    "note": "Uma cortina se move. A porta continua trancada."
  },
  {
    "id": "dayRadio",
    "phase": "day1",
    "x": 10,
    "z": 22,
    "r": 5,
    "after": 1,
    "duration": 4,
    "text": "",
    "kind": "radio",
    "note": "O rádio estala. O ponteiro não se move."
  },
  {
    "id": "nightKnock",
    "phase": "night1",
    "x": -11,
    "z": 19,
    "r": 6,
    "after": 0,
    "duration": 6,
    "text": "",
    "kind": "knock",
    "note": "Três batidas. Uma pausa. Outras três, agora do lado de fora."
  },
  {
    "id": "nightShadow",
    "phase": "night1",
    "x": 0,
    "z": 12,
    "r": 7,
    "after": 0,
    "duration": 4,
    "text": "",
    "kind": "shadow",
    "note": "Alguém está parado na praça. Quando você procura de novo, não há ninguém."
  },
  {
    "id": "nightReturn",
    "phase": "night1",
    "x": -6,
    "z": -10,
    "r": 9,
    "after": 1,
    "duration": 5,
    "text": "",
    "kind": "echo",
    "note": "O assobio tem o mesmo ritmo das batidas na hospedagem."
  },
  {
    "id": "dayFootprint",
    "phase": "day2",
    "x": -10,
    "z": -20,
    "r": 6,
    "after": 0,
    "duration": 5,
    "text": "",
    "kind": "prints",
    "note": "Pegadas úmidas terminam diante da oferenda. Não há marcas de volta."
  },
  {
    "id": "nightBell",
    "phase": "night2",
    "x": 0,
    "z": -29,
    "r": 8,
    "after": 1,
    "duration": 5,
    "text": "",
    "kind": "bell",
    "note": "O sino toca uma vez. Não há ninguém na capela."
  },
  {
    "id": "dayWatch",
    "phase": "day1",
    "x": 0,
    "z": 12,
    "r": 7,
    "after": 0,
    "duration": 8,
    "text": "",
    "note": "Uma figura imóvel durante o dia desapareceu.",
    "kind": "watch"
  },
  {
    "id": "daySignal",
    "phase": "day2",
    "x": 15,
    "z": -13,
    "r": 8,
    "after": 0,
    "duration": 8,
    "text": "",
    "note": "O repetidor transmitiu sem energia.",
    "kind": "signal"
  },
  {
    "id": "dayDouble",
    "phase": "day2",
    "x": -3,
    "z": -26,
    "r": 8,
    "after": 0,
    "duration": 7,
    "text": "",
    "note": "A figura da praça reapareceu.",
    "kind": "watch"
  }
];
export function caseSummary(found,seen){return [...caseFiles.filter(x=>found.has(x.id)).map(x=>x.title+': '+x.text),...hauntEvents.filter(x=>seen.has(x.id)).map(x=>x.note)].join('\n\n')||'O caso ainda não foi reconstruído.';}
export function chapterReady(phase,found,interviews,secondTalk,clues){const ids=caseFiles.filter(x=>x.stage===phase).map(x=>x.id);return {count:ids.filter(x=>found.has(x)).length,total:ids.length,ready:ids.every(x=>found.has(x))&&(phase==='day1'?interviews.size>=3:secondTalk&&clues.size>=2)};}
