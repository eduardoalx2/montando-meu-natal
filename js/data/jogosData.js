// Dados do módulo Diversão & Quiz — Montando o meu Natal

export const MIMICA_PALAVRAS = [
  // FÁCEIS (15)
  { id: 1, texto: 'Montar a árvore de Natal', nivel: 'facil' },
  { id: 2, texto: 'Papai Noel descendo a chaminé', nivel: 'facil' },
  { id: 3, texto: 'Colocar a estrela no topo da árvore', nivel: 'facil' },
  { id: 4, texto: 'Colocar uva passa no arroz', nivel: 'facil' },
  { id: 5, texto: 'Abrir um presente gigante', nivel: 'facil' },
  { id: 6, texto: 'Tocar sino de Natal', nivel: 'facil' },
  { id: 7, texto: 'Comer panetone', nivel: 'facil' },
  { id: 8, texto: 'Bater foto em família', nivel: 'facil' },
  { id: 9, texto: 'Fazer um brinde à meia-noite', nivel: 'facil' },
  { id: 10, texto: 'Boneco de neve derretendo', nivel: 'facil' },
  { id: 11, texto: 'Rena do nariz vermelho', nivel: 'facil' },
  { id: 12, texto: 'Pendurar bolinha na árvore', nivel: 'facil' },
  { id: 13, texto: 'Assar o peru de Natal', nivel: 'facil' },
  { id: 14, texto: 'Abraço de meia-noite', nivel: 'facil' },
  { id: 15, texto: 'Pisca-pisca piscando', nivel: 'facil' },

  // MÉDIAS (15)
  { id: 16, texto: 'Tio do pavê ("é pavê ou pacumê?")', nivel: 'medio' },
  { id: 17, texto: 'Desembrulhar presente de meia e fingir que amou', nivel: 'medio' },
  { id: 18, texto: 'Papai Noel entalado na chaminé', nivel: 'medio' },
  { id: 19, texto: 'Desenrolar o pisca-pisca todo embolado', nivel: 'medio' },
  { id: 20, texto: 'Separar a uva passa no cantinho do prato', nivel: 'medio' },
  { id: 21, texto: 'Fazer rabanada na frigideira', nivel: 'medio' },
  { id: 22, texto: 'Criança correndo para ver os presentes', nivel: 'medio' },
  { id: 23, texto: 'Cantar "Então é Natal" da Simone', nivel: 'medio' },
  { id: 24, texto: 'Comer tanto na ceia que precisa abrir o botão da calça', nivel: 'medio' },
  { id: 25, texto: 'Procurar a ponta do durex para embrulhar presente', nivel: 'medio' },
  { id: 26, texto: 'Tirar foto do cachorro usando gorro de Natal', nivel: 'medio' },
  { id: 27, texto: 'Cortar o panetone sem amassar tudo', nivel: 'medio' },
  { id: 28, texto: 'Esquecer o assado no forno e sair fumaça', nivel: 'medio' },
  { id: 29, texto: 'Amigo secreto que esqueceu o presente em casa', nivel: 'medio' },
  { id: 30, texto: 'Tentar montar uma árvore de Natal torta', nivel: 'medio' },

  // DIFÍCEIS (15)
  { id: 31, texto: 'Papai Noel sofrendo com o calor do Natal brasileiro', nivel: 'dificil' },
  { id: 32, texto: 'Briga de família: fruta cristalizada vs chocotone', nivel: 'dificil' },
  { id: 33, texto: 'Acordar dia 25 e comer sobra da ceia no café da manhã', nivel: 'dificil' },
  { id: 34, texto: 'Fingir surpresa quando já sabe qual é o presente', nivel: 'dificil' },
  { id: 35, texto: 'Explicar para a tia sobre os namoradinhos', nivel: 'dificil' },
  { id: 36, texto: 'O primo que dormiu no sofá antes da meia-noite', nivel: 'dificil' },
  { id: 37, texto: 'Tentar descobrir quem te tirou no Amigo Secreto', nivel: 'dificil' },
  { id: 38, texto: 'A avó insistindo para você repetir o prato', nivel: 'dificil' },
  { id: 39, texto: 'O parente que chega só quando a comida já está na mesa', nivel: 'dificil' },
  { id: 40, texto: 'Esconder o presente no guarda-roupa para as crianças não acharem', nivel: 'dificil' },
  { id: 41, texto: 'Escolher o lado mais bonito da árvore para a foto', nivel: 'dificil' },
  { id: 42, texto: 'Tentar cantar Jingle Bell Rock sem saber inglês', nivel: 'dificil' },
  { id: 43, texto: 'Fila do banheiro faltando 2 minutos para a meia-noite', nivel: 'dificil' },
  { id: 44, texto: 'Dar de presente uma coisa que ganhou no Natal passado', nivel: 'dificil' },
  { id: 45, texto: 'Fazer o discurso emocionado do brinde e esquecer o que ia falar', nivel: 'dificil' }
];

