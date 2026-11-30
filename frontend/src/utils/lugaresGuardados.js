const claveLugaresGuardados = (usuarioId) => `fav_lugares_${usuarioId || "anon"}`;

export const leerLugaresGuardados = (usuarioId) => {
  try {
    const datos = JSON.parse(localStorage.getItem(claveLugaresGuardados(usuarioId)) || "[]");
    return Array.isArray(datos) ? datos.map(String) : [];
  } catch {
    return [];
  }
};

export const guardarLugaresGuardados = (usuarioId, ids) => {
  try {
    localStorage.setItem(claveLugaresGuardados(usuarioId), JSON.stringify([...new Set(ids.map(String))]));
  } catch {
    // El navegador puede bloquear el almacenamiento local; no interrumpir la navegación.
  }
};
