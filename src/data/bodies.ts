/**
 * Con qué lámina se dibuja cada personaje cuando no es la de su propio nombre.
 * Quien también es jefe tiene una sola: la misma de la pelea, para que se le reconozca en todas sus escenas.
 */
const SHARED: Readonly<Record<string, string>> = {
  // El Senescal: antes las escenas usaban un dibujo chico y distinto.
  varro: 'varro12',
};

export const bodyOf = (id: string): string => SHARED[id] ?? id;
