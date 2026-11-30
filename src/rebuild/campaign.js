export const CAMPAIGN = [
  {
    id:"s1", title:"I. A mensagem no tambor", place:"Estacao de radio",
    objective:"Preparar o microfone e abrir o pacote recebido",
    briefing:"Noite de 17 de junho de 1998. Lara Almeida volta a Belem depois de dez anos e encontra uma fita sem remetente.",
    clues:["fita","grande_mapa"],
    ending:null
  },
  {
    id:"s2", title:"II. A margem conhece seu nome", place:"Vila do Ingá",
    objective:"Desembarcar e procurar Dona Benigna",
    briefing:"A voz da fita chama Lara pelo nome antes que ela parta para o rio.",
    clues:["relogio","prata"],
    ending:null
  },
  {
    id:"s3", title:"III. O posto sem radio", place:"Mercado e trapiche",
    objective:"Comparar os relatos da mercante e do barqueiro",
    briefing:"As testemunhas negam fatos registrados no antigo jornal comunitario.",
    clues:["contrato","balao"],
    ending:null
  },
  {
    id:"s4", title:"IV. A capela de baixo", place:"Capela submersa",
    objective:"Encontrar a campa com o nome apagado",
    briefing:"Na vazante, um lateral da capela antiga aparece como um esqueleto de madeira.",
    clues:["campa","selo"],
    ending:null
  },
  {
    id:"s5", title:"V. Dois silêncios", place:"Casa da radio",
    objective:"Alinhar a frequencia 7.3 e revelar a segunda voz",
    briefing:"Uma batida regular repete a estrutura do assobio. Alguem esta usando a Matinta para apagar um crime.",
    clues:["fio","frequencia"],
    ending:null
  },
  {
    id:"s6", title:"VI. Quem responde", place:"Trilha da serra",
    objective:"Decidir o que sera protegido antes da cheia",
    briefing:"Dona Benigna confessa que Lara tem uma parte da historia e que ela sempre voltou para ouvir.",
    clues:["chave","promessa"],
    ending:null
  },
  {
    id:"s7", title:"VII. O Ingá", place:"Poço da viração",
    objective:"Assumir a verdade diante da entidade",
    briefing:"A cheia comeca. A vila deve escolher entre memoria, vinganca e silencio.",
    clues:["verdade"],
    ending:"choices"
  }
];

export const CLUES = {
  fita:{title:"Fita M-17",text:"Uma fita gravada em 1988. A data foi riscada e uma voz de criança diz: “não deixa o rio esquecer Lara”."},
  grande_mapa:{title:"Mapa de sesmaria",text:"O mapa antigo coloca a Vila do Ingá fora da cota atual. A estação de rádio ocupou a casa de uma família desalojada."},
  relogio:{title:"Relógio parado",text:"Um relógio de parede marcou 02:13 em todas as casas visitadas. Nenhum deles ficou sem bateria."},
  prata:{title:"Pingente de prata",text:"O pingente pertenceu a Conceição, irmã desaparecida de Lara. Está novo, como se tivesse sido guardado ontem."},
  contrato:{title:"Contrato fluvial",text:"A empreiteira comprou sete hectares sob nome falso. O estudo cita uma “remoção voluntária” da Vila do Ingá."},
  balao:{title:"Lista de embarques",text:"Na noite da enchente de 1988, ninguém constava como passageiro. Os moradores foram retirados por vozes que conheciam."},
  campa:{title:"Campa sem nome",text:"Sob a capela há uma sepultura vazia com marcas de arrasto. A madeira conserva uma inicial: C."},
  selo:{title:"Selo do conselho",text:"O selo da vila autoriza expulsar um morador por “perturbação da margem”. Foi usado contra Conceição."},
  fio:{title:"Fio de telefone",text:"O fio da rádio continua ligado à casa do prefeito, embora a central tenha sido desativada em 1991."},
  frequencia:{title:"Frequência 7.3",text:"A frequência não transmite música. Ela repete batimentos cardíacos alternados com assobios."},
  chave:{title:"Chave de ferro",text:"Abre o poço da viração. A outra face tem o nome “C. Almeida” marcado a fogo."},
  promessa:{title:"Diário de Benigna",text:"Conceição escreveu: “A Matinta não pede sangue. Ela pede testemunha. Se Lara voltar, diga o que sabem.”"},
  verdade:{title:"Gravação final",text:"Conceição ainda fala na fita, mas Lara percebe que nunca foi sua irmã gravando. Era uma cópia feita pela vila."}
};

export const CHARACTERS = [
  {name:"Dona Benigna",role:"Vidente e antiga radiotelegrafista",age:68,skin:0x8b5d43,cloth:0x4b5649,pants:0x302f29,hair:0xbdb2a0,shoe:0x2a2822},
  {name:"Seu Laudelino",role:"Barqueiro",age:54,skin:0x72503e,cloth:0x9a8462,pants:0x3d493f,hair:0x4a3d32,shoe:0x322d27},
  {name:"Dalva",role:"Mercante",age:46,skin:0x946b50,cloth:0x765246,pants:0x4b3e34,hair:0x26221f,shoe:0x302620},
  {name:"Nilo",role:"Estudante e operador",age:19,skin:0x7f5943,cloth:0x5d6b67,pants:0x2f3a36,hair:0x171815,shoe:0x24251f},
  {name:"Prefeito Avelino",role:"Representante da empreiteira",age:61,skin:0x9b7559,cloth:0xd0c5a5,pants:0x4d5147,hair:0x777165,shoe:0x1f211d},
  {name:"Iara",role:"Guardiã da capela",age:34,skin:0x805941,cloth:0x59644a,pants:0x31372f,hair:0x201f1b,shoe:0x262820}
];

export function nextChapter(chapter, decisions){return chapter}
