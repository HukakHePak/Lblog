import { router } from '@inertiajs/react';

export function goBack() {
  try {
    // prefer Inertia/router back if available
    const anyRouter = router as any;
    if (anyRouter && typeof anyRouter.back === 'function') {
      anyRouter.back();
      return;
    }
  } catch (e) {
    // ignore
  }

  // fallback to browser history
  if (typeof window !== 'undefined' && window.history && typeof window.history.back === 'function') {
    window.history.back();
  }
}
