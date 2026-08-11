// helpers/debounce.js

/**
 * Debounce بسيط بدون أي dependency خارجية.
 * بيرجع فانكشن جديدة بتأجل التنفيذ، ومعاها .cancel()
 * عشان نقدر نلغي الـ timeout في الـ cleanup بتاع useEffect.
 */
export function debounce(fn, delay = 300) {
  let timeoutId;

  const debounced = (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };

  debounced.cancel = () => clearTimeout(timeoutId);

  return debounced;
}