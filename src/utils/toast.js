// Tiny global toast bus. Call toast.success('Saved') from anywhere; <Toaster /> renders them.
const listeners = new Set();
let nextId = 1;

function emit(type, message, duration = 3500) {
  const t = { id: nextId++, type, message, duration };
  listeners.forEach((fn) => fn(t));
  return t.id;
}

export const toast = {
  success: (msg, d) => emit('success', msg, d),
  error: (msg, d) => emit('error', msg, d ?? 5000),
  info: (msg, d) => emit('info', msg, d),
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};

export default toast;
