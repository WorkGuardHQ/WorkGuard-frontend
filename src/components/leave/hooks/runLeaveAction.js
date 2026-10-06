//src/components/leave/hooks/runLeaveAction.js
const extractLock = (src) => {
  const r = src?.response ?? src;
  return r?.data?.requiresConfirmation ? r.data : null;
};

export async function runLeaveAction({ call, forceBody, onDone, onError, confirm }) {
  const proceed = async () => {
    try { await call(forceBody); await onDone(); }
    catch (e) { onError(e); }
  };
  try {
    const res = await call({});
    const lock = extractLock(res);
    if (lock) return confirm(lock, proceed);
    await onDone();
  } catch (err) {
    const lock = err?.response?.status === 409 ? extractLock(err) : null;
    if (lock) return confirm(lock, proceed);
    onError(err);
  }
}