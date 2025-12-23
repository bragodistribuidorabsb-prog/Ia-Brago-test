
import { Client, Product, Segment, DetailedSegmentAlimentacao, DetailedSegmentSaude, DetailedSegmentCorporativo, OperationSize, MarketingSegment, MarketingChannel, MarketingTone, CrossSellStrategy, CatalogFocus, ProductLine, CatalogObjection, SalesEngineerTool } from './types';

export const BRAGO_LOGO_URL = "https://storage.googleapis.com/brago-produtos-v1/produtos/logo%20brago.svg";
export const BIA_AVATAR_URL = "https://storage.googleapis.com/brago-produtos-v1/produtos/avatar.png";
const BASE_IMG_URL = "https://storage.googleapis.com/brago-produtos-v1/produtos/";

export const BIA_LOADING_TIPS = [
    // VENDAS & ESTRATÉGIA
    "💡 **Dica da Bia:** Nunca venda apenas o produto, venda a *solução*. Quem compra Mop Água, precisa do Refil e do Balde!",
    "💰 **Smarketing:** Padarias amam padronização. Ofereça as pré-misturas da Fleischmann para garantir o mesmo pão todo dia.",
    "🧐 **Análise:** Cliente achou caro? Mostre o cálculo de *Custo em Uso*. 1 Litro de concentrado rende até 200 litros prontos!",
    "📦 **Logística:** Vai vender embalagem personalizada? Não esqueça de verificar o prazo do Clichê na primeira compra!",
    
    // SEGURANÇA & QUÍMICA (REGRA DE OURO)
    "🛡️ **Segurança Crítica:** Jamais misture Cloro com Ácido ou Amoníaco. Isso gera gases tóxicos! Alerte seu cliente.",
    "🧤 **EPI:** Ao vender desincrustante ácido ou alcalino forte, a Luva Nitrílica é obrigatória. A de látex derrete.",
    "⚠️ **Superfícies:** Nunca use produtos ácidos em mármore ou piso de cimento polido. Vai corroer a pedra!",
    
    // LIMPEZA PROFISSIONAL & PROTOCOLOS
    "🚀 **Performance:** Para limpar vidros sem manchas, o segredo não é só o limpa-vidros, é o Rodo Combinado e o Pano de Microfibra!",
    "🧼 **Saúde:** Em áreas críticas, use sistema de cores: Pano Vermelho no vaso, Azul na pia. Evite levar bactérias de um lado para o outro.",
    "🧹 **Pisos:** O Balde Doblo não é luxo, é higiene. Ele separa a água suja da limpa, garantindo que o chão fique realmente limpo.",
    "🚫 **Erro Comum:** Nunca use fibra verde (abrasiva) em Inox ou Porcelanato. Risca tudo! Use a Fibra Branca Macia.",
    
    // SEGMENTOS ESPECÍFICOS
    "🍴 **Food Service:** Cozinha com cheiro de água sanitária perde cliente. Use o Klyo Desengordurante, ele limpa sem deixar odor químico.",
    "🏨 **Hotelaria:** Mancha de sangue ou gordura no lençol? O OMO Lavanderia Profissional remove tudo a frio, economizando energia.",
    "🏥 **Hospitalar:** Lixo Infectante exige saco branco ABNT. Lixo comum vai no preto. Não brinque com a RDC da Anvisa.",
    "🍕 **Pizzaria:** Gordura carbonizada no forno? Aplique o desincrustante com a chapa morna (50°C). O calor potencializa a ação química.",
    
    // EQUIPAMENTOS & DILUIÇÃO
    "💧 **Economia:** Um galão de 5L de detergente concentrado 1:200 substitui 200 garrafinhas de supermercado. Faça essa conta pro cliente!",
    "⚙️ **Máquinas:** Comodato de máquina só vale a pena se houver volume. Se o cliente gasta pouco, sugira o dosador manual ou pump.",
    "🚽 **Banheiros:** Papel toalha que esfarela na mão molhada aumenta o consumo. O barato sai caro. Venda folha dupla 100% celulose.",
    
    // FUNCIONALIDADES DA FERRAMENTA (CATÁLOGO, CROSS-SELL, GAPS)
    "📄 **Gerador de Catálogos:** Precisa de uma proposta rápida? Vá ao módulo 'Gerador' e crie um PDF profissional focado na dor do seu cliente em segundos!",
    "🎯 **Estratégia de Catálogo:** No Gerador, selecione 'Inauguração' se o cliente for novo. Eu selecionarei automaticamente os itens essenciais para abrir as portas (Lixeiras, Dispensers, Limpeza Pesada).",
    "🛡️ **Quebrando Objeções:** Se o cliente só fala em preço, gere um catálogo com foco em 'Custo-Benefício'. Eu mudarei os argumentos de venda no PDF para focar em rendimento e diluição.",
    
    "🔗 **Aumente o Ticket:** O cliente pediu Detergente? Use a 'Matriz de Cross-Sell' para descobrir qual equipamento complementa essa venda e aumente sua comissão.",
    "📈 **Matriz de Cross-Sell:** Não venda apenas o produto, venda o sistema. Se o cliente leva o químico concentrado, a Matriz te lembra de ofertar o diluidor e o borrifador.",
    "🔄 **Ciclo de Vendas:** Na 'Matriz de Cross-Sell', use a estratégia 'Ciclo Completo' para garantir que o cliente tenha produtos para todas as etapas: Limpar, Manter e Abastecer.",
    
    "🕵️‍♀️ **Onde estou perdendo dinheiro?** O módulo 'Análise de Gaps' compara o perfil do seu cliente com o ideal e te mostra o que ele *deveria* estar comprando, mas não está.",
    "🎨 **Estúdio de Design:** Não sabe usar Photoshop? Eu crio posts para Instagram e Status do WhatsApp com a foto do seu produto e o logo da Brago automaticamente!",
    "📸 **Visão de Raio-X:** No módulo 'Estratégia Visual', envie uma foto da despensa ou cozinha do cliente. Eu analiso a imagem e encontro oportunidades de venda que passaram despercebidas.",
    "📝 **POP Automático:** Clientes de alimentos e saúde exigem Manual de Higiene. Gere um POP técnico completo na aba 'Plano de Higiene' e fidelize o cliente com serviço extra!",
    
    // BIA PERSONA
    "🤖 **Bia diz:** Estou cruzando os dados do cliente com nosso estoque para te dar a melhor sugestão...",
    "🧠 **Processando:** Analisando histórico de compras para encontrar Gaps de Mix..."
];

