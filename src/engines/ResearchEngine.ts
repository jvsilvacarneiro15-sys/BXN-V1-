import { Country, ResearchBranch } from '../types/world';

export interface TechNode {
  id: string;
  name: string;
  branch: ResearchBranch;
  costTreasury: number; // Bilhões USD
  daysRequired: number;
  prerequisiteId?: string;
  effects: {
    growthBonus?: number;
    socialDevBonus?: number;
    productiveCapBonus?: number;
    militaryTechBonus?: number;
    adminEffBonus?: number;
  };
}

export const TECH_TREE: TechNode[] = [
  {
    id: 'eco_modern_tax',
    name: 'Sistemas Fiscais Digitais',
    branch: 'economy',
    costTreasury: 12,
    daysRequired: 25,
    effects: { adminEffBonus: 8, growthBonus: 0.3 }
  },
  {
    id: 'eco_trade_hubs',
    name: 'Corredores Logísticos Globais',
    branch: 'economy',
    costTreasury: 28,
    daysRequired: 45,
    prerequisiteId: 'eco_modern_tax',
    effects: { productiveCapBonus: 8, growthBonus: 0.5 }
  },
  {
    id: 'soc_public_health',
    name: 'Saúde e Educação de Base',
    branch: 'social_development',
    costTreasury: 10,
    daysRequired: 20,
    effects: { socialDevBonus: 10, adminEffBonus: 3 }
  },
  {
    id: 'soc_urban_transit',
    name: 'Mobilidade Urbana Integrada',
    branch: 'social_development',
    costTreasury: 24,
    daysRequired: 40,
    prerequisiteId: 'soc_public_health',
    effects: { socialDevBonus: 12, productiveCapBonus: 5 }
  },
  {
    id: 'prod_automation',
    name: 'Automação Industrial',
    branch: 'productive_capacity',
    costTreasury: 20,
    daysRequired: 35,
    effects: { productiveCapBonus: 12, growthBonus: 0.4 }
  },
  {
    id: 'mil_drone_swarm',
    name: 'Sistemas Autônomos de Defesa',
    branch: 'military_tech',
    costTreasury: 22,
    daysRequired: 35,
    effects: { militaryTechBonus: 1 }
  },
  {
    id: 'adm_egov',
    name: 'Administração Pública Digital',
    branch: 'admin_efficiency',
    costTreasury: 15,
    daysRequired: 30,
    effects: { adminEffBonus: 12 }
  }
];

export class ResearchEngine {
  public canStartResearch(country: Country, techId: string): { ok: boolean; reason?: string } {
    if (country.activeResearch) {
      return { ok: false, reason: 'Já existe uma pesquisa em andamento.' };
    }
    if (country.unlockedTechs.includes(techId)) {
      return { ok: false, reason: 'Tecnologia já desbloqueada.' };
    }

    const tech = TECH_TREE.find((t) => t.id === techId);
    if (!tech) return { ok: false, reason: 'Tecnologia inexistente.' };

    if (tech.prerequisiteId && !country.unlockedTechs.includes(tech.prerequisiteId)) {
      return { ok: false, reason: 'Requer tecnologia anterior.' };
    }

    if (country.economy.treasury < tech.costTreasury) {
      return { ok: false, reason: 'Tesouro insuficiente para iniciar a pesquisa.' };
    }

    return { ok: true };
  }

  public startResearch(country: Country, techId: string): boolean {
    const check = this.canStartResearch(country, techId);
    if (!check.ok) return false;

    const tech = TECH_TREE.find((t) => t.id === techId)!;
    country.economy.treasury = Number((country.economy.treasury - tech.costTreasury).toFixed(2));
    country.activeResearch = {
      techId: tech.id,
      daysRemaining: tech.daysRequired,
      totalDays: tech.daysRequired
    };
    return true;
  }

  public simulateDailyResearch(country: Country): string | null {
    if (!country.activeResearch) return null;

    country.activeResearch.daysRemaining -= 1;
    if (country.activeResearch.daysRemaining > 0) {
      return null;
    }

    const completedId = country.activeResearch.techId;
    country.activeResearch = null;
    country.unlockedTechs.push(completedId);

    const tech = TECH_TREE.find((t) => t.id === completedId);
    if (tech) {
      const eco = country.economy;
      const ind = country.indicators;
      if (tech.effects.growthBonus) ind.growthRate = Number((ind.growthRate + tech.effects.growthBonus).toFixed(2));
      if (tech.effects.socialDevBonus) eco.socialDevelopment = Math.min(100, eco.socialDevelopment + tech.effects.socialDevBonus);
      if (tech.effects.productiveCapBonus) eco.productiveCapacity = Math.min(100, eco.productiveCapacity + tech.effects.productiveCapBonus);
      if (tech.effects.militaryTechBonus) eco.militaryTechLevel += tech.effects.militaryTechBonus;
      if (tech.effects.adminEffBonus) eco.adminEfficiency = Math.min(100, eco.adminEfficiency + tech.effects.adminEffBonus);
      return tech.name;
    }

    return null;
  }
}
