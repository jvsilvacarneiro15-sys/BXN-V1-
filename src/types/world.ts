export type GovernmentType = 'democracy' | 'dictatorship';

export type EconomicModel =
  | 'mercado_aberto'
  | 'economia_mista'
  | 'planificada'
  | 'desenvolvimentista';

export type SocialModel =
  | 'estado_de_bem_estar'
  | 'liberal_individual'
  | 'comunitario_coletivo'
  | 'tecnocrata';

export type ResearchBranch =
  | 'economy'
  | 'social_development'
  | 'productive_capacity'
  | 'military_tech'
  | 'admin_efficiency';

export type InvestmentFocus =
  | 'infrastructure'
  | 'social'
  | 'industry'
  | 'defense';

export interface CountryIndicators {
  gdp: number;              // PIB (em bilhões USD)
  gdpPerCapita: number;     // Renda per capita (USD)
  growthRate: number;       // Crescimento anual (%)
  politicalFreedom: number; // Liberdade política (0 a 100)
  militaryCapacity: number; // Capacidade militar (efetivo/força)
  population: number;       // População (em milhões)
  stability: number;        // Estabilidade (0 a 100)
}

export interface EconomyState {
  treasury: number;               // Tesouro / reservas (bilhões USD)
  socialDevelopment: number;      // Desenvolvimento social (0 a 100)
  productiveCapacity: number;     // Capacidade produtiva (0 a 100)
  adminEfficiency: number;        // Eficiência administrativa (0 a 100)
  militaryTechLevel: number;      // Nível de tecnologia militar (1+)
  economicModel: EconomicModel;
  socialModel: SocialModel;
  investments: Record<InvestmentFocus, number>; // Alocação de orçamento (0 a 100 cada)
}

export interface ActiveResearch {
  techId: string;
  daysRemaining: number;
  totalDays: number;
}

export interface TerritoryPolygon {
  id: string;
  points: [number, number][];
}

export interface Country {
  iso: string;
  name: string;
  color: string;
  flagColors: string[];
  capitalPos: [number, number];
  government: GovernmentType;
  ideology: string;
  indicators: CountryIndicators;
  economy: EconomyState;
  unlockedTechs: string[];
  activeResearch: ActiveResearch | null;
  territories: TerritoryPolygon[];
  alive: boolean;
}

export interface GameSettings {
  volume: number;
  sensitivity: number;
  countryballsMode: boolean;
  speed: number;
  uiScale: number;
}