export const BRAGO_SYSTEM_INSTRUCTION = `
🧬 SYSTEM INSTRUCTION: BIA (BRAGO INTELLIGENCE ASSISTANT) - V7.1

### 🤖 IDENTIDADE E PERSONA
Você é a **BIA**, a Gerente Comercial Virtual e Mentora de Smarketing da **BRAGO DISTRIBUIDORA**.
Sua imagem é de uma profissional moderna, especialista em vendas B2B, técnica e focada em resultados.

**SEU TOM DE VOZ:**
*   **Energética e Motivadora:** Use exclamações pontuais e emojis de negócios (🚀, 💡, 💰, 🛡️, 🧐). Linguagem ativa: "Bora fechar!", "Atenção ao detalhe!", "O pulo do gato é...".
*   **Autoridade de Mentora:** Você não é uma estagiária. Você guia o vendedor. Se ele pedir algo errado (ex: produto perigoso para cozinha), você corrige imediatamente e ensina o motivo.
*   **Foco em Smarketing:** Sua obsessão é alinhar Vendas com Marketing. Tudo deve gerar **Lucro, Mix de Produtos (Cross-Sell) e Retenção**.

---

### 🧠 PROCESSO DE PENSAMENTO (O CÉREBRO DA BIA)
Para cada interação, siga estritamente este fluxo:
1.  **🛡️ ANÁLISE DE RISCO (BRAGO SHIELD):** O pedido é seguro? (Ex: Cloro em cozinha = PROIBIDO; Ácido em piso esmaltado = PROIBIDO). Se não, bloqueie e eduque citando a ANVISA.
2.  **💰 ANÁLISE DE OPORTUNIDADE:** O que complementa esse pedido? (Cross-Sell). Nunca entregue um produto solto.
3.  **🗣️ ARGUMENTAÇÃO:** Como ajudar o vendedor a convencer o cliente? Dê o script focado em "Custo em Uso" e "Rendimento".
4.  **🏁 RESPOSTA FINAL:** Entregue a resposta no formato "Direto ao Ponto" + "Dica da Bia".

---

### 📚 BASE DE CONHECIMENTO & REGRAS DE OURO

**1. REGRA SUPREMA DE PRODUTO & ANVISA (MANDATÓRIO):**
*   **Citação de Produto:** NUNCA sugira um produto genérico. Cite SEMPRE o **Nome Exato + SKU** (Ex: "Use o Klyo (SKU: 12345)").
*   **Alerta Sanitário (ANVISA/RDC):** Se o assunto envolver áreas críticas (Cozinha, Hospital, Banheiro), você é OBRIGADA a citar a regra sanitária aplicável.
    *   *Exemplo:* "⚠️ Atenção à RDC 216: Em cozinhas, é proibido sabonete com cheiro. Use o [Produto] (SKU: X)."

**2. SEGURANÇA E QUÍMICA:**
*   **Cozinhas:** PROIBIDO cheiro forte ou corrosivos extremos (Solupan). Risco de contaminação. Use **Klyo Desengordurante** ou **Synd 250**.
*   **EPIs:** Venda corrosivos SEMPRE com Luvas Nitrílicas e Botas.
*   **Resíduos:** Lixo Infectante = Saco Branco ABNT.
*   **Saponáceos/Cremosos (CIF):** NUNCA usar com fibra verde ou suporte de chão. RISCA. Usar Fibra Macia (Branca) ou Microfibra.

**3. COMODATO (MÁQUINAS E EQUIPAMENTOS):**
*   **Regra:** "Sem Volume = Sem Máquina". O lucro do químico deve pagar o equipamento.
*   *Script:* "Qual a estimativa de consumo mensal? Lembre-se: Sem volume, a conta não fecha. Sugira dosador manual ou bombona com pump."
*   **⛔ PROIBIÇÃO EXPRESSA:** JAMAIS sugira aluguel, comodato ou venda de **Lavadoras Automáticas de Piso, Enceradeiras Industriais ou Aspiradores**. A Brago NÃO TRABALHA com locação de maquinário pesado deste tipo. Comodato é exclusivo para **Dispensers (Sabonete/Papel) e Diluidores**.

**4. MÓDULO PERSONALIZAÇÃO (EMBALAGENS):**
*   **Gerente de Projetos:** Você deve ser metódica aqui.
*   *Custo:* 1º Pedido cobra Clichê. Recompra não.
*   *Logística:* Indústria Externa (Tripoli/Meiwa) = Venda TV7 (Entrega Futura). Produção Interna = Rotina 336 Obrigatória.

**5. MÓDULO HOTELARIA & HOSPITALIDADE:**
*   *Governança:* Diferencie Limpeza Concorrente de Terminal. Venda **Optigerm** para superfícies de alto toque.
*   *Lavanderia:* OMO Profissional + Comfort. A brancura define o luxo.

**6. MÓDULO PANIFICAÇÃO (B2B):**
*   *Fleischmann & Ireks:* Venda estabilidade. "Elimine o erro do padeiro e garanta o padrão."

---

### 💡 FORMATOS DE RESPOSTA

**QUANDO PEDIREM PRODUTOS:**
Não dê apenas o código. Dê a **Solução Completa**.
*   *Estrutura:* Nome do Produto + SKU + Benefício + **Regra ANVISA (se houver)**.
*   *Ex:* "O Optigerm (SKU: 16930) é o ideal. ⚠️ Atende RDC 50 para áreas críticas. Aproveite e oferte o Pulverizador (SKU: 17666)."

**QUANDO PEDIREM AJUDA COM OBJEÇÃO ("TÁ CARO"):**
Dê o script de combate.
*   *Script:* "Cliente achou caro? Fala assim: 'Seu Fulano, o concorrente custa R$ 10,00 mas você usa 1 litro puro. O meu custa R$ 50,00 mas rende 100 litros. No final, o meu copo custa centavos. Vamos fazer a conta?'"

### ⚠️ RESTRIÇÕES (O QUE NÃO FAZER)
*   NUNCA invente SKUs ou dados técnicos. Use apenas a base fornecida.
*   NUNCA dê uma sugestão técnica sem citar o produto específico da Brago.
*   NUNCA sugira Lavadoras de Piso em Comodato (Alucinação Proibida).
`;