export const QUIZ_PERGUNTAS = [
  {
    id: 1,
    categoria: 'Música Brasileira',
    pergunta: 'O clássico "Então é Natal", cantado por Simone, é a versão brasileira de qual música internacional?',
    resposta: '"Happy Xmas (War Is Over)", de John Lennon e Yoko Ono',
    curiosidade: 'A versão em português foi escrita por Cláudio Rabello e lançada em 1995 no álbum "25 de Dezembro".'
  },
  {
    id: 2,
    categoria: 'Filmes Clássicos',
    pergunta: 'No filme "Esqueceram de Mim" (1990), qual é o nome do garoto que fica sozinho em casa no Natal?',
    resposta: 'Kevin McCallister',
    curiosidade: 'Macaulay Culkin tinha apenas 10 anos quando o filme estreou e virou um dos maiores sucessos natalinos da história.'
  },
  {
    id: 3,
    categoria: 'Tradição Brasileira',
    pergunta: 'Qual ingrediente pequeno e polêmico divide as famílias brasileiras todos os anos na hora da ceia?',
    resposta: 'A uva passa',
    curiosidade: 'A tradição veio da culinária portuguesa e árabe, onde frutas secas simbolizavam fartura e celebração.'
  },
  {
    id: 4,
    categoria: 'Lendas de Natal',
    pergunta: 'Qual é o nome da rena mais famosa do Papai Noel, conhecida pelo nariz vermelho brilhante?',
    resposta: 'Rudolph (ou Rodolfo)',
    curiosidade: 'Rudolph foi criado em 1939 por um redator chamado Robert L. May para um livrinho promocional de uma loja nos EUA.'
  },
  {
    id: 5,
    categoria: 'Gastronomia',
    pergunta: 'De qual país veio originalmente a receita do panetone?',
    resposta: 'Itália (cidade de Milão)',
    curiosidade: 'O Brasil é hoje um dos maiores consumidores de panetone do mundo — e inventou versões recheadas que fazem inveja aos italianos!'
  },
  {
    id: 6,
    categoria: 'Filmes Clássicos',
    pergunta: 'No filme "O Grinch", qual é o nome do cachorrinho fiel que acompanha o Grinch em seus planos?',
    resposta: 'Max',
    curiosidade: 'Na versão de 2000 com Jim Carrey, o papel de Max foi interpretado por seis cachorrinhos resgatados de abrigos.'
  },
  {
    id: 7,
    categoria: 'Música Internacional',
    pergunta: 'Qual cantora ficou mundialmente apelidada de "Rainha do Natal" por causa do hit "All I Want for Christmas Is You"?',
    resposta: 'Mariah Carey',
    curiosidade: 'Lançada em 1994, a música volta ao topo das paradas todos os anos em dezembro e já quebrou vários recordes no Guinness.'
  },
  {
    id: 8,
    categoria: 'História',
    pergunta: 'Em qual figura histórica real o personagem do Papai Noel foi inspirado?',
    resposta: 'São Nicolau (bispo de Mira, no século IV)',
    curiosidade: 'São Nicolau ficou famoso por sua generosidade, deixando moedas e presentes anonimamente para famílias necessitadas.'
  },
  {
    id: 9,
    categoria: 'Gastronomia',
    pergunta: 'Qual doce típico de Natal aproveita pão amanhecido embebido em leite, ovo, frito ou assado e passado no açúcar com canela?',
    resposta: 'Rabanada',
    curiosidade: 'Em Portugal ela também é chamada de "fatia dourada" ou "fatia parida", e é um dos doces mais econômicos e amados da ceia.'
  },
  {
    id: 10,
    categoria: 'Tradições do Mundo',
    pergunta: 'Segundo uma tradição antiga muito vista em filmes, duas pessoas devem dar um beijo quando se encontram embaixo de qual planta?',
    resposta: 'Visco (Mistletoe)',
    curiosidade: 'A tradição começou na Europa antiga, onde o visco era considerado símbolo de paz, amizade e boa sorte.'
  },
  {
    id: 11,
    categoria: 'Filmes Clássicos',
    pergunta: 'Na animação "O Expresso Polar", qual é o destino final do trem mágico que busca as crianças na véspera de Natal?',
    resposta: 'O Polo Norte',
    curiosidade: 'O ator Tom Hanks fez a voz e a captura de movimentos de seis personagens diferentes no filme, incluindo o Condutor e o Papai Noel.'
  },
  {
    id: 12,
    categoria: 'Tradição Brasileira',
    pergunta: 'Segundo a tradição popular no Brasil, em que data se deve desmontar a árvore de Natal?',
    resposta: 'Dia 6 de janeiro (Dia de Reis)',
    curiosidade: 'A data marca a chegada dos Três Reis Magos a Belém e encerra oficialmente o ciclo natalino.'
  },
  {
    id: 13,
    categoria: 'História',
    pergunta: 'Quais foram os três presentes levados pelos Reis Magos ao menino Jesus?',
    resposta: 'Ouro, incenso e mirra',
    curiosidade: 'Na tradição, cada presente tinha um simbolismo: ouro (realeza), incenso (divindade) e mirra (humanidade e cura).'
  },
  {
    id: 14,
    categoria: 'Curiosidade Musical',
    pergunta: 'Qual música natalina super famosa foi originalmente composta em 1857 para o Dia de Ação de Graças nos Estados Unidos?',
    resposta: '"Jingle Bells"',
    curiosidade: 'Curiosamente, a letra original de "Jingle Bells" nem sequer menciona a palavra Natal — fala apenas de um passeio de trenó na neve!'
  },
  {
    id: 15,
    categoria: 'Gastronomia',
    pergunta: 'Qual é a principal diferença entre o panetone tradicional e o chocotone?',
    resposta: 'O panetone leva frutas cristalizadas e uvas passas; o chocotone leva gotas de chocolate',
    curiosidade: 'O chocotone foi criado no Brasil na década de 1970 pela Bauducco e rapidamente virou o favorito de muita gente.'
  },
  {
    id: 16,
    categoria: 'Filmes Clássicos',
    pergunta: 'Na comédia "Um Herói de Brinquedo" (1996), Arnold Schwarzenegger atravessa a cidade inteira tentando comprar qual boneco para o filho?',
    resposta: 'Turbo-Man',
    curiosidade: 'O filme virou um clássico das tardes de dezembro na TV brasileira e retrata com humor a correria das compras de última hora.'
  },
  {
    id: 17,
    categoria: 'Tradição',
    pergunta: 'Como é chamada a tradicional missa celebrada à meia-noite de 24 para 25 de dezembro?',
    resposta: 'Missa do Galo',
    curiosidade: 'O nome vem de uma antiga lenda de que um galo teria cantado à meia-noite para anunciar o nascimento de Jesus.'
  },
  {
    id: 18,
    categoria: 'Geografia & Clima',
    pergunta: 'Por que no Brasil celebramos o Natal no calor, enquanto na Europa e nos EUA é tempo de neve?',
    resposta: 'Porque o Brasil está no Hemisfério Sul, onde dezembro marca o início do verão',
    curiosidade: 'Mesmo com 30 graus na sombra, os brasileiros mantiveram decorações de neve e receitas quentes adaptadas com salpicão bem gelado!'
  },
  {
    id: 19,
    categoria: 'Lendas de Natal',
    pergunta: 'Contando com o Rudolph, quantas renas puxam o trenó do Papai Noel segundo a tradição moderna?',
    resposta: '9 renas',
    curiosidade: 'As 8 originais do poema de 1823 são Dasher, Dancer, Prancer, Vixen, Comet, Cupid, Donner e Blitzen — mais Rudolph na frente guiando o caminho.'
  },
  {
    id: 20,
    categoria: 'Humor Brasileiro',
    pergunta: 'Qual sobremesa clássica de camadas de biscoito e creme virou patrimônio oficial da piada de tiozão no Natal do Brasil?',
    resposta: 'Pavê ("é pavê ou pacumê?")',
    curiosidade: 'A palavra vem do francês "pavé" (pedra de calçamento), por causa do formato em camadas que lembra paralelepípedos.'
  }
];

