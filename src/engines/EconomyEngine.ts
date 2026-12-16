import { Country, EconomicModel, InvestmentFocus, SocialModel } from '../types/world';

export const ECONOMIC_MODEL_LABELS: Record<EconomicModel, string> = {
  mercado_aberto: 'Mercado Aberto',
  economia_mista: 'Economia Mista',
  planificada: 'Economia Planificada',
  desenvolvimentista: 'Desenvolvimentismo Nacional'
};

export const SOCIAL_MODEL_LABELS: Record<SocialModel, string> = {
  estado_de_bem_estar: 'Estado de Bem-Estar',
  liberal_individual: 'Modelo Liberal',
  comunitario_coletivo: 'Modelo Comunitário',
  tecnocrata: 'Modelo Tecnocrata'
};

export class EconomyEngine {
  public setEconomicModel(country: Country, model: EconomicModel): void {
    country.economy.economicModel = model;
    country.indicators.stability = Math.max(0, Math.min(100, country.indicators.stability - 2.5));
  }

  public setSocialModel(country: Country, model: SocialModel): void {
    country.economy.socialModel = model;
    country.indicators.stability = Math.max(0, Math.min(100, country.indicators.stability - 1.5));
  }

  public setInvestment(country: Country, focus: InvestmentFocus, value: number): void {
    country.economy.investments[focus] = Math.max(0, Math.min(100, value));
  }

  // IA ajusta investimentos e modelos de tempos em tempos para manter o mundo vivo
  public runAiEconomyStep(country: Country, dayIndex: number): void {
    if (dayIndex % 30 !== 0) return;

    const eco = country.economy;
    const ind = country.indicators;

    if (ind.stability < 45) {
      eco.investments.social = Math.min(80, eco.investments.social + 10);
      eco.investments.defense = Math.min(80, eco.investments.defense + 5);
    } else if (eco.productiveCapacity < 60) {
      eco.investments.industry = Math.min(80, eco.investments.industry + 10);
      eco.investments.infrastructure = Math.min(80, eco.investments.infrastructure + 5);
    }
  }

  public simulateDailyEconomy(country: Country): void {
    const eco = country.economy;
    const ind = country.indicators;
    const inv = eco.investments;

    // Soma dos pesos de investimento (normalizada para evitar inflação artificial)
    const totalWeight = Math.max(1, inv.infrastructure + inv.social + inv.industry + inv.defense);
    const wInfra = inv.infrastructure / totalWeight;
    const wSocial = inv.social / totalWeight;
    const wIndustry = inv.industry / totalWeight;
    const wDefense = inv.defense / totalWeight;

    // Bônus por modelo econômico e social
    let growthBonus = 0;
    let freedomDelta = 0;
    let stabilityDelta = 0;

    switch (eco.economicModel) {
      case 'mercado_aberto':
        growthBonus += 0.25;
        freedomDelta += 0.004;
        stabilityDelta -= 0.002;
        break;
      case 'economia_mista':
        growthBonus += 0.15;
        stabilityDelta += 0.004;
        break;
      case 'planificada':
        growthBonus += 0.05;
        freedomDelta -= 0.005;
        stabilityDelta += 0.002;
        break;
      case 'desenvolvimentista':
        growthBonus += 0.2;
        stabilityDelta += 0.002;
        break;
    }

    switch (eco.socialModel) {
      case 'estado_de_bem_estar':
        stabilityDelta += 0.006;
        freedomDelta += 0.002;
        break;
      case 'liberal_individual':
        freedomDelta += 0.005;
        break;
      case 'comunitario_coletivo':
        stabilityDelta += 0.005;
        break;
      case 'tecnocrata':
        stabilityDelta += 0.004;
        break;
    }

    // Evolução de desenvolvimento social, capacidade produtiva e eficiência administrativa
    eco.socialDevelopment = Math.max(
      0,
      Math.min(100, eco.socialDevelopment + (wSocial * 0.08 - 0.015))
    );
    eco.productiveCapacity = Math.max(
      0,
      Math.min(100, eco.productiveCapacity + (wIndustry * 0.09 + wInfra * 0.04 - 0.018))
    );
    eco.adminEfficiency = Math.max(
      10,
      Math.min(100, eco.adminEfficiency + (wInfra * 0.03 + eco.socialDevelopment * 0.0005 - 0.01))
    );

    // Capacidade militar reage a investimento em defesa e tecnologia militar
    const targetMilitary = Math.round(
      (ind.population * 3500 + ind.gdp * 45) *
        (0.5 + wDefense * 1.4) *
        (1 + (eco.militaryTechLevel - 1) * 0.15)
    );
    ind.militaryCapacity = Math.round(
      ind.militaryCapacity + (targetMilitary - ind.militaryCapacity) * 0.01
    );

    // Crescimento econômico anual estimado (%)
    const prodFactor = (eco.productiveCapacity - 50) * 0.015;
    const infraFactor = (wInfra - 0.25) * 1.2;
    const stabilityFactor = (ind.stability - 50) * 0.02;
    ind.growthRate = Number(
      Math.max(-8, Math.min(15, 1.5 + prodFactor + infraFactor + stabilityFactor + growthBonus)).toFixed(2)
    );

    // Receita diária no tesouro baseada em PIB e eficiência administrativa
    const dailyRevenue = (ind.gdp * 0.00055) * (0.6 + eco.adminEfficiency / 100);
    const dailySpending = dailyRevenue * (0.55 + wDefense * 0.25 + wSocial * 0.15);
    eco.treasury = Math.max(0, Number((eco.treasury + dailyRevenue - dailySpending).toFixed(2)));

    // Atualiza PIB, população, renda per capita, liberdade e estabilidade
    const dailyGrowthRate = ind.growthRate / 365 / 100;
    ind.gdp = Math.max(0.1, ind.gdp * (1 + dailyGrowthRate));

    const birthRateDaily = Math.max(0.000005, (0.014 - eco.socialDevelopment * 0.00006) / 365);
    ind.population = Math.max(0.01, ind.population * (1 + birthRateDaily));
    ind.gdpPerCapita = Math.round((ind.gdp * 1000) / ind.population);

    ind.politicalFreedom = Math.max(0, Math.min(100, ind.politicalFreedom + freedomDelta));
    ind.stability = Math.max(
      0,
      Math.min(100, ind.stability + stabilityDelta + (ind.growthRate < 0 ? -0.015 : 0.004))
    );
  }
  }
