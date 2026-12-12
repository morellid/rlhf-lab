// Only browser storage; never sends state over the network.
export function createLocalState(getStorage = () => globalThis.localStorage) {
  const memory = new Map();
  return {
    read(key, fallback) {
      try {
        const raw = memory.has(key) ? memory.get(key) : getStorage()?.getItem('rlhf-'+key);
        return raw == null ? fallback : JSON.parse(raw) ?? fallback;
      } catch {
        return fallback;
      }
    },
    write(key, value) {
      try {
        const raw = JSON.stringify(value);
        if (typeof raw !== 'string') return false;
        memory.set(key,raw);
        const storage = getStorage();
        if (!storage) return false;
        storage.setItem('rlhf-'+key,raw);
        return true;
      } catch {
        return false;
      }
    }
  };
}
export function normalizeLabValues(controls, saved) {
  return Object.fromEntries(controls.map(c=>{
    const v=saved?.[c.key];
    const valid=c.options ? c.options.some(([key])=>key===v) :
      typeof v==='number' && Number.isFinite(v) && v>=c.min && v<=c.max &&
      Math.abs((v-c.min)/c.step-Math.round((v-c.min)/c.step))<1e-8;
    return [c.key,valid?v:c.value];
  }));
}
