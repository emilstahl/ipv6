import { useSyncExternalStore } from 'react';

export type Consent = 'granted' | 'denied' | 'ask';

const storageKey = 'address-check-consent';
const listeners = new Set<() => void>();
let choice: Consent | undefined;

function readConsent(): Consent {
  if (navigator.doNotTrack !== '1') return 'granted';
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored === 'granted' || stored === 'denied') return stored;
  } catch {
    // Storage can be blocked. Ask again on the next page load.
  }
  return 'ask';
}

export function getConsent() {
  return (choice ??= readConsent());
}

export function setConsent(value: 'granted' | 'denied', { remember = true } = {}) {
  choice = value;
  if (remember) {
    try {
      localStorage.setItem(storageKey, value);
    } catch {
      // The choice still applies to this page.
    }
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Unknown while rendering on the server, so nothing is looked up before the browser has been asked.
export default function useConsent() {
  return useSyncExternalStore(subscribe, getConsent, () => undefined);
}
