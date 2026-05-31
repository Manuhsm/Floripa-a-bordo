import { useSyncExternalStore } from "react";
import type { RouteSuggestion } from "./mock-data";

interface AppState {
  user: { name: string; email: string } | null;
  favorites: string[];
  activeRoute: RouteSuggestion | null;
}

const KEY = "floripa-abordo-state";
let state: AppState = load();
const listeners = new Set<() => void>();

function load(): AppState {
  if (typeof window === "undefined") return { user: null, favorites: [], activeRoute: null };
  try { return JSON.parse(localStorage.getItem(KEY) || "") || { user: null, favorites: [], activeRoute: null }; }
  catch { return { user: null, favorites: [], activeRoute: null }; }
}

function persist() {
  if (typeof window !== "undefined") localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}

export const store = {
  get: () => state,
  subscribe: (l: () => void) => { listeners.add(l); return () => listeners.delete(l); },
  login: (name: string, email: string) => { state = { ...state, user: { name, email } }; persist(); },
  logout: () => { state = { ...state, user: null }; persist(); },
  toggleFav: (id: string) => {
    const has = state.favorites.includes(id);
    state = { ...state, favorites: has ? state.favorites.filter((x) => x !== id) : [...state.favorites, id] };
    persist();
  },
  setRoute: (r: RouteSuggestion | null) => { state = { ...state, activeRoute: r }; persist(); },
};

export function useApp() {
  return useSyncExternalStore(store.subscribe, store.get, () => ({ user: null, favorites: [], activeRoute: null }));
}
