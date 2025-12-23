
export enum Segment {
  Limpeza = 'Limpeza Profissional',
  Panificacao = 'Panificação & Confeitaria',
  Embalagens = 'Embalagens & Descartáveis',
  Hotelaria = 'Hotelaria & Hospitalidade',
}

export interface Product {
  sku: string;
  name: string;
  segment: Segment;
  price: number;
  description?: string;
  usage?: string;
  image?: string;
}

export interface Client {
  id: string;
  name: string;
  segment: Segment;
  lastPurchaseDate: string; // YYYY-MM-DD
  isActive: boolean;
  purchaseHistory: { productId: string; quantity: number; date: string }[];
}

export interface Insight {
  title: string;
  content: string;
  type: 'success' | 'warning' | 'info';
}

export enum DetailedSegmentAlimentacao {
    PadariaTradicional = 'PADARIA TRADICIONAL (BAIRRO)',
    PadariaGourmet = 'PADARIA GOURMET / BOUTIQUE',
    Confeitaria = 'CONFEITARIA / DOCERIA',
    IndustriaPanificacao = 'INDÚSTRIA DE PÃES / BISCOITOS',
    RestauranteSelfService = 'RESTAURANTE SELF-SERVICE / KG',
    RestauranteALaCarte = 'RESTAURANTE À LA CARTE / BISTRÔ',
    Pizzaria = 'PIZZARIA (SALÃO E DELIVERY)',
    Hamburgueria = 'HAMBURGUERIA / FAST FOOD',
    Bar = 'BAR / PUB / VIDA NOTURNA',
    Cafeteria = 'CAFETERIA / LANCHONETE',
    Supermercado = 'SUPERMERCADO / ATACAREJO',
    CozinhaIndustrial = 'COZINHA INDUSTRIAL / REFEIÇÕES COLETIVAS',
}
  
export enum DetailedSegmentSaude {
    Hospital = 'HOSPITAL / MATERNIDADE',
    ClinicaMedica = 'CLÍNICA MÉDICA / ODONTOLÓGICA',
    Estetica = 'CLÍNICA DE ESTÉTICA / SPA',
    Laboratorio = 'LABORATÓRIO DE ANÁLISES',
    Veterinaria = 'CLÍNICA VETERINÁRIA / PET SHOP',
    Ilpi = 'CASA DE REPOUSO / ILPI',
    Academia = 'ACADEMIA / CENTRO ESPORTIVO',
}
  
export enum DetailedSegmentCorporativo {
    CondominioResidencial = 'CONDOMÍNIO RESIDENCIAL',
    CondominioComercial = 'CONDOMÍNIO COMERCIAL / SHOPPING',
    Escola = 'ESCOLA / CRECHE',
    Universidade = 'UNIVERSIDADE / ENSINO SUPERIOR',
    Escritorio = 'ESCRITÓRIO / COWORKING',
    IndustriaLeve = 'INDÚSTRIA (LEVE/MANUFATURA)',
    IndustriaPesada = 'INDÚSTRIA (PESADA/QUÍMICA)',
    Hotelaria = 'HOTEL / POUSADA / MOTEL',
    Lavanderia = 'LAVANDERIA PROFISSIONAL',
    OrgaoPublico = 'ÓRGÃO PÚBLICO / LICITAÇÃO',
}

export type DetailedSegment = DetailedSegmentAlimentacao | DetailedSegmentSaude | DetailedSegmentCorporativo;

export enum OperationSize {
    Pequeno = 'PEQUENO (Até 5 funcionários / Familiar)',
    Medio = 'MÉDIO (Operação estruturada / 10-50 func)',
    Grande = 'GRANDE (Rede / Franquia / Alto volume)',
    Industrial = 'INDUSTRIAL (Produção em larga escala)',
}

export enum MarketingSegment {
    PadariaConfeitaria = 'PADARIA/CONFEITARIA',
    RestauranteDelivery = 'RESTAURANTE/DELIVERY',
    SaudeHospitalar = 'SAÚDE/HOSPITALAR',
    LimpezaGeral = 'LIMPEZA GERAL',
    Hotelaria = 'HOTELARIA E TURISMO',
}

export enum MarketingChannel {
    Whatsapp = 'WHATSAPP (Texto Curto)',
    Email = 'E-MAIL MARKETING',
    Instagram = 'INSTAGRAM (Feed/Stories)',
    LinkedIn = 'LINKEDIN (B2B)',
}

export enum MarketingTone {
    Persuasivo = 'PERSUASIVO/VENDAS',
    Consultivo = 'CONSULTIVO/TÉCNICO',
    Relacional = 'RELACIONAL/AMIGÁVEL',
    Urgente = 'URGENTE',
    Sofisticado = 'SOFISTICADO (Hotelaria)',
}

export enum CrossSellStrategy {
    KitOperacional = 'KIT OPERACIONAL (Ferramentas)',
    Blindagem = 'BLINDAGEM (Segurança/EPI)',
    Upgrade = 'UPGRADE (Premium)',
    CicloCompleto = 'CICLO COMPLETO (O Processo)',
}

export enum SalesEngineerTool {
    Visual = 'ESTRATÉGIA VISUAL',
    Calculator = 'CALCULADORA TÉCNICA',
    Consultant = 'CONSULTOR TÉCNICO',
    Healthcare = 'CONSULTOR TÉCNICO HEALTHCARE',
}

export enum CatalogFocus {
    PrincipaisProdutos = 'PRINCIPAIS PRODUTOS',
    MaisVendidos = 'PRODUTOS MAIS VENDIDOS',
    Inauguracao = 'INAUGURAÇÃO',
    Reposicao = 'REPOSIÇÃO',
    Sazonal = 'SAZONAL',
    OfertaTecnica = 'OFERTA TÉCNICA',
}

export enum CatalogObjection {
    Preco = 'PREÇO',
    Qualidade = 'QUALIDADE',
    Seguranca = 'SEGURANÇA',
}

export enum ProductLine {
    Panificacao = 'PANIFICAÇÃO',
    Embalagens = 'EMBALAGENS',
    Limpeza = 'LIMPEZA',
    Hotelaria = 'HOTELARIA',
}
