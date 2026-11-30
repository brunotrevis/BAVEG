/* Dados fictícios do protótipo — nenhum nome, valor ou evento é real. */
window.DATA = {
  me: {
    id: 'm1',
    nome: 'Carlos Eduardo Ribeiro',
    posto: 'Cb',
    guerra: 'Ribeiro',
    turma: 1998,
    bateria: '2ª Bateria',
    situacao: 'Reserva',
    cidade: 'Guarapuava/PR',
    telefone: '(42) 9 9812-3344',
    email: 'carlos.ribeiro@email.com',
    nascimento: '14/03/1979',
    sobre: 'Servi de 1998 a 2001. Hoje toco uma oficina mecânica no bairro Santa Cruz. Sempre presente nos churrascos da turma.',
    plano: 'Mensal',
    valor: 20,
    status: 'em-dia',
    proxima: '10/12/2026',
    forma: 'Pix'
  },

  diretoria: [
    { nome: 'Paulo Roberto Andrade', posto: 'Cap R1', cargo: 'Presidente' },
    { nome: 'Anderson Luiz Pacheco', posto: '1º Sgt', cargo: 'Secretário' },
    { nome: 'Edson Wagner Kruger', posto: 'ST', cargo: 'Tesoureiro' }
  ],

  posts: [
    {
      id: 'p1', fixado: true,
      autor: 'Cap R1 Andrade', cargo: 'Presidente', quando: 'há 2 dias',
      titulo: 'Confraternização de fim de ano: 13 de dezembro',
      texto: 'Companheiros, nosso churrasco de fim de ano está confirmado para sábado, 13 de dezembro, a partir das 11h, na sede campestre. A família é bem-vinda. Confirme sua presença com a comissão até o dia 8, para fecharmos a carne e as bebidas.',
      imagens: ['entardecer'],
      curtidas: 48, curtiu: false,
      comentarios: [
        { autor: '3º Sgt Sartori', texto: 'Presença confirmada, eu e a patroa!', quando: 'há 1 dia' },
        { autor: 'Sd Schmidt', texto: 'Posso levar meu filho de 10 anos?', quando: 'há 20 h' },
        { autor: 'Cap R1 Andrade', texto: 'Pode sim, Schmidt. Criança não paga.', quando: 'há 18 h' }
      ]
    },
    {
      id: 'p2',
      autor: '1º Sgt Pacheco', cargo: 'Secretário', quando: 'há 5 dias',
      titulo: 'Fotos do encontro de novembro',
      texto: 'Obrigado a todos que foram no encontro do dia 15. Foi o maior público do ano: 74 veteranos. Subi as fotos na galeria. Se você tiver fotos suas, envie pelo seu perfil.',
      imagens: ['formatura', 'araucarias', 'bandeira', 'turma'],
      curtidas: 63, curtiu: true,
      comentarios: [
        { autor: 'Cb Zanella', texto: 'Que saudade desse pátio. Bom demais rever a turma de 89.', quando: 'há 4 dias' }
      ]
    },
    {
      id: 'p3',
      autor: 'ST Kruger', cargo: 'Tesoureiro', quando: 'há 1 semana',
      titulo: 'Mensalidade de dezembro disponível',
      texto: 'O Pix e o boleto de dezembro já estão na sua área de assinatura. Quem está no plano anual não precisa fazer nada. Dúvidas sobre pagamento, fale comigo pelo WhatsApp da tesouraria.',
      imagens: [],
      curtidas: 9, curtiu: false,
      comentarios: []
    },
    {
      id: 'p4',
      autor: 'Cap R1 Andrade', cargo: 'Presidente', quando: 'há 2 meses',
      titulo: 'Desfile de 7 de Setembro: obrigado, veteranos',
      texto: 'Mais de 50 veteranos desfilaram com a bateria este ano. A cidade aplaudiu de pé. Obrigado a quem acordou cedo e vestiu a camiseta da BaVeG.',
      imagens: ['desfile'],
      curtidas: 112, curtiu: false,
      comentarios: [
        { autor: 'Cb Prado', texto: 'Arrepiou passar na frente do palanque.', quando: 'há 2 meses' },
        { autor: 'Sd Kuster', texto: 'Ano que vem eu vou!', quando: 'há 2 meses' }
      ]
    }
  ],

  eventos: [
    { dia: '13', mes: 'dez', titulo: 'Confraternização de fim de ano', local: 'Sede campestre · 11h' },
    { dia: '20', mes: 'jan', titulo: 'Reunião aberta da diretoria', local: 'Online · 20h' },
    { dia: '07', mes: 'set', titulo: 'Desfile cívico de 7 de Setembro', local: 'Rua XV de Novembro · 8h' }
  ],

  aniversariantes: [
    { nome: 'Sd Schmidt', dia: '03/12' },
    { nome: '3º Sgt Sartori', dia: '11/12' },
    { nome: 'Cb Prado', dia: '27/12' }
  ],

  fotos: [
    { art: 'formatura', legenda: 'Formatura no pátio, encontro de novembro', cat: 'Encontros', autor: '1º Sgt Pacheco' },
    { art: 'quartel1998', legenda: 'Turma de 1998 no rancho', cat: 'Tempo de quartel', autor: 'Cb Ribeiro' },
    { art: 'desfile', legenda: 'Desfile de 7 de Setembro', cat: 'Desfiles', autor: 'Cap R1 Andrade' },
    { art: 'araucarias', legenda: 'Acampamento no campo de instrução', cat: 'Tempo de quartel', autor: 'Cb Zanella' },
    { art: 'entardecer', legenda: 'Fim de tarde na sede campestre', cat: 'Encontros', autor: '3º Sgt Sartori' },
    { art: 'bandeira', legenda: 'Hasteamento da bandeira', cat: 'Desfiles', autor: '1º Sgt Pacheco' },
    { art: 'turma', legenda: 'Reencontro da turma de 2004', cat: 'Encontros', autor: '3º Sgt Sartori' },
    { art: 'obuseiro', legenda: 'Exercício de tiro, 1995', cat: 'Tempo de quartel', autor: 'Cb Freitas' },
    { art: 'noite', legenda: 'Guarda noturna, 2011', cat: 'Tempo de quartel', autor: 'Sd Kuster' }
  ],

  minhasFotos: ['quartel1998', 'entardecer', 'obuseiro'],

  historico: [
    { ref: 'Novembro/2026', pago: '08/11/2026', forma: 'Pix', valor: 20, status: 'Pago' },
    { ref: 'Outubro/2026', pago: '10/10/2026', forma: 'Pix', valor: 20, status: 'Pago' },
    { ref: 'Setembro/2026', pago: '09/09/2026', forma: 'Cartão', valor: 20, status: 'Pago' },
    { ref: 'Agosto/2026', pago: '12/08/2026', forma: 'Boleto', valor: 20, status: 'Pago' }
  ],

  planos: [
    { id: 'mensal', nome: 'Mensal', total: 20, por: 'por mês', mes: 20, nota: 'Renova todo mês. Cancele quando quiser.' },
    { id: 'semestral', nome: 'Semestral', total: 108, por: 'a cada 6 meses', mes: 18, nota: 'Sai R$ 18 por mês.' },
    { id: 'anual', nome: 'Anual', total: 192, por: 'por ano', mes: 16, nota: 'Sai R$ 16 por mês. O mais escolhido.', destaque: true }
  ],

  membros: [
    { nome: 'Paulo Roberto Andrade', posto: 'Cap R1', turma: 1990, situacao: 'Reserva', plano: 'Anual', status: 'em-dia' },
    { nome: 'Anderson Luiz Pacheco', posto: '1º Sgt', turma: 2006, situacao: 'Ativa', plano: 'Anual', status: 'em-dia' },
    { nome: 'Edson Wagner Kruger', posto: 'ST', turma: 1984, situacao: 'Reserva', plano: '—', status: 'isento' },
    { nome: 'Carlos Eduardo Ribeiro', posto: 'Cb', turma: 1998, situacao: 'Reserva', plano: 'Mensal', status: 'em-dia' },
    { nome: 'Marcos Vinícius Sartori', posto: '3º Sgt', turma: 2004, situacao: 'Reserva', plano: 'Semestral', status: 'em-dia' },
    { nome: 'João Pedro Kuster', posto: 'Sd', turma: 2011, situacao: 'Reserva', plano: 'Mensal', status: 'atrasado' },
    { nome: 'Rafael Moreira Lopes', posto: '2º Ten R2', turma: 2001, situacao: 'Reserva', plano: 'Anual', status: 'em-dia' },
    { nome: 'Luciano Batista Freitas', posto: 'Cb', turma: 1995, situacao: 'Reserva', plano: 'Mensal', status: 'atrasado' },
    { nome: 'Diego Henrique Schmidt', posto: 'Sd', turma: 2015, situacao: 'Reserva', plano: 'Mensal', status: 'em-dia' },
    { nome: 'Gilmar Antônio Zanella', posto: 'Cb', turma: 1989, situacao: 'Reserva', plano: 'Anual', status: 'em-dia' },
    { nome: 'Vanderlei Costa Prado', posto: 'Cb', turma: 1992, situacao: 'Reserva', plano: 'Mensal', status: 'atrasado' },
    { nome: 'Sérgio Luís Bortolini', posto: '2º Sgt', turma: 1997, situacao: 'Reserva', plano: 'Semestral', status: 'em-dia' },
    { nome: 'Renato Alves Gaspar', posto: 'Sd', turma: 2019, situacao: 'Reserva', plano: 'Mensal', status: 'em-dia' },
    { nome: 'Osmar Pereira Lemes', posto: 'S Ten', turma: 1979, situacao: 'Reserva', plano: '—', status: 'isento' }
  ],

  pendentes: [
    { nome: 'Thiago Ramos Bueno', posto: '3º Sgt', turma: 2009, situacao: 'Reserva', quando: 'hoje, 09:12', indicacao: 'Indicado por 3º Sgt Sartori' },
    { nome: 'Fernando Luís Teixeira', posto: 'Sd', turma: 2018, situacao: 'Reserva', quando: 'ontem', indicacao: 'Sem indicação' },
    { nome: 'Ivo Mattos Rocha', posto: 'Cb', turma: 1986, situacao: 'Reserva', quando: 'há 3 dias', indicacao: 'Indicado por Cb Zanella' }
  ],

  painel: {
    ativos: 214, emDia: 186, atrasados: 21, isentos: 7,
    arrecadado: 3720,
    meses: [
      { m: 'jun', v: 2840 }, { m: 'jul', v: 3060 }, { m: 'ago', v: 3180 },
      { m: 'set', v: 3420 }, { m: 'out', v: 3560 }, { m: 'nov', v: 3720 }
    ]
  },

  notificacoes: [
    { texto: '3º Sgt Sartori curtiu sua foto “Turma de 1998 no rancho”.', quando: 'há 2 h' },
    { texto: 'Cap R1 Andrade respondeu seu comentário na confraternização.', quando: 'há 18 h' },
    { texto: 'Nova publicação da diretoria: Fotos do encontro de novembro.', quando: 'há 5 dias' }
  ]
};