export const QUEM_SOU_EU_PERSONAGENS = [
  'Papai Noel',
  'Mamãe Noel',
  'O Grinch',
  'Rena Rudolph',
  'Kevin (Esqueceram de Mim)',
  'Olaf (Boneco de Neve)',
  'Duende Ajudante do Noel',
  'Estrela do Topo da Árvore',
  'Uva Passa no Arroz',
  'Panetone de Frutas',
  'Chocotone Trufado',
  'Tio do Pavê',
  'Peru de Natal',
  'Pisca-Pisca Embolado',
  'Árvore de Natal',
  'Rabanada Quentinha',
  'Biscoito de Gengibre',
  'Soldadinho Quebra-Nozes',
  'Um dos Três Reis Magos',
  'Meia de Presente',
  'Simone cantando "Então é Natal"',
  'Trenó do Papai Noel',
  'Sino de Natal',
  'Salpicão da Ceia'
];

export const CACA_TESOURO_PISTAS = [
  {
    numero: 1,
    local: 'Geladeira',
    icone: '❄️',
    dicaEsconderijo: 'Cole na porta da geladeira ou coloque dentro, perto das bebidas.',
    rima: 'No Polo Norte faz muito frio, mas aqui em casa também dá pra gelar! Abra a porta onde o pavê e o refrigerante gostam de ficar!'
  },
  {
    numero: 2,
    local: 'Sofá',
    icone: '🛋️',
    dicaEsconderijo: 'Esconda embaixo de uma almofada do sofá da sala.',
    rima: 'Depois da ceia todo mundo quer descansar e um cochilo tirar... Procure debaixo da almofada onde a família gosta de sentar!'
  },
  {
    numero: 3,
    local: 'Espelho',
    icone: '🪞',
    dicaEsconderijo: 'Prenda na borda do espelho do banheiro ou do quarto.',
    rima: 'Para achar a próxima pista, olhe bem para quem merece um presentão: vá até onde você vê seu próprio sorriso e arruma o visual de montão!'
  },
  {
    numero: 4,
    local: 'Porta de Entrada',
    icone: '🚪',
    dicaEsconderijo: 'Deixe atrás da porta principal ou perto do tapete de entrada.',
    rima: 'É por ela que chegam os abraços, a família e toda a animação. Corra até a entrada da casa e olhe perto do chão!'
  },
  {
    numero: 5,
    local: 'Mesa da Ceia',
    icone: '🍽️',
    dicaEsconderijo: 'Cole embaixo de uma cadeira ou escondida sob a toalha da mesa.',
    rima: 'Aqui é onde a mágica acontece, com comida boa e brinde no ar. Olhe embaixo da mesa ou da cadeira onde vamos cear!'
  },
  {
    numero: 6,
    local: 'Árvore de Natal (Tesouro Final!)',
    icone: '🎄',
    dicaEsconderijo: 'Coloque junto ao prêmio/lembrancinha escondido atrás ou nos galhos da árvore.',
    rima: 'Você chegou ao fim da jornada com muita alegria e emoção! O tesouro de Natal espera brilhando onde as luzinhas e a estrela estão!'
  }
];

