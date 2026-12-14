const crcFormatter = new Intl.NumberFormat("es-CR", { style: "currency", currency: "CRC", maximumFractionDigits: 0 });

export const crc = (value) => crcFormatter.format(Number(value) || 0);

export const fechaHora = (value) =>
  value?.toDate ? value.toDate().toLocaleString("es-CR", { dateStyle: "medium", timeStyle: "short" }) : "-";

export const fecha = (value) =>
  value?.toDate ? value.toDate().toLocaleDateString("es-CR", { dateStyle: "medium" }) : "-";
