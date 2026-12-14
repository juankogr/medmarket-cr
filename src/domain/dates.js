// Fechas como texto AAAA-MM-DD en hora local (evita problemas de zona horaria)
const pad = (n) => String(n).padStart(2, "0");

export const toKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const fromKey = (key) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const todayKey = () => toKey(new Date());

export const addDaysKey = (key, days) => {
  const date = fromKey(key);
  date.setDate(date.getDate() + days);
  return toKey(date);
};

// Lista de días ocupados por un alquiler que inicia en `startKey` y dura `totalDays`
export const rangeKeys = (startKey, totalDays) =>
  Array.from({ length: totalDays }, (_, i) => addDaysKey(startKey, i));

export const isValidKey = (key) => /^\d{4}-\d{2}-\d{2}$/.test(key ?? "") && toKey(fromKey(key)) === key;

export const formatKey = (key) =>
  isValidKey(key) ? fromKey(key).toLocaleDateString("es-CR", { day: "2-digit", month: "short", year: "numeric" }) : "-";
