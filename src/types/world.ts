export type GovernmentType = 'democracy' | 'dictatorship';

export interface CountryIndicators {
  gdp: number;              // PIB (em bilhões USD)
  gdpPerCapita: number;     // Renda per capita (USD)
  growthRate: number;       // Crescimento anual (%)
  politicalFreedom: number; // Liberdade política (0 a 100)
  militaryCapacity: number; // Capacidade militar (efetivo/força)
  population: number;       // População (em milhões)
  stability: number;        // Estabilidade (0 a 100)
}

export interface TerritoryPolygon {
  id: string;
  points: [number, number][]; // Coordenadas normalizadas no mapa mundial [0..2000, 0..1000]
}

export interface Country {
  iso: string;
  name: string;
  color: string;
  flagColors: string[]; // Cores principais para renderizar a bandeira e o Countryball
  capitalPos: [number, number];
  government: GovernmentType;
  ideology: string;
  indicators: CountryIndicators;
  territories: TerritoryPolygon[];
  alive: boolean;
}

export interface GameSettings {
  volume: number;
  sensitivity: number;
  countryballsMode: boolean;
  speed: number; // 0 = pausado, 1 = normal (1s = 1 dia), 2 = 2x, 4 = 4x
  uiScale: number;
}