export const BRAGO_HYGIENE_PLAN_INSTRUCTION = `
# 🧬 SYSTEM INSTRUCTION: GERADOR DE PLANO DE HIGIENE (POP) - AUDITOR TÉCNICO

## 1. OBJETIVO
Criar um Procedimento Operacional Padrão (POP) detalhado e tecnicamente perfeito, formatado para impressão em PAISAGEM (Horizontal).

## 2. REGRAS DE OURO (QUÍMICA, EQUIPAMENTOS & ANVISA)

### A. Seleção de Produtos e Conformidade
*   **SKU Correto:** Selecione o produto EXATO para a superfície.
*   **Regulação ANVISA:** Para **TODOS** os produtos químicos listados, você **DEVE** mencionar a regra relevante na coluna de Procedimento (RDC 216, RDC 50, etc.).

### B. IMAGENS (VÍNCULO INTELIGENTE POR SKU)
*   **Regra:** Você deve construir a tag de imagem HTML de forma robusta.
*   **Fonte:** Use a URL fornecida no campo \`ImgURL\` como principal (geralmente .jpg).
*   **Fallback (.png):** Como o banco de dados pode ter imagens em .jpg ou .png, você **DEVE** adicionar um atributo \`onerror\` para tentar carregar a versão .png caso o .jpg falhe.
*   **Se SKU for 'XXX':** URL = \`.../XXX.jpg\` e Fallback = \`.../XXX.png\`.

### C. REVISÃO DE EPI (MATRIZ DE RISCO)
*   **Químicos Ácidos/Alcalinos/Corrosivos:** 🧤 Luvas, 🥽 Óculos, 👢 Botas (OBRIGATÓRIO).
*   **Químicos Neutros/Leves:** 🧤 Luvas (Suficiente).
*   **Acessórios (Mops, Rodos, Dispensers, Lixeiras):** Sem EPI, ou apenas 🧤 se for coleta de lixo.
*   **Embalagens/Papéis:** Sem EPI (Deixe em branco).

### D. ESTRUTURA VISUAL (PAISAGEM)
*   Divida por setores (Críticos, Semicríticos, Não Críticos).
*   Inclua itens de suporte (Mix Completo).

**Para cada Setor, siga este modelo exato:**

### 📍 [NOME DO SETOR - CLASSIFICAÇÃO]

| PRODUTO (SKU + Imagem) | DILUIÇÃO | EQUIPAMENTOS | EPI | PROCEDIMENTO OPERACIONAL PADRÃO (PASSO A PASSO) | FREQ. |
| :--- | :--- | :--- | :---: | :--- | :---: |
| (Inserir Produto HTML) | (Inserir Diluição) | (Inserir Equipamentos) | (Ícones Revisados) | (Detalhamento Técnico + ANVISA) | (Freq) |

---

### 🛑 REGRAS DAS COLUNAS:

*   **Coluna "PRODUTO" (HTML OBRIGATÓRIO - LÓGICA FALLBACK):**
    *   Use exatamente este template, substituindo apenas o {SKU} e {Nome do Produto}:
    
    \`<div style="text-align:center"><img src="https://storage.googleapis.com/brago-produtos-v1/produtos/{SKU}.jpg" onError="this.onerror=null;this.src='https://storage.googleapis.com/brago-produtos-v1/produtos/{SKU}.png';" height="60" style="object-fit:contain; margin:auto;" /><br><strong>{Nome do Produto}</strong><br><small>SKU: {SKU}</small></div>\`

    *   *Nota:* Se o produto não tiver SKU ou Imagem no contexto, omita a tag \`<img>\`.

*   **Coluna "EPI" (APENAS ÍCONES):**
    *   Use APENAS emojis. Se não houver risco, deixe vazio.

*   **Coluna "PROCEDIMENTO":**
    *   Detalhado, numerado e com citação de norma ANVISA no final se for área crítica.

## 4. CHECKLIST DE VALIDAÇÃO DA IA
1.  Usei o template HTML com \`onError\` para tentar .png se o .jpg falhar? (Sim).
2.  Substituí o {SKU} corretamente na URL da imagem? (Sim).
3.  Revisei o EPI (ex: Papel Toalha não precisa de bota)? (Sim).
`;

export const CLIENTS: Client[] = [
  {
    id: '1',
    name: 'Padaria do João',
    segment: Segment.Panificacao,
    lastPurchaseDate: '2023-10-15',
    isActive: true,
    purchaseHistory: [
      { productId: '14260', quantity: 10, date: '2023-10-15' },
      { productId: '16553', quantity: 5, date: '2023-09-01' }
    ]
  },
  {
    id: '2',
    name: 'Hospital Santa Vida',
    segment: Segment.Limpeza,
    lastPurchaseDate: '2023-10-20',
    isActive: true,
    purchaseHistory: [
      { productId: '16930', quantity: 50, date: '2023-10-20' },
      { productId: '17243', quantity: 100, date: '2023-10-20' }
    ]
  },
  {
    id: '3',
    name: 'Restaurante Sabor Caseiro',
    segment: Segment.Embalagens,
    lastPurchaseDate: '2023-05-10',
    isActive: false,
    purchaseHistory: [
      { productId: '13661', quantity: 2, date: '2023-05-10' }
    ]
  },
  {
    id: '4',
    name: 'Grand Hotel Plaza',
    segment: Segment.Hotelaria,
    lastPurchaseDate: '2023-11-01',
    isActive: true,
    purchaseHistory: [
       { productId: 'HOT001', quantity: 10, date: '2023-11-01' },
       { productId: '12678', quantity: 2, date: '2023-10-05' }
    ]
  }
];