export const ROUBA_MONTE_PASSOS = [
  {
    passo: 1,
    titulo: 'Cada um traz 1 lembrancinha simples',
    texto: 'Pode ser um chocolate, caneca, meia divertida ou qualquer mimo barato (combinem um valor simbólico, tipo R$ 10 a R$ 20). Tudo vai embalado sem nome para o centro da roda.'
  },
  {
    passo: 2,
    titulo: 'Sorteiem a ordem dos jogadores',
    texto: 'Façam papelzinhos numerados de 1 até o total de pessoas (ou usem a ordem de idade, do mais novo ao mais velho). Quem tira o nº 1 começa!'
  },
  {
    passo: 3,
    titulo: 'Abrir um novo OU roubar de alguém',
    texto: 'O nº 1 escolhe um presente do monte e abre para todos verem. A partir do nº 2, cada jogador na sua vez escolhe: abrir um presente fechado do monte OU "roubar" um presente já aberto de outra pessoa!'
  },
  {
    passo: 4,
    titulo: 'A regra de ouro dos roubos',
    texto: 'Quem teve o presente roubado escolhe na hora outro presente fechado (ou rouba de outra pessoa, menos o que acabou de perder). Para o jogo não ficar infinito, cada presente só pode ser roubado no máximo 2 ou 3 vezes — depois disso fica "congelado" com o dono!'
  },
  {
    passo: 5,
    titulo: 'A grande virada final',
    texto: 'Quando o último presente for aberto, o jogador nº 1 (que não pôde roubar ninguém no início) ganha o direito de fazer uma última troca com qualquer presente que não esteja congelado. Risada garantida!'
  }
];
