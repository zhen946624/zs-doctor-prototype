window.ZSLoop = (function () {
  const KEY = "zs-admin-v1";
  function read() {
    try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; }
  }
  function write(dump) {
    dump.ver = 1;
    dump.rev = (Number(dump.rev) || 0) + 1;
    try { localStorage.setItem(KEY, JSON.stringify(dump)); } catch (e) {}
    return dump;
  }
  function patch(fn) {
    const dump = read();
    if (!dump || dump.ver !== 1) return null;
    fn(dump);
    return write(dump);
  }
  function mergeById(local, remote) {
    const out = [];
    const seen = {};
    (local || []).forEach((x) => {
      if (x && x.id && !seen[x.id]) { seen[x.id] = 1; out.push(x); }
    });
    (remote || []).forEach((x) => {
      if (x && x.id && !seen[x.id]) { seen[x.id] = 1; out.push(x); }
    });
    return out;
  }
  function watch(fn) {
    window.addEventListener("storage", (e) => { if (e.key === KEY) fn(); });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") fn(); });
  }
  return { KEY, read, write, patch, mergeById, watch };
})();
