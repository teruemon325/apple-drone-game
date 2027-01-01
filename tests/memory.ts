export function memory(): Storage {
  const keys = new Map<string, string>();
  return {
    get length() { return keys.size; },
    key: i => [...keys.keys()][i] ?? null,
    clear: () => keys.clear(),
    getItem: k => keys.get(k) ?? null,
    setItem: (k, value) => { keys.set(k, value); },
    removeItem: k => { keys.delete(k); },
  };
}
