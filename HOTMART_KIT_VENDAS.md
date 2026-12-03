# Kit de Lançamento & Vendas na Hotmart — Montando o meu Natal

Guia operacional e kit de copy **100% pronto para copiar, colar e colocar no ar hoje mesmo**.

---

## 1. Deploy em 2 Minutos (Netlify Drop ou Firebase Hosting)

O projeto já está pronto para publicação estática (zero build, `netlify.toml` e `firebase.json` já configurados na raiz).

### Opção A — Netlify Drop (Mais rápido: 2 minutos, grátis)
1. Antes de subir, abra o arquivo `vendas.html` em qualquer editor de texto e substitua todas as ocorrências de `HOTMART_CHECKOUT_URL` pelo seu link real de checkout da Hotmart (você pega esse link no Passo 2 abaixo).
2. Acesse [https://app.netlify.com/drop](https://app.netlify.com/drop) (crie uma conta gratuita ou faça login).
3. **Arraste a pasta inteira do projeto** (`Meu Natal`) para a área tracejada da tela.
4. Em segundos o Netlify gera sua URL (ex: `https://montando-meu-natal.netlify.app`).
   - Dica: em **Site configuration > Change site name**, personalize o endereço para algo limpo como `montando-meu-natal.netlify.app`.
5. Seus 3 endereços publicados ficarão assim:
   - **Página de Vendas:** `https://SEU-SITE.netlify.app/vendas.html`
   - **App (link direto com desbloqueio automático para clientes):** `https://SEU-SITE.netlify.app/?acesso=natal2026`
   - **App (com tela de palavra-chave):** `https://SEU-SITE.netlify.app/`

### Opção B — Firebase Hosting (Alternativa gratuita)
1. No terminal, dentro da pasta do projeto, execute:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init hosting
   firebase deploy
   ```
2. Use a pasta atual (`.`) como diretório público e confirme que **não** deve sobrescrever o `index.html`.
3. O arquivo `firebase.json` já está configurado na raiz. Ao final, o terminal exibirá sua URL pública `https://SEU-PROJETO.web.app`.

### Como gerar o PDF do Order Bump (`kit-impressao.html`)
1. Abra o arquivo `kit-impressao.html` no Google Chrome (pode abrir direto do computador ou pela URL publicada `https://SEU-SITE.netlify.app/kit-impressao.html`).
2. Clique no botão **"Imprimir / Salvar como PDF (A4)"** no topo da página (ou pressione `Ctrl + P` / `Cmd + P`).
3. Nas configurações da janela de impressão:
   - **Destino:** Salvar como PDF
   - **Tamanho do papel:** A4
   - **Margens:** Padrão / Nenhuma (o arquivo já define `@page { size: A4; margin: 10mm; }`)
   - **Mais definições:** marque **"Gráficos de segundo plano"** (essencial para manter as cores natalinas e detalhes dourados).
4. Salve o arquivo como `Pack-Tags-Cartoes-Natal-A4.pdf` — é esse PDF de 4 páginas que você vai anexar no Order Bump da Hotmart.

---

## 2. Cadastro na Hotmart (Copiar e Colar)

### Dados Básicos do Produto
- **Formato:** Produto Digital / Aplicativo Web (Área de Membros Hotmart Club ou Link Externo)
- **Nome do Produto:**
  ```text
  Montando o meu Natal — App Guia de Ceia Econômica, Decoração & Jogos
  ```
- **Categoria:** Casa e Jardinagem / Culinária e Gastronomia / Organização Pessoal
- **Idioma:** Português (Brasil)

### Descrição Comercial (Copiar e Colar na Hotmart)
```text
Chega de gastar uma fortuna ou passar a véspera de Natal correndo e estressada na cozinha!

O "Montando o meu Natal" é um Web App prático (funciona direto no celular, iPhone ou Android, sem ocupar memória) criado para você organizar uma ceia deliciosa e econômica, decorar a casa usando o que já tem e animar a família inteira — tudo em um só lugar.

O que você recebe acesso imediato:
- Roteiro Interativo do Dia 24: cronograma em 5 fases (do dia 23 até a meia-noite) com checklists salvos automaticamente.
- Ceia Econômica + Calculadora de Convidados: 8 receitas baratas e vistosas (5 pratos + 3 sobremesas) que recalculam as quantidades para o número exato de adultos e crianças, gerando sua Lista de Compras pronta para copiar no WhatsApp.
- Decoração "Do Zero" (Custo R$ 0): 6 ideias elegantes usando taças, garrafas, guardanapos e frutas que você já tem em casa + checklist doméstico.
- Amigo Secreto Express: sorteio automático sem ninguém se tirar, com opção de revelar passando o celular ou enviar direto no WhatsApp de cada participante.
- Diversão & Jogos em Família: Mímica Natalina com cronômetro sonoro de 60s, Quiz da Família com 20 perguntas e placar de equipes, Quem Sou Eu na Testa, Caça ao Tesouro e Rouba-Monte.
- Ambiente & Música: 4 playlists curadas (Spotify e YouTube), Guia de Iluminação Caseira e 3 textos prontos de Brinde e Gratidão para ler direto do celular antes da ceia.

Acesso imediato, pagamento único (sem mensalidade) e garantia incondicional de 7 dias pela Hotmart.
```

### Precificação & Garantia Recomendadas
- **Preço Promocional de Lançamento:** **R$ 19,90** *(ancoragem "De R$ 49,90 por R$ 19,90 — menos que um panetone!" — ticket de compra por impulso de altíssima conversão)*
- **Alternativa de Preço:** **R$ 24,90** *(se quiser aumentar margem para tráfego pago)*
- **Parcelamento:** Até 2x ou 3x no cartão + Pix + Boleto
- **Garantia Incondicional:** **7 dias** (padrão Hotmart, risco zero para o cliente)

### Configuração de Entrega na Hotmart
1. Em **Ferramentas > Área de Membros (Hotmart Club)** (recomendado, pois reduz pedidos de reembolso e facilita entregar o Order Bump):
   - Crie 1 módulo: **Módulo 1 — Seu Acesso ao App "Montando o meu Natal"**.
   - Crie 1 aula: **Clique aqui para abrir seu App (e instalar no celular)** e cole o texto da Seção 3 abaixo.
2. Em **Página de Vendas / Checkout**:
   - Copie o **Link da Página de Pagamento (Checkout)** da Hotmart.
   - Cole esse link no lugar de `HOTMART_CHECKOUT_URL` em `vendas.html` e suba novamente no Netlify/Firebase.
   - Cadastre `https://SEU-SITE.netlify.app/vendas.html` como Página de Vendas Externa (se for usar afiliados ou link da bio).

---

## 3. Texto Pronto para a Área de Membros (Entrega ao Cliente)

Copie e cole este texto dentro da aula de boas-vindas da Área de Membros da Hotmart (substituindo apenas `SEU-SITE.netlify.app` pelo seu domínio real):

```markdown
### Seja muito bem-vinda(o) ao Montando o meu Natal!

Que alegria ter você aqui! Seu acesso ao aplicativo já está 100% liberado e você pode começar a planejar seu Natal agora mesmo — com calma, economia e muito carinho.

---

#### 1. Clique no link abaixo para abrir o App com desbloqueio automático:
👉 **https://SEU-SITE.netlify.app/?acesso=natal2026**

*(Se por algum motivo o aplicativo pedir a Palavra-Chave de Acesso, digite: **NATALFELIZ26**)*

---

#### 2. Como colocar o ícone do App na tela inicial do seu celular (3 passos)
O "Montando o meu Natal" funciona como um aplicativo de verdade, sem precisar baixar nada na loja e sem ocupar espaço!

**No iPhone (abra o link no Safari):**
1. Toque no ícone de **Compartilhar** (quadradinho com seta para cima, na barra inferior).
2. Role para baixo e toque em **"Adicionar à Tela de Início"**.
3. Toque em **"Adicionar"** no canto superior direito. Pronto!

**No Android (abra o link no Google Chrome):**
1. Toque nos **3 pontinhos** no canto superior direito do navegador.
2. Toque em **"Adicionar à tela inicial"** ou **"Instalar aplicativo"**.
3. Confirme tocando em **"Adicionar"**. Pronto!

---

#### Dica rápida para começar hoje:
1. Abra a aba **Roteiro** para ver a contagem regressiva e o passo a passo do dia 23 até a meia-noite.
2. Vá na aba **Ceia**, escolha o número de adultos e crianças e copie sua lista de compras econômica direto para o WhatsApp!

Qualquer dúvida, basta responder por aqui. Desejamos um Natal leve, bonito e inesquecível para você e toda a sua família!
```

---

## 4. Configuração e Copy do Order Bump (+ R$ 9,90)

O Order Bump aumenta o ticket médio em 30% a 50% sem custo extra de anúncio.

### Como configurar na Hotmart
1. Cadastre um segundo produto simples na Hotmart (tipo **eBook / Arquivos para Download**):
   - **Nome:** `Pack de Tags e Cartões de Natal para Imprimir em Casa`
   - **Preço:** **R$ 9,90**
   - **Arquivo de entrega:** faça upload do arquivo `Pack-Tags-Cartoes-Natal-A4.pdf` (gerado a partir de `kit-impressao.html`).
2. No produto principal (`Montando o meu Natal`), vá em **Ferramentas > Checkout Builder > Order Bump**.
3. Selecione o produto `Pack de Tags e Cartões de Natal para Imprimir em Casa` e cole os textos abaixo:

### Copy do Order Bump (Copiar e Colar no Checkout)
- **Chamada de Destaque (Tag superior):**
  ```text
  OFERTA EXCLUSIVA NO CHECKOUT — 50% OFF
  ```
- **Título da Caixa de Seleção (Checkbox):**
  ```text
  SIM! Quero adicionar o Pack de Tags e Cartões de Natal para Imprimir em Casa por apenas + R$ 9,90
  ```
- **Descrição Curta do Order Bump:**
  ```text
  Deixe sua mesa e seus presentes com cara de revista em 5 minutos! Receba um PDF pronto em tamanho A4 (4 páginas) para imprimir em casa ou na papelaria: 8 Tags "De / Para" para presentes, 6 Plaquinhas Dobráveis com os pratos da ceia (+ 2 em branco), 6 Marcadores de Lugar para a mesa e 2 Cartões de Natal Dobráveis. Pagamento único de R$ 9,90.
  ```

---

## 5. Kit de Tráfego & Divulgação para Vender Hoje

### A. 5 Roteiros Curtos de Reels / TikTok (15s a 30s)

#### Roteiro 1 — A Dor da Ceia Cara (Foco em Economia)
- **Gancho (0–3s):** *(Olhando para a câmera com cara de espanto ou filmando a tela do app)* "Você já foi no mercado ver o preço das coisas pro Natal? Eu quase caí pra trás!"
- **Desenvolvimento (3–20s):** *(Gravação de tela mostrando a aba Ceia -> Calculadora de Convidados -> Lista de Compras)* "Por isso eu montei um app só pra organizar a ceia sem estourar o orçamento. Ele tem 8 receitas lindas e baratas — tipo salpicão econômico, arroz de forno e pavê clássico. Você coloca quantos adultos e crianças vão na ceia, ele recalcula tudo sozinho e ainda gera a lista pronta pra mandar no WhatsApp!"
- **CTA (20–28s):** "E custa menos que um panetone: só R$ 19,90! Comenta **NATAL** ou clica no link da bio pra garantir o seu hoje."

#### Roteiro 2 — O Caos do Amigo Secreto no Papelzinho
- **Gancho (0–3s):** "Chega de rasgar papelzinho e alguém acabar tirando a si mesmo no Amigo Secreto!"
- **Desenvolvimento (3–18s):** *(Mostrando a aba Amigo Secreto sorteando e o botão de WhatsApp)* "Olha isso aqui no celular: você coloca os nomes da família, o valor do presente e clica em sortear. O app nunca deixa ninguém se tirar e você pode ou passar o celular na roda com tela secreta, ou enviar o resultado direto no WhatsApp de cada um!"
- **CTA (18–25s):** "Além disso ainda tem ceia econômica, decoração custo zero e jogos pra meia-noite. Tudo por R$ 19,90 no link da bio!"

#### Roteiro 3 — Decoração Custo Zero (Transformação Visual)
- **Gancho (0–3s):** "Sabia que dá pra montar uma mesa de Natal linda gastando exatamente ZERO reais?"
- **Desenvolvimento (3–20s):** *(Mostrando a aba Decoração e a aba Ambiente/Iluminação)* "No app Montando o meu Natal tem 6 ideias passo a passo usando só o que já tem em casa: taça virada com vela, pisca-pisca dentro de garrafa de vidro, guardanapo dobrado em formato de árvore... E o truque de ouro: apagar a luz branca do teto e deixar só luz quente!"
- **CTA (20–28s):** "Quer esse guia completo no seu celular por R$ 19,90? O link tá na bio — acesso imediato!"

#### Roteiro 4 — Ninguém no Celular Depois da Ceia (Jogos)
- **Gancho (0–3s):** "Sabe aquele momento depois da ceia que todo mundo senta no sofá e fica olhando pro celular?"
- **Desenvolvimento (3–20s):** *(Mostrando a aba Jogos: Mímica com cronômetro de 60s e Quiz da Família)* "Acabou isso neste Natal! Esse app vem com Mímica Natalina pronta com cronômetro de 60 segundos e apito, Quiz da Família com 20 perguntas e placar de equipes, e até Caça ao Tesouro com pistas rimadas pra casa toda rir junto!"
- **CTA (20–28s):** "Organiza a ceia, a decoração e ainda salva a diversão da noite por R$ 19,90. Link na bio!"

#### Roteiro 5 — Tour Rápido "Por Dentro do App" (Foco em Praticidade)
- **Gancho (0–3s):** "O aplicativo que vai salvar o seu dia 24 de dezembro sem correria!"
- **Desenvolvimento (3–22s):** *(Passando rapidamente pelas 6 abas na barra inferior)* "Olha tudo o que tem num lugar só: 1) Roteiro do dia 23 até a meia-noite com checklist; 2) Ceia econômica com calculadora de convidados; 3) Decoração custo zero; 4) Amigo secreto no WhatsApp; 5) Mímica e Quiz da família; 6) Playlists prontas e até texto de brinde pra ler na mesa!"
- **CTA (22–30s):** "Pagamento único de R$ 19,90, funciona em qualquer celular. Clica no link da bio e garante agora!"

---

### B. 3 Copies Prontas para Anúncios (Meta Ads — Instagram & Facebook)

#### Anúncio 1 — Dor Direta + Economia (Foco em Conversão)
- **Texto Principal:**
  ```text
  Quer fazer um Natal lindo, gostoso e inesquecível sem gastar uma fortuna e sem virar refém da cozinha no dia 24?

  Conheça o app "Montando o meu Natal" — seu guia completo no celular para organizar tudo com calma e economizar de verdade:

  - Ceia Econômica com 8 receitas baratas e vistosas + Calculadora automática de convidados e Lista de Compras para WhatsApp
  - 6 ideias de Decoração "Do Zero" (R$ 0) usando o que você já tem em casa
  - Roteiro passo a passo do Dia 23 até a Meia-Noite
  - Amigo Secreto Express direto no WhatsApp
  - Mímica com cronômetro + Quiz da Família (20 perguntas)
  - Playlists prontas + textos emocionantes de Brinde

  De R$ 49,90 por apenas R$ 19,90 (pagamento único, sem mensalidade e garantia de 7 dias).

  Toque em "Saiba Mais" e receba acesso imediato no seu celular!
  ```
- **Título (Headline):** `Organize seu Natal por menos que um panetone (R$ 19,90)`
- **Botão CTA:** `Saiba mais` (ou `Comprar agora`)

#### Anúncio 2 — Curiosidade + Funcionalidade (Calculadora & Amigo Secreto)
- **Texto Principal:**
  ```text
  Quantos quilos de frango? Quanto de arroz? Quem tirou quem no Amigo Secreto? O que fazer depois da ceia?

  Pare de abrir 15 abas no celular e anotar tudo em papelzinho solto.

  O Web App "Montando o meu Natal" reúne num só lugar:
  1. Calculadora de Ceia que ajusta os ingredientes para o número exato de adultos e crianças
  2. Lista de compras organizada por corredor do mercado
  3. Sorteador de Amigo Secreto sem ninguém se tirar (envia no WhatsApp!)
  4. Jogos prontos (Mímica + Quiz) e roteiro do brinde

  Funciona direto no navegador do iPhone ou Android, sem ocupar memória.
  Acesso imediato hoje por apenas R$ 19,90.
  ```
- **Título (Headline):** `Ceia econômica, Amigo Secreto e Jogos em 1 só App`
- **Botão CTA:** `Obter oferta`

#### Anúncio 3 — Emocional + Urgência Leve (Reta Final de Dezembro)
- **Texto Principal:**
  ```text
  O Natal mais bonito não é o mais caro — é o mais leve, acolhedor e bem planejado.

  Com o "Montando o meu Natal", você adianta o que importa no dia 23, prepara uma ceia farta gastando pouco, transforma a sala usando luz quente e o que já tem em casa, e ainda puxa brincadeiras que tiram todo mundo do celular.

  Acesso vitalício no seu celular por apenas R$ 19,90 (menos que uma sobremesa pronta no mercado).
  Garantia incondicional de 7 dias pela Hotmart.

  Clique abaixo e comece a montar o seu Natal agora mesmo!
  ```
- **Título (Headline):** `Seu Natal organizado em minutos — Acesso Imediato`
- **Botão CTA:** `Saiba mais`

---

### C. Sequência de 5 Stories para Instagram (Vender no Orgânico Hoje)

- **Story 1 — Aquecimento (Enquete):**
  - *Visual:* Fundo natalino aconchegante ou foto sua com café.
  - *Texto:* "Sendo sincera: como tá a organização do seu Natal hoje?"
  - *Enquete:* `Tudo planejado 🎄` / `Socorro, nem comecei 😅`

- **Story 2 — Identificação da Dor:**
  - *Visual:* Foto ou vídeo curto falando.
  - *Texto:* "Todo ano é a mesma história: a gente gasta demais no mercado, esquece metade das coisas, fica o dia 24 inteiro cansada na cozinha e na hora da ceia tá sem energia..."
  - *Texto menor embaixo:* "Esse ano decidi fazer diferente — e criei/encontrei uma solução que resolve tudo no celular."

- **Story 3 — Demonstração Real (Gravação de tela do App):**
  - *Visual:* Vídeo de 12s passando pela Calculadora de Convidados da Ceia e pelo Sorteio de Amigo Secreto.
  - *Texto na tela:* "Olha o **Montando o meu Natal**: você escolhe quantas pessoas vão na ceia, ele calcula os ingredientes baratos e já monta a lista do mercado. Ainda tem Decoração R$ 0, Amigo Secreto no WhatsApp, Mímica, Quiz e Roteiro do Dia 24!"

- **Story 4 — Quebra de Objeção + Oferta:**
  - *Visual:* Print bonito da tela inicial do App (Hero + Contagem Regressiva).
  - *Texto:*
    - "Funciona em iPhone e Android (não ocupa memória)"
    - "Pagamento único (sem mensalidade)"
    - "De R$ 49,90 por **R$ 19,90** — literalmente menos que um panetone!"
    - "E tem garantia de 7 dias pela Hotmart."

- **Story 5 — Chamada Direta + Sticker de Link:**
  - *Visual:* Foto sorrindo ou tela da página `vendas.html`.
  - *Texto:* "Garanta o seu agora e já comece a marcar o seu roteiro de Natal hoje mesmo!"
  - *Sticker de Link:* `Quero o App por R$ 19,90 🎄` -> link para `https://SEU-SITE.netlify.app/vendas.html` (ou direto para o checkout da Hotmart).
