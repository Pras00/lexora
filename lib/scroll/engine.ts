import type Lenis from 'lenis';
import { clamp } from './math';

export type StageSurface = 'light' | 'dark';

export type ChoreographyResult = Record<string, string>;

export interface StageConfig {
  id: string;
  element: HTMLElement;
  surface: StageSurface;
  /** Optional dynamic surface resolver for mid-stage takeovers or portals. */
  surfaceResolver?: (progress: number) => StageSurface;
  /** Damping factor for smooth interpolation (default 22 when paired with Lenis). */
  damping?: number;
  /** Pure choreography function mapping damped progress (0..1) to CSS custom property pairs. */
  choreography: (progress: number) => ChoreographyResult;
  /** Optional discrete callback for beat/step changes. */
  onProgress?: (progress: number) => void;
}

export interface ActiveStageState {
  id: string;
  surface: StageSurface;
  scrolled: boolean;
  pageProgress: number;
}

interface InternalStage extends StageConfig {
  target: number;
  current: number;
  initialized: boolean;
  lastValues: Record<string, string>;
  rectTop: number;
  rectBottom: number;
  rectHeight: number;
}

type PolarityListener = (state: ActiveStageState) => void;

class ScrollEngine {
  private stages = new Map<string, InternalStage>();
  private polarityListeners = new Set<PolarityListener>();
  private lenisInstance: Lenis | null = null;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private listening = false;
  private activeState: ActiveStageState = {
    id: 'opening',
    surface: 'light',
    scrolled: false,
    pageProgress: 0,
  };

  setLenis(lenis: Lenis | null) {
    this.lenisInstance = lenis;
  }

  notifyScroll() {
    this.schedule();
  }

  private handleScroll = () => {
    this.schedule();
  };

  private handleResize = () => {
    this.schedule();
  };

  private attachListeners() {
    if (this.listening || typeof window === 'undefined') return;
    window.addEventListener('scroll', this.handleScroll, { passive: true });
    window.addEventListener('resize', this.handleResize, { passive: true });
    this.listening = true;
  }

  private detachListeners() {
    if (!this.listening || typeof window === 'undefined') return;
    window.removeEventListener('scroll', this.handleScroll);
    window.removeEventListener('resize', this.handleResize);
    this.listening = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  register(config: StageConfig): () => void {
    const stage: InternalStage = {
      ...config,
      target: 0,
      current: 0,
      initialized: false,
      lastValues: {},
      rectTop: 0,
      rectBottom: 0,
      rectHeight: 1,
    };

    this.stages.set(config.id, stage);
    this.attachListeners();
    this.schedule();

    return () => {
      this.stages.delete(config.id);
      if (this.stages.size === 0) {
        this.detachListeners();
      }
    };
  }

  subscribePolarity(listener: PolarityListener): () => void {
    this.polarityListeners.add(listener);
    listener(this.activeState);
    return () => {
      this.polarityListeners.delete(listener);
    };
  }

  scrollToStage(id: string, targetProgress = 0) {
    const stage = this.stages.get(id);
    if (!stage || typeof window === 'undefined') return;
    const rect = stage.element.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const travel = Math.max(0, rect.height - window.innerHeight);
    const destY = docTop + travel * clamp(targetProgress, 0, 1);

    if (this.lenisInstance) {
      this.lenisInstance.scrollTo(destY, { duration: 1.35 });
    } else {
      window.scrollTo({ top: destY, behavior: 'smooth' });
    }
  }

  private schedule() {
    if (this.rafId !== null || typeof window === 'undefined') return;
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.rafId = null;
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTimestamp) / 1000));
    this.lastTimestamp = now;

    const vh = window.innerHeight || 1;
    const scrollY = window.scrollY || 0;
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - vh
    );
    const rawPageProgress = clamp(scrollY / maxScroll, 0, 1);
    const quantizedPageProgress = Math.round(rawPageProgress * 100) / 100;

    // 1. READ PHASE — batch all DOM geometry reads together
    this.stages.forEach((stage) => {
      const rect = stage.element.getBoundingClientRect();
      stage.rectTop = rect.top;
      stage.rectBottom = rect.bottom;
      stage.rectHeight = rect.height;

      const travel = Math.max(1, rect.height - vh);
      stage.target = clamp(-rect.top / travel, 0, 1);
    });

    // 2. DAMP & WRITE PHASE
    let stillMoving = false;
    let nextActiveId = this.activeState.id;
    let nextSurface: StageSurface = this.activeState.surface;
    let foundActive = false;

    const navProbeY = 52;
    // When Lenis smooths wheel ticks, use crisp responsive tracking so motion feels immediate & liquid
    const defaultDamping = this.lenisInstance ? 24 : 15;

    this.stages.forEach((stage) => {
      const damping = stage.damping ?? defaultDamping;
      if (!stage.initialized) {
        stage.current = stage.target;
        stage.initialized = true;
      } else {
        const delta = stage.target - stage.current;
        if (Math.abs(delta) < 0.0003) {
          stage.current = stage.target;
        } else {
          const alpha = 1 - Math.exp(-damping * dt);
          stage.current += delta * alpha;
          stillMoving = true;
        }
      }

      const vars = stage.choreography(stage.current);
      const style = stage.element.style;
      for (const key in vars) {
        const val = vars[key];
        if (stage.lastValues[key] !== val) {
          style.setProperty(key, val);
          stage.lastValues[key] = val;
        }
      }

      if (stage.onProgress) {
        stage.onProgress(stage.current);
      }

      if (stage.rectTop <= navProbeY && stage.rectBottom > navProbeY) {
        nextActiveId = stage.id;
        foundActive = true;
        nextSurface = stage.surfaceResolver
          ? stage.surfaceResolver(stage.current)
          : stage.surface;
      }
    });

    const nextScrolled = scrollY > 18;
    if (
      (foundActive &&
        (nextActiveId !== this.activeState.id ||
          nextSurface !== this.activeState.surface)) ||
      nextScrolled !== this.activeState.scrolled ||
      Math.abs(quantizedPageProgress - this.activeState.pageProgress) >= 0.02
    ) {
      this.activeState = {
        id: foundActive ? nextActiveId : this.activeState.id,
        surface: foundActive ? nextSurface : this.activeState.surface,
        scrolled: nextScrolled,
        pageProgress: quantizedPageProgress,
      };
      this.polarityListeners.forEach((fn) => fn(this.activeState));
    }

    if (stillMoving) {
      this.rafId = requestAnimationFrame(this.tick);
    }
  };
}

export const scrollEngine = new ScrollEngine();
