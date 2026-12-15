import { CountryEngine } from './CountryEngine';
import { GameSettings } from '../types/world';

export class WorldEngine {
  private currentDate = new Date(2026, 0, 1); // Início: 01/01/2026
  private accumulatorMs = 0;
  private lastFrameTime = 0;
  private running = false;

  constructor(
    private countryEngine: CountryEngine,
    private settings: GameSettings,
    private onDayPassed: (formattedDate: string) => void
  ) {}

  public start(): void {
    if (this.running) return;
    this.running = true;
    this.lastFrameTime = performance.now();
    requestAnimationFrame((now) => this.loop(now));
  }

  private loop(now: number): void {
    if (!this.running) return;
    const deltaMs = now - this.lastFrameTime;
    this.lastFrameTime = now;

    if (this.settings.speed > 0) {
      this.accumulatorMs += deltaMs * this.settings.speed;

      // Regra oficial: 1000ms (1 segundo) = 1 dia dentro do jogo
      while (this.accumulatorMs >= 1000) {
        this.accumulatorMs -= 1000;
        this.advanceOneDay();
      }
    }

    requestAnimationFrame((next) => this.loop(next));
  }

  private advanceOneDay(): void {
    this.currentDate.setDate(this.currentDate.getDate() + 1);
    this.countryEngine.simulateDailyTick();
    this.onDayPassed(this.getFormattedDate());
  }

  public getFormattedDate(): string {
    const d = String(this.currentDate.getDate()).padStart(2, '0');
    const m = String(this.currentDate.getMonth() + 1).padStart(2, '0');
    const y = this.currentDate.getFullYear();
    return `${d}/${m}/${y}`;
  }
}
