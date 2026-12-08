import api from '../services/api';

// Shared bookmark state so every card doesn't fetch /api/bookmarks on its own.
let ids = new Set();
let loaded = false;
let inflight = null;
const listeners = new Set();

const notify = () => listeners.forEach((fn) => fn());

export const bookmarkStore = {
  has: (id) => ids.has(String(id)),
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  load(force = false) {
    if (!api.getAuthToken()) return Promise.resolve();
    if (loaded && !force) return Promise.resolve();
    if (inflight) return inflight;
    inflight = api
      .getBookmarks()
      .then((res) => {
        ids = new Set((res.bookmarks || []).map((b) => String(b.id)));
        loaded = true;
        notify();
      })
      .catch(() => {})
      .finally(() => {
        inflight = null;
      });
    return inflight;
  },
  async toggle(id) {
    const key = String(id);
    const was = ids.has(key);
    // optimistic
    was ? ids.delete(key) : ids.add(key);
    notify();
    try {
      if (was) await api.unbookmarkArticle(id);
      else await api.bookmarkArticle(id);
      return !was;
    } catch (err) {
      was ? ids.add(key) : ids.delete(key);
      notify();
      throw err;
    }
  },
  reset() {
    ids = new Set();
    loaded = false;
    notify();
  },
};

export default bookmarkStore;
