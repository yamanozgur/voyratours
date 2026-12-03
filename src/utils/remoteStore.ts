/**
 * Client for the PHP admin API (public/api/index.php). When the API does not answer
 * (e.g. GitHub Pages or local preview) the site stays in static mode and the admin
 * panel only saves in the browser.
 */
export type StoreKey = 'tours' | 'destinations' | 'hero';

const API = './api/index.php';
let enabled = false;
const revs: Record<StoreKey, number> = { tours: 0, destinations: 0, hero: 0 };
let queue: Promise<unknown> = Promise.resolve();

export const isServerMode = () => enabled;

async function call(action: string, body?: unknown): Promise<any> {
  const res = await fetch(`${API}?action=${action}`, {
    method: body === undefined ? 'GET' : 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json', 'X-Voyra': '1' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.ok) throw new Error(data?.error || `Sunucu hatası (${res.status})`);
  return data;
}

export async function loadRemoteData(): Promise<Record<StoreKey, any[] | null> | null> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 6000);
  try {
    const res = await fetch(`${API}?action=data`, { cache: 'no-store', signal: abort.signal });
    const data = await res.json();
    if (!res.ok || data?.ok !== true || !data.revs) return null;
    enabled = true;
    Object.assign(revs, data.revs);
    return data;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export const remoteLogin = (password: string) => call('login', { password });
export const remoteLogout = () => call('logout', {});
export const remoteLoggedIn = async () => !!(await call('me')).loggedIn;

/** Saves run one after another; the server rejects a save made on top of stale data. */
export function remoteSave(key: StoreKey, value: unknown[] | null, onSaved: (stored: any) => void) {
  queue = queue.then(async () => {
    try {
      const data = await call('save', { key, value, baseRev: revs[key] });
      revs[key] = data.rev;
      onSaved(data.value);
    } catch (err: any) {
      console.error(err);
      alert(`DİKKAT: Değişiklik sunucuya kaydedilemedi.\n${err.message}`);
    }
  });
}
