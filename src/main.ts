import { CountryEngine } from './engines/CountryEngine';
import { WorldEngine } from './engines/WorldEngine';
import { MapEngine } from './engines/MapEngine';
import { PwaEngine } from './engines/PwaEngine';
import { Country, GameSettings } from './types/world';

async function bootstrap() {
  const settings: GameSettings = {
    volume: 80,
    sensitivity: 1.0,
    countryballsMode: false,
    speed: 1,
    uiScale: 1.0
  };

  let selectedCountry: Country | null = null;

  // 1. Inicializa PWA Engine
  const pwaEngine = new PwaEngine();
  const installBtn = document.getElementById('install-pwa-btn')!;
  pwaEngine.init((available) => {
    installBtn.classList.toggle('hidden', !available);
  });
  installBtn.addEventListener('click', () => pwaEngine.promptInstall());

  // 2. Carrega os 197 países
  const countryEngine = new CountryEngine();
  await countryEngine.loadCountries();
  document.getElementById('country-count')!.textContent = `${countryEngine.getAll().length} Nações`;

  // 3. Atualiza painel do país selecionado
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

    const ind = country.indicators;
    document.getElementById('ind-gdp')!.textContent = `$${ind.gdp.toFixed(1)}B`;
    document.getElementById('ind-gdppc')!.textContent = `$${ind.gdpPerCapita.toLocaleString('pt-BR')}`;
    document.getElementById('ind-growth')!.textContent = `${ind.growthRate.toFixed(1)}%`;
    document.getElementById('ind-freedom')!.textContent = `${Math.round(ind.politicalFreedom)}/100`;
    document.getElementById('ind-military')!.textContent = ind.militaryCapacity.toLocaleString('pt-BR');
    document.getElementById('ind-pop')!.textContent = `${ind.population.toFixed(1)}M`;
    document.getElementById('ind-stability')!.textContent = `${ind.stability.toFixed(1)}%`;
  };

  // 4. Inicializa Mapa Interativo
  const canvas = document.getElementById('world-canvas') as HTMLCanvasElement;
  const mapEngine = new MapEngine(canvas, countryEngine, settings, updateCountryPanel);

  // 5. Inicializa Relógio Mundial (1s = 1 dia)
  const dateEl = document.getElementById('game-date')!;
  const worldEngine = new WorldEngine(countryEngine, settings, (formattedDate) => {
    dateEl.textContent = formattedDate;
    if (selectedCountry) updateCountryPanel(selectedCountry);
  });
  worldEngine.start();

  // Controles de velocidade
  document.querySelectorAll<HTMLButtonElement>('.speed-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      settings.speed = Number(btn.dataset.speed);
      document.querySelectorAll('.speed-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Alternar Modo Countryballs
  const toggleBallsBtn = document.getElementById('toggle-balls-btn')!;
  const cfgBalls = document.getElementById('cfg-balls') as HTMLInputElement;
  const syncBallsMode = (enabled: boolean) => {
    settings.countryballsMode = enabled;
    cfgBalls.checked = enabled;
    toggleBallsBtn.textContent = enabled ? 'Modo: Countryballs' : 'Modo: Territórios';
  };
  toggleBallsBtn.addEventListener('click', () => syncBallsMode(!settings.countryballsMode));
  cfgBalls.addEventListener('change', () => syncBallsMode(cfgBalls.checked));

  // Zoom e Painéis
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
