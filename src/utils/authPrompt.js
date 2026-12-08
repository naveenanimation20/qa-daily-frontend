// Guests can browse the feed; actions that need an account call requireAuth().
// It returns true when the user is signed in. Otherwise it asks the app to show
// the sign-in dialog and returns false. `then` runs once the user signs in, so
// the action they tried (e.g. opening an article) can continue.
export const AUTH_REQUIRED_EVENT = 'qa-daily:auth-required';

let pending = null;

export function isSignedIn() {
  try {
    return Boolean(localStorage.getItem('token'));
  } catch {
    return false;
  }
}

export function requireAuth(reason = 'default', then) {
  if (isSignedIn()) return true;
  pending = typeof then === 'function' ? then : null;
  window.dispatchEvent(new CustomEvent(AUTH_REQUIRED_EVENT, { detail: { reason } }));
  return false;
}

// Called by the app after a successful sign-in from the dialog.
export function runPendingAction() {
  const fn = pending;
  pending = null;
  if (fn) setTimeout(fn, 0);
}

export function clearPendingAction() {
  pending = null;
}
