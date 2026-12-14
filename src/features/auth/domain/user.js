// Reglas del diccionario de datos: tablas USUARIO y DISTRIBUIDOR

export const PROVINCIAS = ["San José", "Alajuela", "Cartago", "Heredia", "Guanacaste", "Puntarenas", "Limón"];

export const emptyRegister = {
  rol: "comprador",
  nombre: "",
  apellidos: "",
  correo: "",
  telefono: "",
  password: "",
  confirmPassword: "",
  razon_social: "",
  cedula_juridica: "",
  direccion: "",
  provincia: "",
};

export function normalizeRegister(input) {
  return {
    rol: input.rol === "distribuidor" ? "distribuidor" : "comprador",
    nombre: String(input.nombre ?? "").trim(),
    apellidos: String(input.apellidos ?? "").trim(),
    correo: String(input.correo ?? "").trim().toLowerCase(),
    telefono: String(input.telefono ?? "").trim(),
    password: String(input.password ?? ""),
    confirmPassword: String(input.confirmPassword ?? ""),
    razon_social: String(input.razon_social ?? "").trim(),
    cedula_juridica: String(input.cedula_juridica ?? "").trim(),
    direccion: String(input.direccion ?? "").trim(),
    provincia: String(input.provincia ?? "").trim(),
  };
}

export function validateRegister(input) {
  const data = normalizeRegister(input);
  const errors = {};

  if (!data.nombre || data.nombre.length > 50) errors.nombre = "El nombre es obligatorio (máximo 50 caracteres).";
  if (!data.apellidos || data.apellidos.length > 80) errors.apellidos = "Los apellidos son obligatorios (máximo 80 caracteres).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.correo) || data.correo.length > 100) errors.correo = "Ingrese un correo válido.";
  if (data.telefono && !/^\d{8}$/.test(data.telefono)) errors.telefono = "El teléfono debe tener 8 dígitos.";

  if (data.password.length < 8 || !/[A-Za-z]/.test(data.password) || !/\d/.test(data.password)) {
    errors.password = "Mínimo 8 caracteres, con al menos una letra y un número.";
  }
  if (data.password !== data.confirmPassword) errors.confirmPassword = "Las contraseñas no coinciden.";

  if (data.rol === "distribuidor") {
    if (!data.razon_social || data.razon_social.length > 150) errors.razon_social = "La razón social es obligatoria (máximo 150 caracteres).";
    if (!/^\d-\d{3}-\d{6}$/.test(data.cedula_juridica)) errors.cedula_juridica = "Use el formato 3-101-123456.";
    if (!data.direccion || data.direccion.length > 255) errors.direccion = "La dirección es obligatoria (máximo 255 caracteres).";
    if (!PROVINCIAS.includes(data.provincia)) errors.provincia = "Seleccione una provincia.";
  }

  return { data, errors, isValid: Object.keys(errors).length === 0 };
}
