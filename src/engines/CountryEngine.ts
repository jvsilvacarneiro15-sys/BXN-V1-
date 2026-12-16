// src/engines/CountryEngine.ts
import { Country } from '../types/world';
import { EconomyEngine } from './EconomyEngine';
import { ResearchEngine } from './ResearchEngine';

const ALL_197_ENTITIES: [string, string][] = [
  ['AFG', 'Afeganistão'], ['ZAF', 'África do Sul'], ['ALB', 'Albânia'], ['DEU', 'Alemanha'],
  ['AND', 'Andorra'], ['AGO', 'Angola'], ['ATG', 'Antígua e Barbuda'], ['SAU', 'Arábia Saudita'],
  ['DZA', 'Argélia'], ['ARG', 'Argentina'], ['ARM', 'Armênia'], ['AUS', 'Austrália'],
  ['AUT', 'Áustria'], ['AZE', 'Azerbaijão'], ['BHS', 'Bahamas'], ['BGD', 'Bangladesh'],
  ['BRB', 'Barbados'], ['BHR', 'Bahrein'], ['BEL', 'Bélgica'], ['BLZ', 'Belize'],
  ['BEN', 'Benin'], ['BLR', 'Bielorrússia'], ['BOL', 'Bolívia'], ['BIH', 'Bósnia e Herzegovina'],
  ['BWA', 'Botsuana'], ['BRA', 'Brasil'], ['BRN', 'Brunei'], ['BGR', 'Bulgária'],
  ['BFA', 'Burkina Faso'], ['BDI', 'Burundi'], ['BTN', 'Butão'], ['CPV', 'Cabo Verde'],
  ['CMR', 'Camarões'], ['KHM', 'Camboja'], ['CAN', 'Canadá'], ['QAT', 'Catar'],
  ['KAZ', 'Cazaquistão'], ['TCD', 'Chade'], ['CHL', 'Chile'], ['CHN', 'China'],
  ['CYP', 'Chipre'], ['COL', 'Colômbia'], ['COM', 'Comores'], ['COG', 'Congo'],
  ['PRK', 'Coreia do Norte'], ['KOR', 'Coreia do Sul'], ['CIV', 'Costa do Marfim'], ['CRI', 'Costa Rica'],
  ['HRV', 'Croácia'], ['CUB', 'Cuba'], ['DNK', 'Dinamarca'], ['DJI', 'Djibuti'],
  ['DMA', 'Dominica'], ['EGY', 'Egito'], ['SLV', 'El Salvador'], ['ARE', 'Emirados Árabes Unidos'],
  ['ECU', 'Equador'], ['ERI', 'Eritreia'], ['SVK', 'Eslováquia'], ['SVN', 'Eslovênia'],
  ['ESP', 'Espanha'], ['USA', 'Estados Unidos'], ['EST', 'Estônia'], ['SWZ', 'Essuatíni'],
  ['ETH', 'Etiópia'], ['FJI', 'Fiji'], ['PHL', 'Filipinas'], ['FIN', 'Finlândia'],
  ['FRA', 'França'], ['GAB', 'Gabão'], ['GMB', 'Gâmbia'], ['GHA', 'Gana'],
  ['GEO', 'Geórgia'], ['GRD', 'Granada'], ['GRC', 'Grécia'], ['GTM', 'Guatemala'],
  ['GUY', 'Guiana'], ['GIN', 'Guiné'], ['GNQ', 'Guiné Equatorial'], ['GNB', 'Guiné-Bissau'],
  ['HTI', 'Haiti'], ['HND', 'Honduras'], ['HUN', 'Hungria'], ['YEM', 'Iêmen'],
  ['MHL', 'Ilhas Marshall'], ['SLB', 'Ilhas Salomão'], ['IND', 'Índia'], ['IDN', 'Indonésia'],
  ['IRN', 'Irã'], ['IRQ', 'Iraque'], ['IRL', 'Irlanda'], ['ISL', 'Islândia'],
  ['ISR', 'Israel'], ['ITA', 'Itália'], ['JAM', 'Jamaica'], ['JPN', 'Japão'],
  ['JOR', 'Jordânia'], ['KIR', 'Kiribati'], ['XKX', 'Kosovo'], ['KWT', 'Kuwait'],
  ['LAO', 'Laos'], ['LSO', 'Lesoto'], ['LVA', 'Letônia'], ['LBN', 'Líbano'],
  ['LBR', 'Libéria'], ['LBY', 'Líbia'], ['LIE', 'Liechtenstein'], ['LTU', 'Lituânia'],
  ['LUX', 'Luxemburgo'], ['MKD', 'Macedônia do Norte'], ['MDG', 'Madagascar'], ['MYS', 'Malásia'],
  ['MWI', 'Malaui'], ['MDV', 'Maldivas'], ['MLI', 'Mali'], ['MLT', 'Malta'],
  ['MAR', 'Marrocos'], ['MUS', 'Maurício'], ['MRT', 'Mauritânia'], ['MEX', 'México'],
  ['MMR', 'Mianmar'], ['FSM', 'Micronésia'], ['MOZ', 'Moçambique'], ['MDA', 'Moldávia'],
  ['MCO', 'Mônaco'], ['MNG', 'Mongólia'], ['MNE', 'Montenegro'], ['NAM', 'Namíbia'],
  ['NRU', 'Nauru'], ['NPL', 'Nepal'], ['NIC', 'Nicarágua'], ['NER', 'Níger'],
  ['NGA', 'Nigéria'], ['NOR', 'Noruega'], ['NZL', 'Nova Zelândia'], ['OMN', 'Omã'],
  ['NLD', 'Países Baixos'], ['PLW', 'Palau'], ['PSE', 'Palestina'], ['PAN', 'Panamá'],
  ['PNG', 'Papua-Nova Guiné'], ['PAK', 'Paquistão'], ['PRY', 'Paraguai'], ['PER', 'Peru'],
  ['POL', 'Polônia'], ['PRT', 'Portugal'], ['KEN', 'Quênia'], ['KGZ', 'Quirguistão'],
  ['GBR', 'Reino Unido'], ['CAF', 'República Centro-Africana'], ['CZE', 'República Tcheca'],
  ['COD', 'República Democrática do Congo'], ['DOM', 'República Dominicana'], ['ROU', 'Romênia'],
  ['RWA', 'Ruanda'], ['RUS', 'Rússia'], ['WSM', 'Samoa'], ['SMR', 'San Marino'],
  ['LCA', 'Santa Lúcia'], ['KNA', 'São Cristóvão e Neves'], ['STP', 'São Tomé e Príncipe'],
  ['VCT', 'São Vicente e Granadinas'], ['SYC', 'Seicheles'], ['SEN', 'Senegal'],
  ['SLE', 'Serra Leoa'], ['SRB', 'Sérvia'], ['SGP', 'Singapura'], ['SYR', 'Síria'],
  ['SOM', 'Somália'], ['LKA', 'Sri Lanka'], ['SDN', 'Sudão'], ['SSD', 'Sudão do Sul'],
  ['SWE', 'Suécia'], ['CHE', 'Suíça'], ['SUR', 'Suriname'], ['THA', 'Tailândia'],
  ['TWN', 'Taiwan'], ['TJK', 'Tajiquistão'], ['TZA', 'Tanzânia'], ['TLS', 'Timor-Leste'],
  ['TGO', 'Togo'], ['TON', 'Tonga'], ['TTO', 'Trinidad e Tobago'], ['TUN', 'Tunísia'],
  ['TKM', 'Turcomenistão'], ['TUR', 'Turquia'], ['TUV', 'Tuvalu'], ['UKR', 'Ucrânia'],
  ['UGA', 'Uganda'], ['URY', 'Uruguai'], ['UZB', 'Uzbequistão'], ['VUT', 'Vanuatu'],
  ['VAT', 'Vaticano'], ['VEN', 'Venezuela'], ['VNM', 'Vietnã'], ['ZMB', 'Zâmbia'],
  ['ZWE', 'Zimbábue']
];

