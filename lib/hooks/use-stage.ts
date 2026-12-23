'use client';

import { useEffect, useRef } from 'react';
import {
  scrollEngine,
  type ChoreographyResult,
  type StageSurface,
} from '@/lib/scroll/engine';

interface UseStageOptions {
  id: string;
  surface: StageSurface;
  surfaceResolver?: (progress: number) => StageSurface;
  damping?: number;
  choreography: (progress: number) => ChoreographyResult;
  onProgress?: (progress: number) => void;
}

export function useStage<T extends HTMLElement = HTMLElement>({
  id,
  surface,
  surfaceResolver,
  damping,
  choreography,
  onProgress,
}: UseStageOptions) {
  const ref = useRef<T | null>(null);
  const choreographyRef = useRef(choreography);
  const onProgressRef = useRef(onProgress);
  const surfaceResolverRef = useRef(surfaceResolver);

  useEffect(() => {
    choreographyRef.current = choreography;
    onProgressRef.current = onProgress;
    surfaceResolverRef.current = surfaceResolver;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    return scrollEngine.register({
      id,
      element: el,
      surface,
      surfaceResolver: surfaceResolver
        ? (p) => surfaceResolverRef.current?.(p) ?? surface
        : undefined,
      damping,
      choreography: (p) => choreographyRef.current(p),
      onProgress: (p) => onProgressRef.current?.(p),
    });
  }, [id, surface, damping, surfaceResolver]);

  return ref;
}
