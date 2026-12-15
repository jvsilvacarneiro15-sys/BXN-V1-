export class PwaEngine {
  private deferredPrompt: any = null;

  public init(onInstallAvailable: (available: boolean) => void): void {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch((err) => {
          console.error('[PWA Engine] Falha ao registrar Service Worker:', err);
        });
      });
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
      onInstallAvailable(true);
    });

    window.addEventListener('appinstalled', () => {
      this.deferredPrompt = null;
      onInstallAvailable(false);
    });
  }

  public async promptInstall(): Promise<boolean> {
    if (!this.deferredPrompt) return false;
    this.deferredPrompt.prompt();
    const choice = await this.deferredPrompt.userChoice;
    this.deferredPrompt = null;
    return choice.outcome === 'accepted';
  }
}
