// Dados do Módulo 2: Decoração "Do Zero" (6 ideias DIY custo zero + checklist doméstico)

export const DECOR_IDEAS = [
  {
    id: 'tacas-velas',
    titulo: 'Taças Viradas com Vela e Enfeite',
    badge: 'R$ 0 — usa o que tem!',
    tempo: '10 min',
    ondeUsar: 'Centro da mesa da ceia',
    efeitoVisual: 'Transforma taças comuns em castiçais dignos de revista em poucos minutos.',
    svg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-14 h-14">
      <rect width="80" height="80" rx="16" fill="#FDF8F5"/>
      <ellipse cx="40" cy="66" rx="22" ry="4" fill="#F3E9E2"/>
      <path d="M27 64H53L48 56H32L27 64Z" fill="#D4A373" fill-opacity="0.35"/>
      <path d="M28 64C28 48 30 38 40 38C50 38 52 48 52 64H28Z" stroke="#1B4332" stroke-width="2" fill="#FFFFFF" fill-opacity="0.7"/>
      <circle cx="40" cy="54" r="6" fill="#9B2226"/>
      <path d="M35 60C37 56 43 56 45 60" stroke="#1B4332" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="40" y1="38" x2="40" y2="26" stroke="#1B4332" stroke-width="2"/>
      <line x1="30" y1="26" x2="50" y2="26" stroke="#1B4332" stroke-width="2.5" stroke-linecap="round"/>
      <rect x="35" y="19" width="10" height="7" rx="1.5" fill="#F3E9E2" stroke="#D4A373" stroke-width="1.5"/>
      <path d="M40 10C40 10 43 14 43 16.5C43 18.2 41.7 19.5 40 19.5C38.3 19.5 37 18.2 37 16.5C37 14 40 10 40 10Z" fill="#D4A373"/>
    </svg>`,
    materiais: [
      '3 taças transparentes (podem ser de alturas diferentes)',
      '3 bolinhas de Natal antigas, pinhas ou raminhos de alecrim/folhas verdes',
      '3 velinhas baixas (rechaud ou vela comum cortada)',
      '1 prato raso ou bandeja para apoiar (opcional)',
    ],
    passos: [
      'Limpe bem as taças com um pano seco para ficarem brilhando.',
      'Coloque uma bolinha de Natal, uma pinha ou um raminho verde sobre a mesa (ou bandeja) e cubra com a taça virada de cabeça para baixo.',
      'A base da taça agora fica para cima, funcionando como um pedestal elegante.',
      'Apoie uma velinha acesa sobre a base de cada taça virada (use um pinguinho de cera derretida se precisar firmar).',
      'Agrupe as 3 taças no centro da mesa: o reflexo da vela no vidro cria uma luz dourada instantânea.',
    ],
    dicaExtra: 'Se não tiver bolinhas de Natal, coloque uvas, cerejas ou folhas verdes sob a taça — fica lindo e natural!',
  },
  {
    id: 'garrafas-pisca',
    titulo: 'Garrafas de Vidro com Pisca-Pisca',
    badge: 'R$ 0 — usa o que tem!',
    tempo: '15 min',
    ondeUsar: 'Aparador, janela ou cantinho das fotos',
    efeitoVisual: 'Luminárias aconchegantes que substituem a luz branca fria e deixam a sala mágica.',
    svg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-14 h-14">
      <rect width="80" height="80" rx="16" fill="#FDF8F5"/>
      <ellipse cx="40" cy="68" rx="18" ry="3.5" fill="#F3E9E2"/>
      <path d="M35 16H45V26L52 36V64C52 65.7 50.7 67 49 67H31C29.3 67 28 65.7 28 64V36L35 26V16Z" fill="#1B4332" fill-opacity="0.12" stroke="#1B4332" stroke-width="2"/>
      <path d="M34 38C38 42 44 41 46 46C48 51 34 52 36 58C38 62 45 61 46 63" stroke="#D4A373" stroke-width="1.5" stroke-dasharray="2 2"/>
      <circle cx="36" cy="41" r="2.5" fill="#D4A373"/>
      <circle cx="45" cy="46" r="2.5" fill="#D4A373"/>
      <circle cx="37" cy="53" r="2.5" fill="#D4A373"/>
      <circle cx="44" cy="60" r="2.5" fill="#D4A373"/>
      <circle cx="40" cy="49" r="2" fill="#9B2226"/>
      <path d="M35 24H45" stroke="#9B2226" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`,
    materiais: [
      '2 ou 3 garrafas de vidro limpas (vinho, suco de uva ou azeite)',
      '1 fio de pisca-pisca de LED antigo (luz quente/amarela fica ainda mais bonita)',
      'Barbante, fita de cetim ou tirinha de tecido para o gargalo',
    ],
    passos: [
      'Deixe as garrafas de molho em água morna com detergente por 20 minutos para soltar o rótulo facilmente. Seque bem por dentro e por fora.',
      'Teste o pisca-pisca antes de montar (prefira os de LED, que não esquentam).',
      'Vá empurrando o fio do pisca-pisca devagar pelo gargalo da garrafa, distribuindo as luzinhas até o fundo e deixando a tomada ou caixinha de pilha pelo lado de fora.',
      'Amarre um lacinho simples de barbante ou fita vermelha no gargalo para dar acabamento.',
      'Coloque perto de uma parede ou espelho e apague a luz do teto à noite para ver o efeito!',
    ],
    dicaExtra: 'Um único fio de pisca-pisca comprido pode entrar em 2 ou 3 garrafas seguidas, criando um conjunto luminoso.',
  },
  {
    id: 'guardanapo-arvore',
    titulo: 'Guardanapo Dobrado em Árvore de Natal',
    badge: 'R$ 0 — usa o que tem!',
    tempo: '5 min',
    ondeUsar: 'Sobre cada prato da mesa',
    efeitoVisual: 'Aquele detalhe caprichado que faz todo convidado sorrir assim que senta à mesa.',
    svg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-14 h-14">
      <rect width="80" height="80" rx="16" fill="#FDF8F5"/>
      <polygon points="40,15 24,35 56,35" fill="#2D6A4F"/>
      <polygon points="40,26 20,48 60,48" fill="#1B4332"/>
      <polygon points="40,38 17,61 63,61" fill="#2D6A4F"/>
      <rect x="36" y="61" width="8" height="7" rx="1" fill="#D4A373"/>
      <path d="M40 9L41.8 13L46 13.4L42.8 16.2L43.8 20.2L40 18L36.2 20.2L37.2 16.2L34 13.4L38.2 13L40 9Z" fill="#D4A373"/>
    </svg>`,
    materiais: [
      'Guardanapos quadrados de tecido (verde, vermelho ou branco) OU guardanapos de papel grandes',
      'Opcional: um pauzinho de canela para o tronco ou um raminho de alecrim',
    ],
    passos: [
      'Dobre o guardanapo quadrado ao meio formando um retângulo e depois ao meio novamente, formando um quadrado menor com as pontas soltas viradas para baixo.',
      'Vá dobrando cada camada das pontas soltas para cima, uma de cada vez, deixando cerca de 1,5 cm de distância entre elas (como uma escadinha).',
      'Vire o guardanapo cuidadosamente de costas (com as camadas dobradas encostadas na mesa).',
      'Dobre a lateral esquerda e a lateral direita para trás, formando um triângulo bem pontudo.',
      'Desvire com cuidado e encaixe cada ponta dobrada para dentro da dobra de cima: a árvore de Natal aparece na hora!',
    ],
    dicaExtra: 'Finalize colocando uma estrelinha recortada de papel dourado ou um cravo-da-índia no topo da árvore.',
  },
  {
    id: 'centro-mesa-frutas',
    titulo: 'Centro de Mesa com Frutas, Velas e Ramos',
    badge: 'R$ 0 — usa o que tem!',
    tempo: '10 min',
    ondeUsar: 'Centro da mesa ou aparador',
    efeitoVisual: 'Farto, cheiroso e com cara de Natal europeu — e depois vira sobremesa ou lanche!',
    svg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-14 h-14">
      <rect width="80" height="80" rx="16" fill="#FDF8F5"/>
      <ellipse cx="40" cy="60" rx="28" ry="8" fill="#F3E9E2" stroke="#D4A373" stroke-width="1.5"/>
      <path d="M18 56C24 46 32 50 40 50C48 50 56 46 62 56" stroke="#1B4332" stroke-width="3" stroke-linecap="round"/>
      <circle cx="28" cy="52" r="7" fill="#9B2226"/>
      <circle cx="52" cy="52" r="6.5" fill="#D4A373"/>
      <circle cx="40" cy="55" r="5" fill="#2D6A4F"/>
      <rect x="36" y="30" width="8" height="20" rx="2" fill="#FFFFFF" stroke="#D4A373" stroke-width="1.5"/>
      <path d="M40 21C40 21 43 25 43 27.5C43 29.2 41.7 30.5 40 30.5C38.3 30.5 37 29.2 37 27.5C37 25 40 21 40 21Z" fill="#D4A373"/>
    </svg>`,
    materiais: [
      '1 tábua de madeira, bandeja ou travessa comprida que você já tem',
      'Frutas bonitas da fruteira (maçãs vermelhas, laranjas, uvas ou limões)',
      'Ramos verdes (alecrim, louro, samambaia ou folhagens do quintal)',
      '2 ou 3 velas em copinhos de vidro ou pires',
    ],
    passos: [
      'Lave e seque bem as frutas (passar um paninho seco nas maçãs deixa a casca bem brilhante!).',
      'Posicione a tábua de madeira ou bandeja no centro da mesa. Se preferir, faça direto sobre um caminho de mesa ou toalha clara.',
      'Espalhe os ramos verdes formando uma "cama" natural ao longo da bandeja.',
      'Acomode as velas no centro dentro de copinhos baixos ou sobre pires para proteger a mesa.',
      'Distribua as frutas ao redor das velas, alternando cores (vermelho das maçãs, dourado das laranjas, verde das folhas).',
    ],
    dicaExtra: 'Espete alguns cravos-da-índia em uma laranja inteira: além de lindo, perfuma a sala toda com cheirinho de Natal!',
  },
  {
    id: 'lacos-cadeiras',
    titulo: 'Laços de Tecido ou TNT nas Cadeiras e Porta',
    badge: 'R$ 0 — usa o que tem!',
    tempo: '15 min',
    ondeUsar: 'Cadeiras da sala de jantar e porta de entrada',
    efeitoVisual: 'Veste a sala inteira de Natal de uma vez só, trazendo cor e unidade visual.',
    svg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-14 h-14">
      <rect width="80" height="80" rx="16" fill="#FDF8F5"/>
      <rect x="20" y="18" width="40" height="44" rx="6" stroke="#1B4332" stroke-width="2" fill="#FFFFFF"/>
      <rect x="20" y="34" width="40" height="8" fill="#9B2226"/>
      <path d="M40 38C33 30 24 31 25 38C26 44 34 43 40 38Z" fill="#AE2012"/>
      <path d="M40 38C47 30 56 31 55 38C54 44 46 43 40 38Z" fill="#AE2012"/>
      <path d="M38 40L32 56L37 53L40 41Z" fill="#9B2226"/>
      <path d="M42 40L48 56L43 53L40 41Z" fill="#9B2226"/>
      <circle cx="40" cy="38" r="3.5" fill="#D4A373"/>
    </svg>`,
    materiais: [
      'Fitas largas, tiras de TNT vermelho/verde, lenços ou retalhos de tecido',
      'Tesoura',
      'Opcional: um raminho verde ou bolinha de Natal para prender no nó do laço',
    ],
    passos: [
      'Corte faixas de cerca de 12 a 15 cm de largura por 1,5 m de comprimento (tiras de TNT ou tecido rasgado reto funcionam super bem).',
      'Envolva o encosto de cada cadeira na horizontal e dê um laço firme na parte de trás.',
      'Ajeite as alças do laço deixando-as fofinhas e corte as pontas em formato de "V" invertido (bandeirinha) para um acabamento caprichado.',
      'Se sobrar uma faixa maior, faça um laço grande e prenda na porta de entrada com fita adesiva dupla face ou no puxador.',
      'Dê o toque final encaixando um pequeno galhinho verde no nó central de cada laço.',
    ],
    dicaExtra: 'Não tem fita vermelha? Fita branca, dourada ou até barbante grosso com um raminho verde cria um estilo rústico super elegante.',
  },
  {
    id: 'pinhas-galhos',
    titulo: 'Pinhas e Galhos Secos Decorados',
    badge: 'R$ 0 — usa o que tem!',
    tempo: '15 min',
    ondeUsar: 'Estante, mesa de centro ou vaso de vidro',
    efeitoVisual: 'Decoração afetiva e natural que traz o clima acolhedor do Natal sem gastar um centavo.',
    svg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-14 h-14">
      <rect width="80" height="80" rx="16" fill="#FDF8F5"/>
      <path d="M40 65V28M40 48L24 34M40 42L56 28M40 33L30 20" stroke="#B07D4F" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="24" cy="34" r="4" fill="#9B2226"/>
      <circle cx="56" cy="28" r="4" fill="#D4A373"/>
      <circle cx="30" cy="20" r="3.5" fill="#1B4332"/>
      <ellipse cx="52" cy="56" rx="8" ry="10" fill="#B07D4F"/>
      <path d="M46 53L58 53M45 57L59 57M47 61L57 61" stroke="#FDF8F5" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M22 65H58" stroke="#1B4332" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
    materiais: [
      'Galhos secos bonitos (de praça, parque ou quintal) e/ou pinhas secas',
      '1 garrafa ou vaso de vidro (ou pote de conserva) para apoiar os galhos',
      'Enfeites leves antigos, estrelinhas de papel ou lacinhos de barbante',
      'Opcional: corretivo branco ou tinta guache branca para efeito "neve" nas pontinhas',
    ],
    passos: [
      'Escolha 3 a 5 galhos secos firmes com ramificações bonitas e passe um pano seco para tirar poeira.',
      'Coloque os galhos em um vaso ou garrafa de vidro (coloque pedrinhas ou arroz cru no fundo se precisar dar peso).',
      'Pendure nos galhos bolinhas leves que você já tem, estrelinhas recortadas de papelão/cartolina ou pequenos bilhetinhos de gratidão da família.',
      'Se encontrou pinhas, limpe-as bem e dê leves batidinhas de tinta branca nas pontas para lembrar neve, agrupando-as ao redor do vaso.',
      'Posicione o arranjo na mesa de centro, no rack da TV ou na entrada da casa.',
    ],
    dicaExtra: 'Essa "árvore de galhos" funciona super bem como Árvore dos Desejos: deixe papelzinhos e caneta ao lado para cada convidado pendurar um desejo para o ano novo!',
  },
];

export const DECOR_CHECKLIST_BASE = [
  { id: 'item-garrafas', texto: 'Garrafas de vidro limpas e sem rótulo (vinho, suco ou azeite)', dica: 'Para luminárias com pisca-pisca ou vasos' },
  { id: 'item-tacas', texto: 'Taças transparentes ou copos bonitos', dica: 'Servem tanto para o brinde quanto para castiçais' },
  { id: 'item-velas', texto: 'Velas comuns ou velinhas rechaud + fósforo/isqueiro', dica: 'O maior segredo de clima aconchegante' },
  { id: 'item-pisca', texto: 'Pisca-pisca antigo (já testado na tomada!)', dica: 'Conferir antes evita surpresas na noite do dia 24' },
  { id: 'item-toalha', texto: 'Toalha de mesa clara, branca ou vermelha', dica: 'Base neutra valoriza qualquer arranjo simples' },
  { id: 'item-guardanapos', texto: 'Guardanapos de tecido ou papel grande', dica: 'Para dobradura em árvore de Natal' },
  { id: 'item-fitas', texto: 'Fitas de cetim, barbante, TNT ou retalhos de tecido', dica: 'Para laços nas cadeiras, garrafas e porta' },
  { id: 'item-travessas', texto: 'Travessas, potes brancos e tábuas de madeira', dica: 'Separe antes para saber onde cada prato vai' },
  { id: 'item-frutas', texto: 'Frutas bonitas da fruteira (maçãs, laranjas, uvas)', dica: 'Decoração natural que não gera desperdício' },
  { id: 'item-ramos', texto: 'Ramos verdes (alecrim, louro ou folhagens do quintal)', dica: 'Dá vida, cor e perfume à mesa' },
  { id: 'item-potes', texto: 'Potes de vidro de conserva limpos', dica: 'Ótimos porta-velas seguros contra vento' },
  { id: 'item-enfeites', texto: 'Bolinhas e enfeites antigos guardados', dica: 'Mesmo poucos enfeites brilham dentro de taças' },
  { id: 'item-tesoura', texto: 'Tesoura, fita adesiva e caneta', dica: 'Kit rápido de montagem sem correria' },
  { id: 'item-bandeja', texto: 'Bandeja ou prato raso grande para centro de mesa', dica: 'Agrupa velas e frutas mantendo a mesa organizada' },
];
