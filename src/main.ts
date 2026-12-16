import { CountryEngine } from './engines/CountryEngine';
import { EconomyEngine, ECONOMIC_MODEL_LABELS, SOCIAL_MODEL_LABELS } from './engines/EconomyEngine';
import { ResearchEngine, TECH_TREE } from './engines/ResearchEngine';
import { WorldEngine } from './engines/WorldEngine';
import { MapEngine } from './engines/MapEngine';
import { PwaEngine } from './engines/PwaEngine';
import { Country, EconomicModel, GameSettings, InvestmentFocus, SocialModel } from './types/world';

async function bootstrap() {
  const settings: GameSettings = {
    volume: 80,
    sensitivity: 1.0,
    countryballsMode: false,
    speed: 1,
    uiScale: 1.0
  };

  const economyEngine = new EconomyEngine();
  const researchEngine = new ResearchEngine();
  const countryEngine = new CountryEngine(economyEngine, researchEngine);

  let selectedCountry: Country | null = null;
  let playerCountryIso: string | null = null;

  const pwaEngine = new PwaEngine();
  const installBtn = document.getElementById('install-pwa-btn')!;
  pwaEngine.init((available) => installBtn.classList.toggle('hidden', !available));
  installBtn.addEventListener('click', () => pwaEngine.promptInstall());

  await countryEngine.loadCountries();
  document.getElementById('country-count')!.textContent = `${countryEngine.getAll().length} Nações`;

  // Popula selects de modelos econômico e social
  const ecoSelect = document.getElementById('eco-model-select') as HTMLSelectElement;
  const socSelect = document.getElementById('soc-model-select') as HTMLSelectElement;

  (Object.keys(ECONOMIC_MODEL_LABELS) as EconomicModel[]).forEach((k) => {
    const opt = document.createElement('option');
    opt.value = k;
    opt.textContent = ECONOMIC_MODEL_LABELS[k];
    ecoSelect.appendChild(opt);
  });

  (Object.keys(SOCIAL_MODEL_LABELS) as SocialModel[]).forEach((k) => {
    const opt = document.createElement('option');
    opt.value = k;
    opt.textContent = SOCIAL_MODEL_LABELS[k];
    socSelect.appendChild(opt);
  });

  const showToast = (msg: string) => {
    const toast = document.getElementById('event-toast')!;
    toast.textContent = msg;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 3500);
  };

  const renderResearchTab = (country: Country) => {
    const activeBox = document.getElementById('active-research-box')!;
    const listEl = document.getElementById('tech-list')!;

    if (country.activeResearch) {
      const tech = TECH_TREE.find((t) => t.id === country.activeResearch!.techId);
      activeBox.textContent = `Pesquisando: ${tech?.name ?? country.activeResearch.techId} (${country.activeResearch.daysRemaining}/${country.activeResearch.totalDays} dias)`;
    } else {
      activeBox.textContent = `Tesouro disponível: $${country.economy.treasury.toFixed(1)}B • Nenhuma pesquisa ativa`;
    }

    listEl.innerHTML = '';
    for (const tech of TECH_TREE) {
      const unlocked = country.unlockedTechs.includes(tech.id);
      const check = researchEngine.canStartResearch(country, tech.id);

      const card = document.createElement('div');
      card.className = 'tech-card';
      card.innerHTML = `
        <div class="tech-card-top">
          <span>${tech.name}</span>
          <span>$${tech.costTreasury}B • ${tech.daysRequired}d</span>
        </div>
        <small style="color:#94a3b8">${unlocked ? 'Desbloqueada' : (check.reason ?? 'Pronta para pesquisar')}</small>
      `;

      if (!unlocked) {
        const btn = document.createElement('button');
        btn.textContent = 'Pesquisar';
        btn.disabled = !check.ok;
        btn.addEventListener('click', () => {
          if (researchEngine.startResearch(country, tech.id)) {
            updateCountryPanel(country);
          }
        });
        card.appendChild(btn);
      }

      listEl.appendChild(card);
    }
  };

  const panel = document.getElementById('country-panel')!;
  const updateCountryPanel = (country: Country | null) => {
    selectedCountry = country;
    if (!country) {
      panel.classList.add('hidden');
      return;
    }
    panel.classList.remove('hidden');

    const flagEl = document.getElementById('country-flag')!;
    flagEl.style.background = `linear-gradient(180deg, ${country.flagColors.join(', ')})`;

    document.getElementById('country-name')!.textContent = `${country.name} (${country.iso})`;
    document.getElementById('country-gov')!.textContent =
      `${country.government === 'democracy' ? 'Democracia' : 'Ditadura'} • ${country.ideology}`;

    const claimBtn = document.getElementById('claim-country-btn') as HTMLButtonElement;
    claimBtn.textContent = playerCountryIso === country.iso ? 'Governando este País' : 'Assumir Governo';

    const ind = country.indicators;
    document.getElementById('ind-gdp')!.textContent = `$${ind.gdp.toFixed(1)}B`;
    document.getElementById('ind-gdppc')!.textContent = `$${ind.gdpPerCapita.toLocaleString('pt-BR')}`;
    document.getElementById('ind-growth')!.textContent = `${ind.growthRate.toFixed(2)}%`;
    document.getElementById('ind-freedom')!.textContent = `${Math.round(ind.politicalFreedom)}/100`;
    document.getElementById('ind-military')!.textContent = ind.militaryCapacity.toLocaleString('pt-BR');
    document.getElementById('ind-pop')!.textContent = `${ind.population.toFixed(2)}M`;
    document.getElementById('ind-stability')!.textContent = `${ind.stability.toFixed(1)}%`;

    const eco = country.economy;
    document.getElementById('eco-treasury')!.textContent = `$${eco.treasury.toFixed(1)}B`;
    document.getElementById('eco-social')!.textContent = `${eco.socialDevelopment.toFixed(1)}/100`;
    document.getElementById('eco-prod')!.textContent = `${eco.productiveCapacity.toFixed(1)}/100`;
    document.getElementById('eco-admin')!.textContent = `${eco.adminEfficiency.toFixed(1)}/100`;

    ecoSelect.value = eco.economicModel;
    socSelect.value = eco.socialModel;

    const setSlider = (id: string, valId: string, val: number) => {
      (document.getElementById(id) as HTMLInputElement).value = String(val);
      document.getElementById(valId)!.textContent = String(val);
    };
    setSlider('inv-inf', 'inv-inf-val', eco.investments.infrastructure);
    setSlider('inv-soc', 'inv-soc-val', eco.investments.social);
    setSlider('inv-ind', 'inv-ind-val', eco.investments.industry);
    setSlider('inv-def', 'inv-def-val', eco.investments.defense);

    renderResearchTab(country);
  };

  document.getElementById('claim-country-btn')!.addEventListener('click', () => {
    if (!selectedCountry) return;
    playerCountryIso = selectedCountry.iso;
    worldEngine.setPlayerCountry(playerCountryIso);
    const badge = document.getElementById('player-nation-badge')!;
    badge.textContent = `Governo: ${selectedCountry.name}`;
    badge.classList.remove('hidden');
    updateCountryPanel(selectedCountry);
    showToast(`Agora você governa ${selectedCountry.name}!`);
  });

  // Abas do painel
  document.querySelectorAll<HTMLButtonElement>('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.tab-content').forEach((c) => c.classList.add('hidden'));
      document.getElementById(`tab-${btn.dataset.tab}`)!.classList.remove('hidden');
    });
  });

  // Alteração de modelos e investimentos
  ecoSelect.addEventListener('change', () => {
    if (!selectedCountry) return;
    economyEngine.setEconomicModel(selectedCountry, ecoSelect.value as EconomicModel);
    updateCountryPanel(selectedCountry);
  });

  socSelect.addEventListener('change', () => {
    if (!selectedCountry) return;
    economyEngine.setSocialModel(selectedCountry, socSelect.value as SocialModel);
    updateCountryPanel(selectedCountry);
  });

  const bindInvestmentSlider = (sliderId: string, valId: string, focus: InvestmentFocus) => {
    const el = document.getElementById(sliderId) as HTMLInputElement;
    el.addEventListener('input', () => {
      if (!selectedCountry) return;
      const v = Number(el.value);
      document.getElementById(valId)!.textContent = String(v);
      economyEngine.setInvestment(selectedCountry, focus, v);
    });
  };
  bindInvestmentSlider('inv-inf', 'inv-inf-val', 'infrastructure');
  bindInvestmentSlider('inv-soc', 'inv-soc-val', 'social');
  bindInvestmentSlider('inv-ind', 'inv-ind-val', 'industry');
  bindInvestmentSlider('inv-def', 'inv-def-val', 'defense');

  const canvas = document.getElementById('world-canvas') as HTMLCanvasElement;
  const mapEngine = new MapEngine(canvas, countryEngine, settings, updateCountryPanel);

  const dateEl = document.getElementById('game-date')!;
  const worldEngine = new WorldEngine(countryEngine, settings, (formattedDate, notifications) => {
    dateEl.textContent = formattedDate;
    if (notifications.length > 0) showToast(notifications[0]);
    if (selectedCountry) updateCountryPanel(selectedCountry);
  });
  worldEngine.start();

  document.querySelectorAll<HTMLButtonElement>('.speed-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      settings.speed = Number(btn.dataset.speed);
      document.querySelectorAll('.speed-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  const toggleBallsBtn = document.getElementById('toggle-balls-btn')!;
  const cfgBalls = document.getElementById('cfg-balls') as HTMLInputElement;
  const syncBallsMode = (enabled: boolean) => {
    settings.countryballsMode = enabled;
    cfgBalls.checked = enabled;
    toggleBallsBtn.textContent = enabled ? 'Modo: Countryballs' : 'Modo: Territórios';
  };
  toggleBallsBtn.addEventListener('click', () => syncBallsMode(!settings.countryballsMode));
  cfgBalls.addEventListener('change', () => syncBallsMode(cfgBalls.checked));

  document.getElementById('zoom-in-btn')!.addEventListener('click', () =>
    mapEngine.zoomAt(window.innerWidth / 2, window.innerHeight / 2, 1.2)
  );
  document.getElementById('zoom-out-btn')!.addEventListener('click', () =>
    mapEngine.zoomAt(window.innerWidth / 2, window.innerHeight / 2, 0.8)
  );
  document.getElementById('close-panel-btn')!.addEventListener('click', () => updateCountryPanel(null));

  const settingsModal = document.getElementById('settings-modal')!;
  document.getElementById('settings-btn')!.addEventListener('click', () => settingsModal.classList.remove('hidden'));
  document.getElementById('close-settings-btn')!.addEventListener('click', () => settingsModal.classList.add('hidden'));

  (document.getElementById('cfg-sens') as HTMLInputElement).addEventListener('input', (e) => {
    settings.sensitivity = Number((e.target as HTMLInputElement).value);
  });
  (document.getElementById('cfg-ui') as HTMLInputElement).addEventListener('input', (e) => {
    document.body.style.zoom = (e.target as HTMLInputElement).value;
  });
}

bootstrap();
    