export class CountryEngine {
  private countries = new Map<string, Country>();

  constructor(
    private economyEngine: EconomyEngine,
    private researchEngine: ResearchEngine
  ) {}

  public async loadCountries(): Promise<void> {
    const res = await fetch('/data/countries.json');
    const baseList: Partial<Country>[] = await res.json();
    const baseMap = new Map(baseList.map((c) => [c.iso, c]));

    ALL_197_ENTITIES.forEach(([iso, name], index) => {
      const base = baseMap.get(iso);
      const generated = this.createGeneratedCountry(iso, name, index);

      if (base) {
        this.countries.set(iso, {
          ...generated,
          ...base,
          indicators: { ...generated.indicators, ...(base.indicators || {}) },
          economy: {
            ...generated.economy,
            ...(base.economy || {}),
            investments: {
              ...generated.economy.investments,
              ...(base.economy?.investments || {})
            }
          }
        });
      } else {
        this.countries.set(iso, generated);
      }
    });
  }

  private createGeneratedCountry(iso: string, name: string, index: number): Country {
    const hue = (index * 137.508) % 360;
    const color = `hsl(${Math.round(hue)}, 62%, 46%)`;

    const col = index % 22;
    const row = Math.floor(index / 22);
    const x = 140 + col * 80;
    const y = 130 + row * 85;
    const size = 26;

    const population = Number((1.5 + ((index * 17) % 90)).toFixed(1));
    const gdpPerCapita = 2500 + ((index * 913) % 48000);
    const gdp = Number(((population * gdpPerCapita) / 1000).toFixed(1));

    return {
      iso,
      name,
      color,
      flagColors: [color, '#f8fafc', `hsl(${Math.round((hue + 140) % 360)}, 70%, 45%)`],
      capitalPos: [x + size / 2, y + size / 2],
      government: index % 3 === 0 ? 'dictatorship' : 'democracy',
      ideology: index % 3 === 0 ? 'Autoritarismo' : 'Democracia Constitucional',
      indicators: {
        gdp,
        gdpPerCapita,
        growthRate: Number((1.0 + ((index * 7) % 45) / 10).toFixed(1)),
        politicalFreedom: index % 3 === 0 ? 22 + (index % 20) : 65 + (index % 30),
        militaryCapacity: 15000 + ((index * 4321) % 300000),
        population,
        stability: 50 + (index % 40)
      },
      economy: {
        treasury: Number(Math.max(5, gdp * 0.12).toFixed(1)),
        socialDevelopment: 45 + (index % 45),
        productiveCapacity: 40 + (index % 50),
        adminEfficiency: 45 + (index % 45),
        militaryTechLevel: 1 + (index % 3),
        economicModel: index % 2 === 0 ? 'economia_mista' : 'mercado_aberto',
        socialModel: index % 2 === 0 ? 'estado_de_bem_estar' : 'liberal_individual',
        investments: {
          infrastructure: 25,
          social: 25,
          industry: 25,
          defense: 25
        }
      },
      unlockedTechs: [],
      activeResearch: null,
      territories: [
        {
          id: `${iso}_MAIN`,
          points: [
            [x, y],
            [x + size, y],
            [x + size, y + size],
            [x, y + size]
          ]
        }
      ],
      alive: true
    };
  }

  public getAll(): Country[] {
    return Array.from(this.countries.values()).filter((c) => c.alive);
  }

  public getByIso(iso: string): Country | undefined {
    return this.countries.get(iso);
  }

  public simulateDailyTick(dayIndex: number, playerIso: string | null): string[] {
    const notifications: string[] = [];

    for (const country of this.countries.values()) {
      if (!country.alive) continue;

      if (country.iso !== playerIso) {
        this.economyEngine.runAiEconomyStep(country, dayIndex);
      }

      this.economyEngine.simulateDailyEconomy(country);
      const completedTech = this.researchEngine.simulateDailyResearch(country);

      if (completedTech && country.iso === playerIso) {
        notifications.push(`Pesquisa concluída em ${country.name}: ${completedTech}`);
      }
    }

    return notifications;
  }
  }
        
