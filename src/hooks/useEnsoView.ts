import { useSyncExternalStore } from 'react';
import {
  readEnsoViewFromUrl,
  writeEnsoViewToUrl,
  type EnsoViewId,
} from '../lib/ensoViews';

let currentView: EnsoViewId | null = typeof window === 'undefined' ? null : readEnsoViewFromUrl();
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): EnsoViewId | null {
  return currentView;
}

function setView(view: EnsoViewId | null, mode: 'push' | 'replace' = 'push'): void {
  if (currentView === view) return;
  currentView = view;
  writeEnsoViewToUrl(view, mode);
  emit();
}

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    currentView = readEnsoViewFromUrl();
    emit();
  });
}

export function openEnsoView(view: EnsoViewId): void {
  setView(view);
}

export function closeEnsoView(): void {
  setView(null);
}

export function useEnsoView(): {
  view: EnsoViewId | null;
  openView: (view: EnsoViewId) => void;
  closeView: () => void;
} {
  const view = useSyncExternalStore(subscribe, getSnapshot, () => null);
  return { view, openView: openEnsoView, closeView: closeEnsoView };
}
