import { Country, GameSettings } from '../types/world';
import { CountryEngine } from './CountryEngine';

export class MapEngine {
  private ctx: CanvasRenderingContext2D;
  private offsetX = 0;
  private offsetY = 0;
  private scale = 0.65;
  private isDragging = false;
  private dragMoved = false;
  private lastPointer = { x: 0, y: 0 };
  private selectedIso: string | null = null;

  constructor(
    private canvas: HTMLCanvasElement,
    private countryEngine: CountryEngine,
    private settings: GameSettings,
    private onSelectCountry: (country: Country | null) => void
  ) {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D não suportado.');
    this.ctx = context;

    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.bindInputEvents();
    this.startRenderLoop();
  }

  private resize(): void {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private bindInputEvents(): void {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.lastPointer = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) this.dragMoved = true;

      this.offsetX += dx * this.settings.sensitivity;
      this.offsetY += dy * this.settings.sensitivity;
      this.lastPointer = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointerup', (e) => {
      if (this.isDragging && !this.dragMoved) {
        this.handleMapClick(e.clientX, e.clientY);
      }
      this.isDragging = false;
    });

    this.canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const zoomFactor = e.deltaY < 0 ? 1.12 : 0.89;
        this.zoomAt(e.clientX, e.clientY, zoomFactor);
      },
      { passive: false }
    );
  }

  public zoomAt(screenX: number, screenY: number, factor: number): void {
    const newScale = Math.max(0.35, Math.min(4.5, this.scale * factor));
    const worldX = (screenX - this.offsetX) / this.scale;
    const worldY = (screenY - this.offsetY) / this.scale;

    this.scale = newScale;
    this.offsetX = screenX - worldX * this.scale;
    this.offsetY = screenY - worldY * this.scale;
  }

  private handleMapClick(screenX: number, screenY: number): void {
    const worldX = (screenX - this.offsetX) / this.scale;
    const worldY = (screenY - this.offsetY) / this.scale;

    const countries = this.countryEngine.getAll();
    let hit: Country | null = null;

    for (let i = countries.length - 1; i >= 0; i--) {
      const country = countries[i];
      for (const poly of country.territories) {
        if (this.pointInPolygon([worldX, worldY], poly.points)) {
          hit = country;
          break;
        }
      }
      if (hit) break;
    }

    this.selectedIso = hit ? hit.iso : null;
    this.onSelectCountry(hit);
  }

  private pointInPolygon(point: [number, number], vs: [number, number][]): boolean {
    const [x, y] = point;
    let inside = false;
    for (let i = 0, j = vs.length - 1; i < vs.length; j = i++) {
      const [xi, yi] = vs[i];
      const [xj, yj] = vs[j];
      const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 0.00001) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  private startRenderLoop(): void {
    const render = () => {
      this.draw();
      requestAnimationFrame(render);
    };
    requestAnimationFrame(render);
  }

  private draw(): void {
    const { ctx } = this;
    const w = window.innerWidth;
    const h = window.innerHeight;

    // Oceano minimalista
    ctx.fillStyle = '#09111e';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(this.offsetX, this.offsetY);
    ctx.scale(this.scale, this.scale);

    // Grade sutil do mapa mundial
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
    ctx.lineWidth = 1 / this.scale;
    for (let gx = 0; gx <= 2000; gx += 100) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, 1000);
      ctx.stroke();
    }
    for (let gy = 0; gy <= 1000; gy += 100) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(2000, gy);
      ctx.stroke();
    }

    const countries = this.countryEngine.getAll();

    // 1. Renderiza territórios e fronteiras
    for (const country of countries) {
      const isSelected = country.iso === this.selectedIso;

      for (const poly of country.territories) {
        if (poly.points.length === 0) continue;
        ctx.beginPath();
        ctx.moveTo(poly.points[0][0], poly.points[0][1]);
        for (let i = 1; i < poly.points.length; i++) {
          ctx.lineTo(poly.points[i][0], poly.points[i][1]);
        }
        ctx.closePath();

        ctx.fillStyle = country.color;
        ctx.fill();

        ctx.strokeStyle = isSelected ? '#ffffff' : '#0f172a';
        ctx.lineWidth = (isSelected ? 3 : 1.2) / this.scale;
        ctx.stroke();
      }
    }

    // 2. Renderiza Countryballs (se ativado nas configurações)
    if (this.settings.countryballsMode) {
      for (const country of countries) {
        this.drawCountryball(country, country.iso === this.selectedIso);
      }
    }

    ctx.restore();
  }

  private drawCountryball(country: Country, isSelected: boolean): void {
    const { ctx } = this;
    const [cx, cy] = country.capitalPos;
    const radius = isSelected ? 15 : 11;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();

    // Listras com as cores da bandeira
    const stripeH = (radius * 2) / country.flagColors.length;
    country.flagColors.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(cx - radius, cy - radius + i * stripeH, radius * 2, stripeH + 0.5);
    });
    ctx.restore();

    // Contorno da bolinha
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = isSelected ? '#facc15' : '#090d16';
    ctx.lineWidth = isSelected ? 2.5 : 1.5;
    ctx.stroke();

    // Olhos clássicos de Countryball
    const eyeOffsetX = radius * 0.34;
    const eyeOffsetY = -radius * 0.1;
    const eyeRadius = radius * 0.24;

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - eyeOffsetX, cy + eyeOffsetY, eyeRadius, 0, Math.PI * 2);
    ctx.arc(cx + eyeOffsetX, cy + eyeOffsetY, eyeRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}
