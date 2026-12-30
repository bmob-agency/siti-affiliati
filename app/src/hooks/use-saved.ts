import config from '@/lib/config';
import { useSyncExternalStore } from 'react';

const KEY = `${config.storagePrefix}:salvati`;
const listeners = new Set<() => void>();

function read(): number[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(value)
      ? value.filter((id): id is number => typeof id === 'number')
      : [];
  } catch {
    return [];
  }
}

let saved = read();
const emit = () => listeners.forEach((fn) => fn());

window.addEventListener('storage', (event) => {
  if (event.key === KEY || event.key === null) {
    saved = read();
    emit();
  }
});

export function toggleSaved(id: number) {
  saved = saved.includes(id) ? saved.filter((x) => x !== id) : [id, ...saved];
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {
    // Navigazione privata o memoria piena: resta valido per questa visita.
  }
  emit();
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export const useSaved = () => useSyncExternalStore(subscribe, () => saved, () => saved);
