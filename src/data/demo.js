// Datos de demostración del prototipo (categorías del diccionario de datos y productos del diseño HTML)

const foto = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900`;

export const HERO_IMAGE = foto(11198232);

export const CATEGORIAS_DEMO = [
  { id: "monitoreo-diagnostico", nombre: "Monitoreo y diagnóstico", descripcion: "Monitores, oxímetros y equipos de diagnóstico.", icono: "activity" },
  { id: "oxigenoterapia", nombre: "Oxigenoterapia", descripcion: "Concentradores, nebulizadores y accesorios respiratorios.", icono: "wind" },
  { id: "instrumental-quirurgico", nombre: "Instrumental quirúrgico", descripcion: "Kits e instrumentos para procedimientos.", icono: "scissors" },
  { id: "consumibles", nombre: "Consumibles", descripcion: "Guantes, mascarillas y otros insumos de uso diario.", icono: "box-seam" },
  { id: "movilidad-rehabilitacion", nombre: "Movilidad y rehabilitación", descripcion: "Sillas de ruedas, andadores y camas.", icono: "person-wheelchair" },
  { id: "reacondicionados", nombre: "Equipos reacondicionados", descripcion: "Equipos revisados a precios accesibles.", icono: "arrow-repeat" },
];

export const PRODUCTOS_DEMO = [
  {
    nombre: "Monitor de signos vitales",
    descripcion: "Monitor multiparamétrico para seguimiento de frecuencia cardiaca, saturación de oxígeno y presión arterial en clínicas y consultorios.",
    marca: "Demo", modelo: "VS-200", id_categoria: "monitoreo-diagnostico", condicion: "nuevo", modalidad: "compra",
    precio_venta: 485000, stock: 8, registro_sanitario: "DEMO-0001", imagenes: [foto(10987487)],
  },
  {
    nombre: "Concentrador de oxígeno 5 L",
    descripcion: "Concentrador de oxígeno de 5 litros por minuto, de uso continuo, ideal para apoyo respiratorio en el hogar o en consulta.",
    marca: "Demo", modelo: "OX-5", id_categoria: "oxigenoterapia", condicion: "nuevo", modalidad: "alquiler",
    precio_alquiler_dia: 24000, precio_alquiler_semana: 145000, precio_alquiler_mes: 520000, stock: 5, registro_sanitario: "DEMO-0002", imagenes: [foto(8260433)],
  },
  {
    nombre: "Kit de instrumental quirúrgico",
    descripcion: "Kit de instrumental de acero inoxidable para procedimientos menores, con estuche esterilizable.",
    marca: "Demo", modelo: "KQ-12", id_categoria: "instrumental-quirurgico", condicion: "nuevo", modalidad: "compra",
    precio_venta: 189000, stock: 12, registro_sanitario: "DEMO-0003", imagenes: [foto(7585320)],
  },
  {
    nombre: "Guantes de nitrilo (caja)",
    descripcion: "Caja de guantes de nitrilo sin polvo, para examen y procedimientos. Uso desechable.",
    marca: "Demo", modelo: "GN-100", id_categoria: "consumibles", condicion: "nuevo", modalidad: "compra",
    precio_venta: 7500, stock: 140, registro_sanitario: "DEMO-0004", imagenes: [foto(7856715)],
  },
  {
    nombre: "Silla de ruedas plegable",
    descripcion: "Silla de ruedas plegable de aluminio, liviana, con frenos y reposapiés ajustables. Disponible en alquiler.",
    marca: "Demo", modelo: "SR-30", id_categoria: "movilidad-rehabilitacion", condicion: "nuevo", modalidad: "alquiler",
    precio_alquiler_dia: 12000, precio_alquiler_semana: 70000, precio_alquiler_mes: 240000, stock: 3, registro_sanitario: "DEMO-0005", imagenes: [foto(20164648)],
  },
  {
    nombre: "Nebulizador de compresor",
    descripcion: "Nebulizador de compresor para terapia respiratoria, con mascarilla para adulto y pediátrica.",
    marca: "Demo", modelo: "NB-10", id_categoria: "oxigenoterapia", condicion: "nuevo", modalidad: "ambas",
    precio_venta: 39500, precio_alquiler_dia: 4500, precio_alquiler_semana: 25000, stock: 16, registro_sanitario: "DEMO-0006", imagenes: [foto(7447013)],
  },
];