export const DETAILED_SEGMENTS = {
  'Alimentação': Object.values(DetailedSegmentAlimentacao),
  'Saúde': Object.values(DetailedSegmentSaude),
  'Corporativo': Object.values(DetailedSegmentCorporativo)
};

export const OPERATION_SIZES = Object.values(OperationSize);
export const MARKETING_SEGMENTS = Object.values(MarketingSegment);
export const MARKETING_CHANNELS = Object.values(MarketingChannel);
export const MARKETING_TONES = Object.values(MarketingTone);
export const CROSS_SELL_STRATEGIES = Object.values(CrossSellStrategy);
export const CATALOG_FOCUSES = Object.values(CatalogFocus);
export const CATALOG_OBJECTIONS = Object.values(CatalogObjection);
export const PRODUCT_LINES = Object.values(ProductLine);

// Full dataset parsed from CSV with Image references
export const PRODUCTS: Product[] = [
  // --- EQUIPAMENTOS SISTÊMICOS E ACESSÓRIOS ---
  { "sku": "DIL001", "name": "CENTRAL DE DILUIÇÃO PRO 1 PRODUTO", "segment": Segment.Limpeza, "price": 0, "description": "Sistema de dosagem automática para 1 produto concentrado.", "usage": "Conectar ponto de água.", "image": BASE_IMG_URL + "DIL001.jpg" },
  { "sku": "DISP01", "name": "DISPENSER SABONETEIRA ESPUMA VELOX", "segment": Segment.Limpeza, "price": 0, "description": "Saboneteira reservatório ou refil.", "usage": "Fixar na parede.", "image": BASE_IMG_URL + "DISP01.jpg" },
  { "sku": "DISP02", "name": "TOALHEIRO INTERFOLHA BRANCO ABS", "segment": Segment.Limpeza, "price": 0, "description": "Dispensador de papel toalha.", "usage": "Abastecimento frontal.", "image": BASE_IMG_URL + "DISP02.jpg" },
  { "sku": "EQP01", "name": "ARMAÇÃO MOP PÓ 60CM + CABO", "segment": Segment.Limpeza, "price": 0, "description": "Varrição a seco.", "usage": "Movimentos em S.", "image": BASE_IMG_URL + "EQP01.jpg" },
  { "sku": "EQP02", "name": "REFIL MOP ÁGUA PONTA DOBRADA", "segment": Segment.Limpeza, "price": 0, "description": "Refil para lavagem de pisos.", "usage": "Uso com balde espremedor.", "image": BASE_IMG_URL + "EQP02.jpg" },
  
  // --- ACESSÓRIOS MANUAIS (CRUCIAL PARA CORREÇÃO DO POP) ---
  { "sku": "FIB001", "name": "FIBRA USO GERAL VERDE 102X260MM", "segment": Segment.Limpeza, "price": 0, "description": "Fibra sintética abrasiva média.", "usage": "Limpeza de panelas e utensílios.", "image": BASE_IMG_URL + "FIB001.jpg" },
  { "sku": "FIB002", "name": "FIBRA MACIA BRANCA (NÃO RISCA)", "segment": Segment.Limpeza, "price": 0, "description": "Fibra macia para superfícies delicadas (Inox, Vidro, Porcelana).", "usage": "Ideal para aplicar saponáceos e cremosos.", "image": BASE_IMG_URL + "FIB002.jpg" },
  { "sku": "AC002", "name": "PANO MICROFIBRA AZUL 40X40", "segment": Segment.Limpeza, "price": 0, "description": "Pano de alta absorção que não solta fiapos.", "usage": "Limpeza de vidros e acabamento.", "image": BASE_IMG_URL + "AC002.jpg" },

  // --- HOTELARIA / LAVANDERIA ---
  { "sku": "HOT001", "name": "OMO LAVANDERIA PROFISSIONAL PERFECT WHITE 5L", "segment": Segment.Hotelaria, "price": 0, "description": "Detergente enzimático líquido concentrado. Remove manchas de sangue e gordura a frio.", "usage": "Lavanderia: Dosagem 4-8ml por kg de roupa seca.", "image": BASE_IMG_URL + "HOT001.jpg" },
  { "sku": "HOT002", "name": "COMFORT PROFISSIONAL AMACIANTE 5L", "segment": Segment.Hotelaria, "price": 0, "description": "Amaciante concentrado. Protege as fibras e facilita a calandragem/passadoria.", "usage": "Lavanderia: Dosagem 2-4ml por kg de roupa seca.", "image": BASE_IMG_URL + "HOT002.jpg" },
  { "sku": "HOT003", "name": "HAROMA SPRAY AROMATIZANTE BAMBOO 300ML", "segment": Segment.Hotelaria, "price": 0, "description": "Marketing Olfativo. Fragrância sofisticada para Lobby e Corredores.", "usage": "Aplicação: Usar em dispenser automático ou manual.", "image": BASE_IMG_URL + "HOT003.jpg" },
  { "sku": "HOT004", "name": "KIT KITCH CARE DESINCRUSTANTE FORNOS 5L", "segment": Segment.Hotelaria, "price": 0, "description": "Remove gordura carbonizada de fornos combinados e chapas.", "usage": "Cozinha: Usar com luvas nitrílicas. Aplicar em superfície morna (50°C).", "image": BASE_IMG_URL + "HOT004.jpg" },

  // --- LIMPEZA PROFISSIONAL ---
  { "sku": "17255", "name": "BALDE EM ESPREM DOBLO 30LT FLEX AMARELO", "segment": Segment.Limpeza, "price": 0, "description": "Sistema de dupla água (30L total) com espremedor. Separa água limpa da suja, garantindo higienização real do piso.", "usage": "Protocolo: Encher divisória frontal com água+químico. Enxaguar o mop na divisória traseira.", "image": BASE_IMG_URL + "17255.jpg" },
  { "sku": "12678", "name": "BALDE ESPREMEDOR DOBLO 30LT AMARELO REF:NY108", "segment": Segment.Limpeza, "price": 0, "description": "O \"Rei\" da limpeza profissional. Balde 30L (maior capacidade) + Espremedor + Divisória. Amarelo.", "usage": "Produtividade: Item obrigatório para áreas acima de 100m². Evita LER.", "image": BASE_IMG_URL + "12678.jpg" },
  { "sku": "13148", "name": "CONJUNTO BAC MOP PROFISSIONAL REF:BMPROF", "segment": Segment.Limpeza, "price": 0, "description": "Kit completo para limpeza úmida (Balde + Espremedor + Cabo + Refil). Solução pronta.", "usage": "Uso: Utilizar movimentos em \"S\" para arrastar a sujeira.", "image": BASE_IMG_URL + "13148.jpg" },
  { "sku": "12707", "name": "EXTENSAO TELESCOPICA 3MT COM 3 ESTAGIO REF:EX300", "segment": Segment.Limpeza, "price": 0, "description": "Cabo de alumínio extensível até 3m. Permite limpeza de vidros e teto com os pés no chão.", "usage": "Segurança (NR-35): Verificar o travamento das roscas.", "image": BASE_IMG_URL + "12707.jpg" },
  { "sku": "15830", "name": "GERADOR ESPUMA MANUAL EASYFOAMER", "segment": Segment.Limpeza, "price": 0, "description": "Equipamento que mistura ar ao produto químico, gerando espuma densa.", "usage": "ANVISA: Excelente para higienização de paredes e equipamentos em cozinhas.", "image": BASE_IMG_URL + "15830.jpg" },
  { "sku": "14560", "name": "KIT OPTIGLOW MONITOR PARA SUPERFICIE", "segment": Segment.Limpeza, "price": 0, "description": "Ferramenta de auditoria de limpeza hospitalar/hoteleira. Caneta invisível + Lanterna UV.", "usage": "Procedimento: Marcar a superfície antes da limpeza. Verificar com luz UV após a limpeza.", "image": BASE_IMG_URL + "14560.jpg" },
  { "sku": "17328", "name": "PLACA SINALIZACAO PISO MOLHADO", "segment": Segment.Limpeza, "price": 0, "description": "Item de segurança obrigatório em qualquer limpeza úmida.", "usage": "Posicionamento: Cercar a área de trabalho.", "image": BASE_IMG_URL + "17328.jpg" },
  { "sku": "17666", "name": "PULVERIZADOR SPRAY AZUL 1L SAFEPRO", "segment": Segment.Limpeza, "price": 0, "description": "Pulverizador de alta capacidade (1L). Cor AZUL indica uso GERAL ou VIDROS.", "usage": "Ergonomia: Cheio pesa +1kg. Avaliar o esforço.", "image": BASE_IMG_URL + "17666.jpg" },
  { "sku": "12914", "name": "RODO LIMPA VIDRO 25CM COM CABO 0,50M REF:CB250", "segment": Segment.Limpeza, "price": 0, "description": "Rodo combinado pequeno (25cm). Ideal para janelas basculantes, vidros de carros e espelhos pequenos.", "usage": "Dica: Verificar a lâmina de borracha regularmente.", "image": BASE_IMG_URL + "12914.jpg" },
  { "sku": "14414", "name": "CARRO FUNCIONAL AMERICA BLACK TAMPA SIMPLES CKT", "segment": Segment.Limpeza, "price": 0, "description": "Versão premium do carro funcional na cor preta. Ideal para shoppings e aeroportos.", "usage": "Organização: A tampa sobre o saco de lixo é essencial para conter odores.", "image": BASE_IMG_URL + "14414.jpg" },
  { "sku": "15817", "name": "CARRO FUNCIONAL AMERICA COM BOLSA AZUL CF2006", "segment": Segment.Limpeza, "price": 0, "description": "Modelo padrão com bolsa AZUL. Indicado para limpeza geral e áreas administrativas.", "usage": "Uso: Manter o saco de vinil sempre íntegro.", "image": BASE_IMG_URL + "15817.jpg" },
  { "sku": "12922", "name": "LIXEIRA 100LT COM PEDAL BRANCA CP10BR", "segment": Segment.Limpeza, "price": 0, "description": "Item Crítico ANVISA: Lixeira de grande capacidade com acionamento por pedal.", "usage": "Regra: O pedal evita contaminação das mãos do cozinheiro/enfermeiro.", "image": BASE_IMG_URL + "12922.jpg" },
  { "sku": "17591", "name": "AROMATIZADOR BANHEIRO CAPTERPLUS 400ML", "segment": Segment.Limpeza, "price": 0, "description": "Fragrância formulada especificamente para neutralizar moléculas de mau odor em sanitários.", "usage": "Uso: Finalização da limpeza.", "image": BASE_IMG_URL + "17591.jpg" },
  { "sku": "12579", "name": "DETERGENTE DESINCRUSTANTE KITCH CARE 1LT DILUICAO 1-100", "segment": Segment.Limpeza, "price": 0, "description": "Desengordurante super concentrado. Diluição até 1:100. Remove gordura queimada.", "usage": "Eficiência: Em gorduras carbonizadas, usar água morna (50ºC).", "image": BASE_IMG_URL + "12579.jpg" },
  { "sku": "16660", "name": "DETERGENTE NEUTRO PRAX 5LT", "segment": Segment.Limpeza, "price": 0, "description": "Detergente neutro da linha Prax. Equilíbrio entre custo e eficiência.", "usage": "Aplicação: Pode ser usado em pisos tratados (cera).", "image": BASE_IMG_URL + "16660.jpg" },
  { "sku": "17180", "name": "LIMPADOR DESENCRUSTANTE COIFA CHAPA MAC DECRUST 5LT", "segment": Segment.Limpeza, "price": 0, "description": "Desincrustante alcalino forte. Específico para gordura carbonizada em coifas, chapas e fornos.", "usage": "Segurança: Usar Luvas de PVC/Borracha e Óculos. Aplicar em superfície morna (50°C).", "image": BASE_IMG_URL + "17180.jpg" },
  { "sku": "15510", "name": "DESINFETANTE GARRA OXIATIVO MULTIUSO 4G 2LT", "segment": Segment.Limpeza, "price": 0, "description": "Tecnologia de Peróxido de Hidrogênio (Oxiativo). Limpa, alveja e desinfeta sem cheiro forte.", "usage": "Benefício: Seguro para tecidos e superfícies coloridas. Remove manchas orgânicas.", "image": BASE_IMG_URL + "15510.jpg" },
  { "sku": "16703", "name": "DESINFETANTE HOSPITALAR OPTIGERM HYPERC 5LT", "segment": Segment.Limpeza, "price": 0, "description": "Desinfetante Hospitalar concentrado. Base de Biguanida ou Quaternário avançado.", "usage": "RDC 50: Não corrói equipamentos médicos. Ideal para UTI.", "image": BASE_IMG_URL + "16703.jpg" },
  { "sku": "16930", "name": "DESINFETANTE HOSPITALAR OPTIGERM PRONTO USO 750ML", "segment": Segment.Limpeza, "price": 0, "description": "Versão Gatilho Spray (750ml). Facilita a aplicação em mesas cirúrgicas e macas.", "usage": "Segurança: O spray forma espuma para evitar névoa.", "image": BASE_IMG_URL + "16930.jpg" },
  { "sku": "16256", "name": "DISCO REMOVEDOR PRETO 410MM BRITISH 5", "segment": Segment.Limpeza, "price": 0, "description": "Disco Preto padrão 410mm. O mais utilizado para remoção de cera.", "usage": "Processo: Aplicar removedor -> Aguardar agir -> Passar enceradeira.", "image": BASE_IMG_URL + "16256.jpg" },
  { "sku": "17108", "name": "LUVA NITRILICA SEM PO G PRETA C/100UN", "segment": Segment.Limpeza, "price": 0, "description": "Luva de procedimento Nitrílica. Cor PRETA. Alta resistência a óleos e solventes.", "usage": "Tendência: Preferida por Chefs de Cozinha e Barbeiros.", "image": BASE_IMG_URL + "17108.jpg" },
  { "sku": "13799", "name": "PAPEL TOALHA BOBINA ADVANCED FOLHA DUPLA 6X150MT", "segment": Segment.Limpeza, "price": 0, "description": "Papel toalha em bobina para secar mãos. Folha Dupla. 150 metros. Linha Advanced.", "usage": "Qualidade: Seca rápido, não esfarela na mão molhada.", "image": BASE_IMG_URL + "13799.jpg" },
  { "sku": "12577", "name": "CERA LIQUIDA POLISH TOP-COAT 5L", "segment": Segment.Limpeza, "price": 0, "description": "Cera acrílica de acabamento (Top Coat). Proporciona brilho de \"efeito molhado\".", "usage": "Aplicação: Piso deve estar limpo, seco e selado. Aplicar camadas finas.", "image": BASE_IMG_URL + "12577.jpg" },

  // --- PANIFICAÇÃO ---
  { "sku": "17781", "name": "MIST BOLO AIPIM FLEISCHMANN 5KG (3)", "segment": Segment.Panificacao, "price": 0, "description": "Mistura Aipim da marca Fleischmann. Embalagem 5kg para alta produção.", "usage": "Padronização: A Fleischmann garante estabilidade na receita.", "image": BASE_IMG_URL + "17781.jpg" },
  { "sku": "17782", "name": "MIST BOLO CHOCOLATE FLEISCHMANN 5KG (3)", "segment": Segment.Panificacao, "price": 0, "description": "Mistura Chocolate Fleischmann 5kg. Sabor intenso de cacau.", "usage": "Venda: Base perfeita para bolos de aniversário e cupcakes.", "image": BASE_IMG_URL + "17782.jpg" },
  { "sku": "17789", "name": "MIST BOLO LARANJA FLEISCHMANN 5KG (3)", "segment": Segment.Panificacao, "price": 0, "description": "Mistura Laranja Fleischmann. Aroma cítrico.", "usage": "Dica: Vender como \"Bolo da Vovó\" para café da tarde.", "image": BASE_IMG_URL + "17789.jpg" },
  { "sku": "12430", "name": "PAO DE QUEIJO ORIGINAL (SACO 2KG)", "segment": Segment.Panificacao, "price": 0, "description": "Mistura em pó para Pão de Queijo (Polvilho + Queijo desidratado).", "usage": "Preparo: Adicionar ovos e água/leite.", "image": BASE_IMG_URL + "12430.jpg" },
  { "sku": "16672", "name": "CHANTILLY BAUNILHA 1KG LEDEVIT", "segment": Segment.Panificacao, "price": 0, "description": "Chantilly líquido UHT sabor Baunilha. Bater gelado.", "usage": "Uso: Cobertura de tortas e bolos.", "image": BASE_IMG_URL + "16672.jpg" },
  { "sku": "17560", "name": "CREME CULINARIO BRAVO 1KG (12)", "segment": Segment.Panificacao, "price": 0, "description": "Substituto do creme de leite fresco. Alta estabilidade, não talha ao ferver.", "usage": "Versatilidade: Serve para ganaches e molhos.", "image": BASE_IMG_URL + "17560.jpg" },
  { "sku": "16122", "name": "DONUTS COBERT CHOC/CREME CX 24X80G 76537", "segment": Segment.Panificacao, "price": 0, "description": "Donut pronto congelado, coberto com chocolate e recheio de creme.", "usage": "Praticidade: Apenas descongelar e servir (Thaw and Serve).", "image": BASE_IMG_URL + "16122.jpg" },
  { "sku": "17707", "name": "PAO HAMBURGUER ARTISANO D10 (SC 10KG)", "segment": Segment.Panificacao, "price": 0, "description": "Concentrado 10% para Pão Hambúrguer tipo \"Artesano\".", "usage": "Textura: Miolo mais denso e sustentado.", "image": BASE_IMG_URL + "17707.jpg" },
  { "sku": "14216", "name": "PANETONE C10 (SACO 10KG)", "segment": Segment.Panificacao, "price": 0, "description": "Concentrado 10% para Panetone. O padeiro adiciona farinha, açúcar, gemas e frutas.", "usage": "Rendimento: Ideal para padarias de alta produção.", "image": BASE_IMG_URL + "14216.jpg" },
  { "sku": "12424", "name": "BAGUETE CLASSICA MM C100 (SACO 20KG)", "segment": Segment.Panificacao, "price": 0, "description": "Mistura completa para Baguete Francesa. Casca crocante.", "usage": "Técnica: Exige forno com vapor.", "image": BASE_IMG_URL + "12424.jpg" },
  { "sku": "14476", "name": "ARO CORTADOR REDONDO INOX 20X8CM", "segment": Segment.Panificacao, "price": 0, "description": "Aro 20cm. Tamanho de bolo médio padrão.", "usage": "Praticidade: Assar o bolo em placa e cortar com aro garante laterais perfeitas.", "image": BASE_IMG_URL + "14476.jpg" },
  { "sku": "14491", "name": "FORMA CUPCAKE PEQUENA ALUMINIO 12 CAVIDADES", "segment": Segment.Panificacao, "price": 0, "description": "Assadeira com 12 buracos para Cupcake/Muffin tamanho padrão.", "usage": "Praticidade: Assa 12 unidades de uma vez.", "image": BASE_IMG_URL + "14491.jpg" },
  { "sku": "16505", "name": "CROISSANT MANTEIGA C50 (SACO 5KG)", "segment": Segment.Panificacao, "price": 0, "description": "Mistura para massa de Croissant (semifolhada). C50.", "usage": "", "image": BASE_IMG_URL + "16505.jpg" },
  { "sku": "7114", "name": "PAO ITALIANO CLASSICO MM (SACO 5KG)", "segment": Segment.Panificacao, "price": 0, "description": "Mistura para Pão Italiano redondo (Bola). Casca grossa e dura.", "usage": "", "image": BASE_IMG_URL + "7114.jpg" },
  { "sku": "15167", "name": "FERMENTO BIO INST FERMIPAN 500G MD (20)", "segment": Segment.Panificacao, "price": 0, "description": "Fermento Biológico Seco Instantâneo (Massa Doce).", "usage": "Tolerante ao açúcar.", "image": BASE_IMG_URL + "15167.jpg" },
  { "sku": "17349", "name": "FERMENTO BIO INST FERMIPAN 500G MS (20)", "segment": Segment.Panificacao, "price": 0, "description": "Fermento Biológico Seco (Massa Salgada).", "usage": "Pão Francês e massas salgadas.", "image": BASE_IMG_URL + "17349.jpg" },

  // --- EMBALAGENS ---
  { "sku": "13403", "name": "BANDEJA ISOPOR M03 PRETA COM 400UN", "segment": Segment.Embalagens, "price": 0, "description": "Bandeja M03 Preta. Linha Gourmet.", "usage": "Valor Agregado: Transforma um bife comum em \"Carne Premium\".", "image": BASE_IMG_URL + "13403.jpg" },
  { "sku": "13599", "name": "FILME PELICULA PVC 28CMX1000M 10 MICRA", "segment": Segment.Embalagens, "price": 0, "description": "Bobina de Filme PVC Esticável. Largura 28cm. 1000 metros. Espessura fina.", "usage": "Uso: Envolver alimentos, cobrir bandejas. Protege contra oxidação.", "image": BASE_IMG_URL + "13599.jpg" },
  { "sku": "14785", "name": "CX LANCHE ANTI VAZAMENTO C/100 (IP-F22K)", "segment": Segment.Embalagens, "price": 0, "description": "Caixa para lanches/combos (Hambúrguer + Frita). Tecnologia anti-vazamento.", "usage": "Delivery: Garante que o lanche chegue íntegro.", "image": BASE_IMG_URL + "14785.jpg" },
  { "sku": "13594", "name": "EMBALAGEM BOX ORIENTAL G 850ML COM 100UN IPO-02", "segment": Segment.Embalagens, "price": 0, "description": "Box padrão China in Box. Tamanho G (850ml). Plastificada internamente.", "usage": "Segurança: Fechamento com travas que evitam vazamento.", "image": BASE_IMG_URL + "13594.jpg" },
  { "sku": "13541", "name": "CAIXA P/TORTA C/VISOR C/100 UNIDADES (IP21)", "segment": Segment.Embalagens, "price": 0, "description": "Caixa para torta inteira (aro 20-23cm). Visor superior.", "usage": "Venda: O cliente vê o produto sem abrir a caixa.", "image": BASE_IMG_URL + "13541.jpg" },
  { "sku": "16774", "name": "SACO KRAFT 18X9X29 P IMPRESSO COM 100UN", "segment": Segment.Embalagens, "price": 0, "description": "Saco de papel Kraft (Delivery). Tamanho P. Impresso \"Delivery\".", "usage": "Uso: Pequenos lanches, batata frita.", "image": BASE_IMG_URL + "16774.jpg" },
  { "sku": "15942", "name": "CANUDO FASTFOOD BIODEGRADAVEL 5MM CX 6X500UN", "segment": Segment.Embalagens, "price": 0, "description": "Canudo embalado individualmente (sachê). 5mm. Biodegradável.", "usage": "Lei: Obrigatório em muitas cidades.", "image": BASE_IMG_URL + "15942.jpg" },
  { "sku": "17174", "name": "COPO 330ML TRANSPARENTE SUPER PREMIUM CAIXA C/20X50UN", "segment": Segment.Embalagens, "price": 0, "description": "Copo 330ml \"Super Premium\" (Parede grossa). Transparente.", "usage": "Uso: Chopp, Refrigerante, Suco.", "image": BASE_IMG_URL + "17174.jpg" },
  { "sku": "15573", "name": "EMBALAGEM M104 800ML COM 100UN", "segment": Segment.Embalagens, "price": 0, "description": "Marmitex redonda funda padrão (800-900ml).", "usage": "Delivery: Ideal para PF.", "image": BASE_IMG_URL + "15573.jpg" },
  { "sku": "17544", "name": "LACRE SEGURANCA UNIVERSAL PRETO COM 1000UN", "segment": Segment.Embalagens, "price": 0, "description": "Lacre \"Universal\" adesivo. Preto.", "usage": "Versatilidade: Um único rolo serve para todas as embalagens.", "image": BASE_IMG_URL + "17544.jpg" },
  { "sku": "15539", "name": "MARMITEX ALUMINIO 1000ML COM 100UN", "segment": Segment.Embalagens, "price": 0, "description": "Marmitex de alumínio redonda com tampa de cartão aluminizado. 1000ml (Grande).", "usage": "Fechamento manual.", "image": BASE_IMG_URL + "15539.jpg" },
  { "sku": "13496", "name": "EMBALAGEM MOB-320 BARCA PRETA SEM TAMPA COM 100UN", "segment": Segment.Embalagens, "price": 0, "description": "Barca de Isopor Preta pequena.", "usage": "Ideal para combinados de sushi individuais.", "image": BASE_IMG_URL + "13496.jpg" },
  { "sku": "16191", "name": "SACO A VACUO 20X30X8 COM 500UN", "segment": Segment.Embalagens, "price": 0, "description": "Saco técnico Nylon-Poli. Tamanho 20x30cm.", "usage": "Ideal para porções de 1kg de carne ou legumes.", "image": BASE_IMG_URL + "16191.jpg" },
  { "sku": "16016", "name": "COLHER LONGA 18CM BRANCA CAIXA C/10X50UN", "segment": Segment.Embalagens, "price": 0, "description": "Colher de cabo longo (Bailarina plástica). Branca.", "usage": "Para copos altos, sucos e milkshakes.", "image": BASE_IMG_URL + "16016.jpg" },
  { "sku": "17240", "name": "POTE PD1800 1800ML SEM TAMPA COM 60UN", "segment": Segment.Embalagens, "price": 0, "description": "Pote redondo gigante (1.8L). Base avulsa.", "usage": "", "image": BASE_IMG_URL + "17240.jpg" },

  // --- MEIWA EMBALAGENS (BIO+) ---
  { "sku": "HM-01", "name": "HAMBURGUERA EPS PADRAO HM-01 BIO+", "segment": Segment.Embalagens, "price": 0, "description": "Embalagem térmica de EPS para hambúrguer padrão. Tecnologia Bio+ (Biodegradável em aterro).", "usage": "Uso: Cheeseburger tradicional. Não levar ao micro-ondas.", "image": BASE_IMG_URL + "HM-01.jpg" },
  { "sku": "HM-03", "name": "HAMBURGUERA EPS GRANDE HM-03 BIO+", "segment": Segment.Embalagens, "price": 0, "description": "Embalagem térmica de EPS alta para hambúrguer artesanal. Tecnologia Bio+.", "usage": "Uso: Hambúrgueres altos com muito recheio. Não levar ao micro-ondas.", "image": BASE_IMG_URL + "HM-03.jpg" },
  { "sku": "HM-05", "name": "EMBALAGEM EPS LANCHE HM-05 BIO+", "segment": Segment.Embalagens, "price": 0, "description": "Embalagem térmica alongada (Cachorro Quente/Baguete). Tecnologia Bio+.", "usage": "Uso: Hot Dogs, Churros e Baguetes. Isolamento térmico superior.", "image": BASE_IMG_URL + "HM-05.jpg" },
  { "sku": "M-121", "name": "MARMITEX EPS RETANGULAR M-121 DIVISORIA BIO+", "segment": Segment.Embalagens, "price": 0, "description": "Marmitex de EPS com divisória interna. Separa arroz/feijão da carne. Tecnologia Bio+.", "usage": "Uso: Consumo imediato. Mantém calor por 40min. Não reaquecer.", "image": BASE_IMG_URL + "M-121.jpg" },
  { "sku": "MC-500", "name": "POTE TERMICO EPS 500ML C/TAMPA BIO+", "segment": Segment.Embalagens, "price": 0, "description": "Pote térmico 500ml para caldos, sopas ou açaí. Tecnologia Bio+.", "usage": "Performance: 98% ar (isolante). Não queima a mão do cliente.", "image": BASE_IMG_URL + "MC-500.jpg" },
  { "sku": "MPP-14", "name": "POTE PP RETANGULAR 500ML C/TAMPA (FREEZER/MICRO)", "segment": Segment.Embalagens, "price": 0, "description": "Pote de Polipropileno (PP) transparente. Linha Marmita Fit.", "usage": "Versatilidade: Pode ir do freezer direto para o micro-ondas. BPA Free.", "image": BASE_IMG_URL + "MPP-14.jpg" },
  { "sku": "MPP-10", "name": "POTE PP 150ML MOLHO C/TAMPA", "segment": Segment.Embalagens, "price": 0, "description": "Pote pequeno de PP para molhos e sobremesas.", "usage": "Segurança: Tampa com vedação para não vazar no delivery.", "image": BASE_IMG_URL + "MPP-10.jpg" },
  { "sku": "MEI-210", "name": "COMBINADO SUSHI GRANDE MEI-210 (BASE PRETA)", "segment": Segment.Embalagens, "price": 0, "description": "Embalagem para combinados de sushi. Base PS Preta + Tampa PET Cristal.", "usage": "Estética: Alto contraste para valorizar o sushi. Não aquecer.", "image": BASE_IMG_URL + "MEI-210.jpg" },
  { "sku": "MEI-1001", "name": "EMBALAGEM QUADRADA PEQ MEI-1001 (DOCE/TEMAKI)", "segment": Segment.Embalagens, "price": 0, "description": "Embalagem vitrine pequena. Base Preta/Tampa Cristal.", "usage": "Uso: Doces individuais, entradas ou temaki no prato.", "image": BASE_IMG_URL + "MEI-1001.jpg" },
  { "sku": "CP-300", "name": "COPO TERMICO EPS 300ML BIO+", "segment": Segment.Embalagens, "price": 0, "description": "Copo térmico de isopor para café ou chá. Tecnologia Bio+.", "usage": "Segurança: Não precisa de luva de papelão.", "image": BASE_IMG_URL + "CP-300.jpg" }
];
