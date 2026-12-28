const VISITOR_KEY = 'npt_visitor_id';

export function getVisitorId() {
  try {
    let visitorId = window.localStorage.getItem(VISITOR_KEY);
    if (!visitorId) {
      visitorId =
        typeof window.crypto?.randomUUID === 'function'
          ? window.crypto.randomUUID()
          : `visitor-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
      window.localStorage.setItem(VISITOR_KEY, visitorId);
    }
    return visitorId;
  } catch {
    return 'anonymous-visitor';
  }
}
