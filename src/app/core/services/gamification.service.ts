import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import confetti from 'canvas-confetti';

@Injectable({
  providedIn: 'root'
})
export class GamificationService {
  private isBrowser: boolean;
  private audioContext: AudioContext | null = null;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  /**
   * Triggers a premium confetti explosion effect.
   */
  triggerConfetti() {
    if (!this.isBrowser) return;
    
    const count = 200;
    const defaults = {
      origin: { y: 0.7 },
      zIndex: 10000,
      colors: ['#f59e0b', '#10b981', '#6366f1', '#ec4899', '#3b82f6']
    };

    function fire(particleRatio: number, opts: any) {
      confetti(Object.assign({}, defaults, opts, {
        particleCount: Math.floor(count * particleRatio)
      }));
    }

    fire(0.25, { spread: 26, startVelocity: 55 });
    fire(0.2, { spread: 60 });
    fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
    fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
    fire(0.1, { spread: 120, startVelocity: 45 });
  }

  /**
   * Plays a subtle, satisfying "pop/ding" success sound using the Web Audio API without needing external files.
   */
  playSuccessSound() {
    if (!this.isBrowser) return;

    try {
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      // Resume if suspended (browser autoplay policies)
      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume();
      }

      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.type = 'sine';
      
      // Satisfying ding frequencies (perfect fifth)
      oscillator.frequency.setValueAtTime(523.25, this.audioContext.currentTime); // C5
      oscillator.frequency.exponentialRampToValueAtTime(880, this.audioContext.currentTime + 0.1); // A5

      // Volume envelope for a soft "pop"
      gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.3, this.audioContext.currentTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + 0.5);
      
    } catch (e) {
      console.warn('Audio API not supported or blocked', e);
    }
  }

  /**
   * Plays a professional, dual-tone "alert" for the admin dashboard.
   */
  async playAdminNotificationSound() {
    if (!this.isBrowser) return;

    try {
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      if (this.audioContext.state === 'suspended') await this.audioContext.resume();

      const now = this.audioContext.currentTime;
      
      // Tone 1: High alert
      this.createSineWave(880, 0.2, now, 0.1); // A5
      // Tone 2: Slight harmony offset
      this.createSineWave(783.99, 0.15, now + 0.1, 0.15); // G5

    } catch (e) {
      console.warn('Admin Audio error', e);
    }
  }

  /**
   * Plays a soft, melodic "ambient ping" for the client storefront.
   */
  async playClientNotificationSound() {
    if (!this.isBrowser) return;

    try {
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      if (this.audioContext.state === 'suspended') await this.audioContext.resume();

      const now = this.audioContext.currentTime;
      
      // Melodic pop: E5 into G5
      this.createSineWave(659.25, 0.15, now, 0.05); // E5
      this.createSineWave(783.99, 0.2, now + 0.05, 0.3); // G5

    } catch (e) {
      console.warn('Client Audio error', e);
    }
  }

  /**
   * Tono ascendente brillante para toasts estándar de éxito.
   */
  playToastSuccessSound() {
    if (!this.isBrowser) return;
    const now = this.getNow();
    this.createSineWave(523.25, 0.2, now, 0.1); // C5
    this.createSineWave(659.25, 0.2, now + 0.05, 0.2); // E5
  }

  /**
   * Tono descendente y grave para errores críticos.
   */
  playToastErrorSound() {
    if (!this.isBrowser) return;
    const now = this.getNow();
    this.createSineWave(261.63, 0.25, now, 0.15); // C4
    this.createSineWave(196.00, 0.25, now + 0.1, 0.3); // G3
  }

  /**
   * Doble tono de advertencia (neutral/atención).
   */
  playToastWarningSound() {
    if (!this.isBrowser) return;
    const now = this.getNow();
    this.createSineWave(440, 0.2, now, 0.08); // A4
    this.createSineWave(440, 0.2, now + 0.12, 0.08); // A4
  }

  /**
   * Ping sutil para información general.
   */
  playToastInfoSound() {
    if (!this.isBrowser) return;
    const now = this.getNow();
    this.createSineWave(587.33, 0.15, now, 0.2); // D5
  }

  private getNow(): number {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
    return this.audioContext.currentTime;
  }

  private createSineWave(freq: number, volume: number, startTime: number, duration: number) {
    if (!this.audioContext) return;
    
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.audioContext.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  /**
   * Triggers both confetti and the success sound for a complete celebration.
   */
  celebrate() {
    this.playSuccessSound();
    this.triggerConfetti();
  }
}
