export const ROTEIRO_ATALHOS = [
  {
    id: 'ceia',
    label: 'Ceia',
    subtitle: 'Receitas & lista',
    bgClass: 'bg-vermelho/10 text-vermelho',
    icon: `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
      <path stroke-linecap="round" stroke-linejoin="round" d="M3 13h18M5 13a7 7 0 0114 0M12 6V4m-4 15h8m-9-3h10" />
    </svg>`
  },
  {
    id: 'decor',
    label: 'Decoração',
    subtitle: 'Do zero',
    bgClass: 'bg-pinheiro/10 text-pinheiro',
    icon: `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
      <path stroke-linecap="round" stroke-linejoin="round" d="M12 3l2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5L12 3z" />
    </svg>`
  },
  {
    id: 'amigo',
    label: 'Amigo',
    subtitle: 'Sorteio fácil',
    bgClass: 'bg-dourado/20 text-dourado-dark',
    icon: `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
      <path stroke-linecap="round" stroke-linejoin="round" d="M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2v-7m16 0H4m16 0V9a2 2 0 00-2-2h-3.5M4 12V9a2 2 0 012-2h3.5m2.5 0V21m0-14c0-2.2-1.5-3.5-3-3.5S6.5 4.8 6.5 6.5 8 7 12 7zm0 0c0-2.2 1.5-3.5 3-3.5S17.5 4.8 17.5 6.5 16 7 12 7z" />
    </svg>`
  },
  {
    id: 'jogos',
    label: 'Jogos',
    subtitle: 'Mímica & quiz',
    bgClass: 'bg-vermelho/10 text-vermelho',
    icon: `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
      <path stroke-linecap="round" stroke-linejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>`
  },
  {
    id: 'clima',
    label: 'Ambiente',
    subtitle: 'Som & brinde',
    bgClass: 'bg-pinheiro/10 text-pinheiro',
    icon: `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
      <path stroke-linecap="round" stroke-linejoin="round" d="M9 19V6l12-3v13M9 19a2 2 0 11-4 0 2 2 0 014 0zm12-3a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>`
  }
];

