// Fictional investigation material.
export const caseFiles=[
  {
    "id": "letter",
    "label": "Envelope devolvido",
    "x": -7.9,
    "z": 19.2,
    "title": "Envelope / 18 de agosto",
    "text": "A carta foi devolvida com a palavra AUSENTE. O destinatário é Elias. Dentro, uma folha em branco traz marcas de pressão: “Não deixe a fita voltar para a casa.” O carimbo é do dia seguinte ao desaparecimento."
  },
  {
    "id": "ledger",
    "label": "Livro de fiado",
    "x": -8.5,
    "z": -1.3,
    "title": "Livro de fiado / 16–19 de agosto",
    "text": "Elias comprou fumo e pilhas no dia 16. No dia 19, alguém assinou com o nome dele e pediu mais duas pilhas. A assinatura está invertida."
  },
  {
    "id": "photo",
    "label": "Fotografia antiga",
    "x": -14.8,
    "z": -19.2,
    "title": "Fotografia / sem data",
    "text": "Seis moradores posam diante da capela. Elias escreveu os nomes no verso. Há sete sombras no chão. Uma delas não corresponde a ninguém da fotografia."
  },
  {
    "id": "tape",
    "label": "Fita 04",
    "x": 10.1,
    "z": -23,
    "title": "Fita 04 / lado B",
    "text": "A etiqueta diz “não rebobinar”. Há dois cliques de microfone, o ruído de uma cadeira e o mesmo padrão de assobios. O contador continua andando depois de o aparelho parar."
  },
  {
    "id": "register",
    "label": "Registro antigo",
    "x": 1.8,
    "z": -35.3,
    "title": "Registro / 2008 e 2014",
    "text": "Duas páginas registram desaparecimentos em anos diferentes, sempre após uma promessa adiada. Na margem, a mesma frase: “O silêncio é uma resposta que ela não consegue imitar.”"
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
    "text": "Uma cortina se move. A porta continua trancada.",
    "kind": "window"
  },
  {
    "id": "dayRadio",
    "phase": "day1",
    "x": 10,
    "z": 22,
    "r": 5,
    "after": 1,
    "duration": 4,
    "text": "O rádio estala. O ponteiro não se move.",
    "kind": "radio"
  },
  {
    "id": "nightKnock",
    "phase": "night1",
    "x": -11,
    "z": 19,
    "r": 6,
    "after": 0,
    "duration": 6,
    "text": "Três batidas. Uma pausa. Outras três, agora do lado de fora.",
    "kind": "knock"
  },
  {
    "id": "nightShadow",
    "phase": "night1",
    "x": 0,
    "z": 12,
    "r": 7,
    "after": 0,
    "duration": 4,
    "text": "Alguém está parado na praça. Quando você procura de novo, não há ninguém.",
    "kind": "shadow"
  },
  {
    "id": "nightReturn",
    "phase": "night1",
    "x": -6,
    "z": -10,
    "r": 9,
    "after": 1,
    "duration": 5,
    "text": "O assobio tem o mesmo ritmo das batidas na hospedagem.",
    "kind": "echo"
  },
  {
    "id": "dayFootprint",
    "phase": "day2",
    "x": -10,
    "z": -20,
    "r": 6,
    "after": 0,
    "duration": 5,
    "text": "Pegadas úmidas terminam diante da oferenda. Não há marcas de volta.",
    "kind": "prints"
  },
  {
    "id": "nightBell",
    "phase": "night2",
    "x": 0,
    "z": -29,
    "r": 8,
    "after": 1,
    "duration": 5,
    "text": "O sino toca uma vez. Não há ninguém na capela.",
    "kind": "bell"
  }
];
export function caseSummary(found,seen){return [...caseFiles.filter(x=>found.has(x.id)).map(x=>x.title+': '+x.text),...hauntEvents.filter(x=>seen.has(x.id)).map(x=>x.text)].join('\n\n')||'Ainda não examinei os documentos espalhados pela vila.';}
