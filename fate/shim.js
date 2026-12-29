/* spark // FATE player: stands in for claude.ai's db with a read-only snapshot (snapshot.json). Writes are ignored. */
(() => {
  const snap = fetch("snapshot.json", { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error("snapshot " + r.status); return r.json(); });
  const docOf = (id, data) => ({ id, exists: data != null, data: () => data });
  const node = path => {
    const name = path.split("/").pop();
    return {
      get: async () => { const S = await snap; return docOf(name, S.docs[name]); },
      set: async () => {}, delete: async () => {},
      collection: c => {
        const q = { limit: () => q, get: async () => { const S = await snap; const list = c === "links" ? S.links : c === "paths" ? S.paths : []; return { docs: list.map(({ id, ...d }) => docOf(id, d)) }; }, doc: () => ({ set: async () => {}, delete: async () => {} }) };
        return q;
      }
    };
  };
  const db = { doc: node };
  const user = { id: async () => "snapshot" };
  window.claude = { use: async n => n === "db" ? db : n === "user" ? user : null };
})();