export const ROTEIRO_FASES = [
  {
    id: 'dia23',
    badge: 'Dia 23',
    titulo: 'Dia 23 — Adiantando sem correria',
    subtitulo: 'O segredo de um Natal tranquilo começa na véspera da véspera.',
    dotClass: 'bg-pinheiro',
    badgeClass: 'bg-pinheiro/10 text-pinheiro',
    etapas: [
      {
        id: 'd23-1',
        horario: '14:00',
        titulo: 'Conferir bebidas e itens da despensa',
        dica: 'Veja o que já tem em casa e anote só o essencial para evitar filas enormes amanhã.'
      },
      {
        id: 'd23-2',
        horario: '16:00',
        titulo: 'Temperar e marinar o prato principal',
        dica: 'Deixar a carne ou sobrecoxa marinando de um dia para o outro garante sabor incrível sem esforço.'
      },
      {
        id: 'd23-3',
        horario: '18:00',
        titulo: 'Fazer o pavê ou sobremesa gelada',
        dica: 'Pavê e mousse ficam ainda mais firmes e gostosos gelando a noite toda — e liberam a cozinha no dia 24.'
      },
      {
        id: 'd23-4',
        horario: '19:30',
        titulo: 'Separar toalha, travessas e itens de decoração',
        dica: 'Teste o pisca-pisca hoje e deixe velas, guardanapos e taças reunidos num cantinho.'
      },
      {
        id: 'd23-5',
        horario: '20:30',
        titulo: 'Alinhar horários com a família e o Amigo Secreto',
        dica: 'Confirme quem leva bebida ou prato e garanta que todo mundo sabe a hora de chegar.'
      }
    ]
  },
  {
    id: 'manha24',
    badge: 'Manhã 24',
    titulo: 'Manhã do Dia 24',
    subtitulo: 'Compras frescas, casa ganhando clima e cozinha adiantada.',
    dotClass: 'bg-dourado-dark',
    badgeClass: 'bg-dourado/20 text-dourado-dark',
    etapas: [
      {
        id: 'm24-1',
        horario: '08:30',
        titulo: 'Compras frescas de última hora',
        dica: 'Pão para rabanada, folhas verdes, frutas e gelo logo cedo, antes do mercado lotar.'
      },
      {
        id: 'm24-2',
        horario: '10:00',
        titulo: 'Montar a decoração da mesa e da sala',
        dica: 'Com luz natural fica bem mais fácil ajeitar arranjos, galhos verdes e o fio de pisca-pisca.'
      },
      {
        id: 'm24-3',
        horario: '11:00',
        titulo: 'Preparar a base do arroz e do salpicão',
        dica: 'Cozinhe e desfie o frango, pique legumes e deixe tudo tampado na geladeira para montar rapidinho.'
      },
      {
        id: 'm24-4',
        horario: '12:30',
        titulo: 'Almoço leve e pausa de 30 minutos',
        dica: 'Coma algo simples e descanse um pouco. Natal gostoso começa com você inteira para curtir.'
      }
    ]
  },
  {
    id: 'tarde24',
    badge: 'Tarde 24',
    titulo: 'Tarde do Dia 24',
    subtitulo: 'Forno trabalhando por você e casa entrando no clima da festa.',
    dotClass: 'bg-vermelho',
    badgeClass: 'bg-vermelho/10 text-vermelho',
    etapas: [
      {
        id: 't24-1',
        horario: '14:30',
        titulo: 'Colocar todas as bebidas para gelar',
        dica: 'Água, sucos, refrigerantes e espumante na geladeira ou no balde com gelo e uma pitada de sal.'
      },
      {
        id: 't24-2',
        horario: '15:30',
        titulo: 'Colocar o prato principal para assar',
        dica: 'Calcule o tempo de forno com folga para não precisar correr quando os convidados chegarem.'
      },
      {
        id: 't24-3',
        horario: '17:00',
        titulo: 'Finalizar salpicão, arroz e farofa crocante',
        dica: 'Deixe a batata palha e a farofa para colocar perto de servir, mantendo tudo bem crocante.'
      },
      {
        id: 't24-4',
        horario: '17:45',
        titulo: 'Arrumar a mesa posta e o cantinho das fotos',
        dica: 'Organize pratos, talheres, guardanapos e deixe um espaço livre para as travessas quentes.'
      },
      {
        id: 't24-5',
        horario: '18:30',
        titulo: 'Banho sem pressa, roupa pronta e playlist engatilhada',
        dica: 'Deixe a caixinha de som carregada e a playlist da aba Ambiente já aberta no celular.'
      }
    ]
  },
  {
    id: 'ceia24',
    badge: '19h–23h',
    titulo: 'Hora da Ceia',
    subtitulo: 'Luz aconchegante, mesa bonita, brinde sincero e comida quente.',
    dotClass: 'bg-pinheiro-light',
    badgeClass: 'bg-pinheiro/10 text-pinheiro',
    etapas: [
      {
        id: 'c24-1',
        horario: '19:30',
        titulo: 'Apagar a luz branca e acender pisca-pisca e velas',
        dica: 'O truque de ouro: trocar a luz fria do teto por luz quente transforma a sala na hora.'
      },
      {
        id: 'c24-2',
        horario: '19:45',
        titulo: 'Ligar a playlist natalina em volume aconchegante',
        dica: 'Volume baixinho o suficiente para todo mundo conversar sem precisar elevar a voz.'
      },
      {
        id: 'c24-3',
        horario: '20:30',
        titulo: 'Foto em família antes de bagunçar a mesa',
        dica: 'Todo mundo arrumado, mesa impecável e sorrisos descansados — o melhor registro da noite.'
      },
      {
        id: 'c24-4',
        horario: '21:00',
        titulo: 'Momento do Brinde e Rodada da Gratidão',
        dica: 'Abra a aba Ambiente para ler o texto pronto e convidar cada um a dizer 1 coisa boa do ano.'
      },
      {
        id: 'c24-5',
        horario: '21:15',
        titulo: 'Servir a ceia e aproveitar sem culpa',
        dica: 'Comida na mesa, celular de lado e conversa boa. A louça espera!'
      }
    ]
  },
  {
    id: 'meianoite',
    badge: '00h+',
    titulo: 'Meia-Noite & Diversão',
    subtitulo: 'Abraços, sobremesa, troca de presentes e boas risadas.',
    dotClass: 'bg-vermelho-light',
    badgeClass: 'bg-vermelho/10 text-vermelho',
    etapas: [
      {
        id: 'mn-1',
        horario: '23:30',
        titulo: 'Servir as sobremesas e preparar as taças',
        dica: 'Traga o pavê, a rabanada e o mousse para a mesa e deixe as bebidas prontas para a virada.'
      },
      {
        id: 'mn-2',
        horario: '00:00',
        titulo: 'Abraço da Meia-Noite e Feliz Natal!',
        dica: 'Abrace quem está por perto e mande aquele áudio cheio de carinho para quem está longe.'
      },
      {
        id: 'mn-3',
        horario: '00:20',
        titulo: 'Revelação do Amigo Secreto',
        dica: 'Capriche nas pistas engraçadas antes de revelar quem tirou quem.'
      },
      {
        id: 'mn-4',
        horario: '01:00',
        titulo: 'Mímica Natalina e Quiz da Família',
        dica: 'Abra a aba Jogos para fechar a noite rindo junto — funciona para todas as idades!'
      }
    ]
  }
];
