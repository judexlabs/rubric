'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const CLICK_LOCK_MS = 650;

function normalizeSectionHash(raw: string | undefined): string {
  if (raw === undefined) {
    return '';
  }
  return raw.startsWith('#') ? raw.slice(1) : raw;
}

export interface ActiveSectionState {
  readonly activeId: string;
  readonly selectSection: (id: string) => void;
}

export function useActiveSection(
  sectionIds: readonly string[],
  externalHash?: string,
): ActiveSectionState {
  const sectionIdsKey = sectionIds.join('\0');
  const [activeId, setActiveId] = useState<string>(() => sectionIds[0] ?? '');
  const lockUntilRef = useRef(0);

  useEffect(() => {
    const orderedIds = sectionIdsKey.length > 0 ? sectionIdsKey.split('\0') : [];
    const normalized = normalizeSectionHash(externalHash);
    if (normalized.length > 0 && orderedIds.includes(normalized)) {
      setActiveId(normalized);
    }
  }, [externalHash, sectionIdsKey]);

  useEffect(() => {
    if (typeof window === 'undefined' || sectionIdsKey.length === 0) {
      return;
    }
    const orderedIds = sectionIdsKey.split('\0');
    const syncFromHash = (): void => {
      const normalized = normalizeSectionHash(window.location.hash);
      if (normalized.length > 0 && orderedIds.includes(normalized)) {
        setActiveId(normalized);
      }
    };

    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
    };
  }, [sectionIdsKey]);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof document === 'undefined' ||
      sectionIdsKey.length === 0
    ) {
      return;
    }

    const orderedIds = sectionIdsKey.split('\0');
    const firstId = orderedIds[0];
    const lastId = orderedIds[orderedIds.length - 1];
    const intersectingIds = new Set<string>();

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver === 'function') {
      const targets = orderedIds
        .map((id) => document.getElementById(id))
        .filter((element): element is HTMLElement => element !== null);

      if (targets.length > 0) {
        observer = new IntersectionObserver(
          (records) => {
            if (Date.now() < lockUntilRef.current) {
              return;
            }
            for (const record of records) {
              const id = record.target.id;
              if (id.length === 0) {
                continue;
              }
              if (record.isIntersecting) {
                intersectingIds.add(id);
              } else {
                intersectingIds.delete(id);
              }
            }
            const firstVisible = orderedIds.find((id) => intersectingIds.has(id));
            if (firstVisible !== undefined) {
              setActiveId(firstVisible);
            }
          },
          { rootMargin: '-80px 0px -65% 0px', threshold: 0 },
        );

        for (const target of targets) {
          observer.observe(target);
        }
      }
    }

    const handleScroll = (): void => {
      if (Date.now() < lockUntilRef.current) {
        return;
      }
      if (window.scrollY <= 16 && firstId !== undefined) {
        setActiveId(firstId);
        return;
      }
      const docHeight = document.documentElement.scrollHeight;
      if (
        lastId !== undefined &&
        docHeight > window.innerHeight + 32 &&
        window.innerHeight + window.scrollY >= docHeight - 24
      ) {
        setActiveId(lastId);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [sectionIdsKey]);

  const selectSection = useCallback(
    (id: string): void => {
      const orderedIds = sectionIdsKey.length > 0 ? sectionIdsKey.split('\0') : [];
      if (!orderedIds.includes(id)) {
        return;
      }
      lockUntilRef.current = Date.now() + CLICK_LOCK_MS;
      setActiveId(id);
    },
    [sectionIdsKey],
  );

  return { activeId, selectSection };
}
