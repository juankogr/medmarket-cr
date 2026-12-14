import { test } from "vitest"
import assert from "node:assert/strict"
import { rangeKeys, addDaysKey, isValidKey, todayKey } from "../src/domain/dates.js"
import { precioUnitario, subtotalLinea, validarLinea, diasDeAlquiler, fechaFinAlquiler } from "../src/domain/pricing.js"
import { addItem, setCantidad, removeItem, resolverCarrito, totales, sanearItems, itemKey } from "../src/domain/cart.js"
import { filtrar, ordenar, paginar, filtrosDesdeParams, paramsDesdeFiltros } from "../src/domain/catalog.js"
import { agruparLineas, formatNumeroOrden } from "../src/domain/order.js"
import { validateProduct } from "../src/domain/product.js"

const manana = addDaysKey(todayKey(), 1)
const monitor = { id: "m", estado: "activo", modalidad: "compra", precio_venta: 485000, stock: 8, id_distribuidor: "d1", nombre: "Monitor", nombre_distribuidor: "A" }
const conc = { id: "c", estado: "activo", modalidad: "alquiler", precio_alquiler_dia: 24000, precio_alquiler_semana: 145000, stock: 5, id_distribuidor: "d1", nombre: "Concentrador", nombre_distribuidor: "A" }
const neb = { id: "n", estado: "activo", modalidad: "ambas", precio_venta: 39500, precio_alquiler_dia: 4500, stock: 16, id_distribuidor: "d2", nombre: "Nebulizador", nombre_distribuidor: "B" }

test("fechas", () => {
  assert.deepEqual(rangeKeys("2026-02-27", 3), ["2026-02-27", "2026-02-28", "2026-03-01"])
  assert.equal(addDaysKey("2026-12-31", 1), "2027-01-01")
  assert.ok(isValidKey("2026-02-28")); assert.ok(!isValidKey("2026-02-30")); assert.ok(!isValidKey("x"))
})

test("precios de compra y alquiler", () => {
  assert.equal(subtotalLinea(monitor, { modo: "compra", cantidad: 2 }), 970000)
  const it = { modo: "alquiler", periodo: "semana", cantidad_periodos: 2, cantidad: 2, fecha_inicio: manana }
  assert.equal(precioUnitario(conc, it), 290000)
  assert.equal(subtotalLinea(conc, it), 580000)
  assert.equal(diasDeAlquiler("mes", 2), 60)
  assert.equal(fechaFinAlquiler({ ...it, periodo: "dia", cantidad_periodos: 3, fecha_inicio: "2026-02-27" }), "2026-03-01")
})

test("validaciones de línea", () => {
  assert.equal(validarLinea(monitor, { modo: "compra", cantidad: 8 }), null)
  assert.match(validarLinea(monitor, { modo: "compra", cantidad: 9 }), /8 unidades/)
  assert.match(validarLinea(conc, { modo: "compra", cantidad: 1 }), /solo se alquila/)
  assert.match(validarLinea(monitor, { modo: "alquiler", periodo: "dia", cantidad_periodos: 1, cantidad: 1, fecha_inicio: manana }), /no se alquila/)
  assert.match(validarLinea(conc, { modo: "alquiler", periodo: "mes", cantidad_periodos: 1, cantidad: 1, fecha_inicio: manana }), /período/)
  assert.match(validarLinea(conc, { modo: "alquiler", periodo: "dia", cantidad_periodos: 91, cantidad: 1, fecha_inicio: manana }), /entre 1 y 12|90/)
  assert.match(validarLinea(conc, { modo: "alquiler", periodo: "semana", cantidad_periodos: 13, cantidad: 1, fecha_inicio: manana }), /entre 1 y 12/)
  assert.match(validarLinea(conc, { modo: "alquiler", periodo: "dia", cantidad_periodos: 1, cantidad: 1, fecha_inicio: "2020-01-01" }), /pasado/)
  assert.match(validarLinea(conc, { modo: "alquiler", periodo: "dia", cantidad_periodos: 1, cantidad: 6, fecha_inicio: manana }), /5 unidades/)
  assert.match(validarLinea({ ...monitor, estado: "inactivo" }, { modo: "compra", cantidad: 1 }), /ya no está/)
  assert.match(validarLinea(monitor, { modo: "compra", cantidad: 1.5 }), /entero/)
})

test("carrito", () => {
  let items = addItem([], { id_producto: "m", modo: "compra", cantidad: 1 })
  items = addItem(items, { id_producto: "m", modo: "compra", cantidad: 2 })
  assert.equal(items.length, 1); assert.equal(items[0].cantidad, 3)
  items = addItem(items, { id_producto: "c", modo: "alquiler", periodo: "dia", cantidad_periodos: 2, cantidad: 1, fecha_inicio: manana })
  items = addItem(items, { id_producto: "c", modo: "alquiler", periodo: "dia", cantidad_periodos: 3, cantidad: 1, fecha_inicio: manana })
  assert.equal(items.length, 3)
  const lineas = resolverCarrito(items, { m: monitor, c: conc })
  const t = totales(lineas)
  assert.equal(t.total, 3 * 485000 + 48000 + 72000)
  assert.equal(t.invalidas, 0)
  assert.equal(setCantidad(items, itemKey(items[0]), 0)[0].cantidad, 1)
  assert.equal(removeItem(items, itemKey(items[0])).length, 2)
  const huerfanas = resolverCarrito(items, {})
  assert.equal(totales(huerfanas).invalidas, 3); assert.equal(totales(huerfanas).total, 0)
  assert.deepEqual(sanearItems("basura"), []); assert.equal(sanearItems([null, { id_producto: 1 }, { id_producto: "x", modo: "compra", cantidad: -3 }])[0].cantidad, 1)
})

test("catálogo: filtros, orden y paginación", () => {
  const todos = [monitor, conc, neb]
  assert.equal(filtrar(todos, { q: "concentrador" }).length, 1)
  assert.equal(filtrar(todos, { q: "NEBULIZADOR b" }).length, 1)
  assert.deepEqual(filtrar(todos, { modalidad: "alquiler" }).map((p) => p.id), ["c", "n"])
  assert.deepEqual(filtrar(todos, { modalidad: "compra" }).map((p) => p.id), ["m", "n"])
  assert.deepEqual(filtrar(todos, { proveedor: "d2" }).map((p) => p.id), ["n"])
  assert.deepEqual(filtrar(todos, { precio_max: "50000" }).map((p) => p.id), ["c", "n"])
  assert.deepEqual(filtrar(todos, { modalidad: "alquiler", precio_max: "10000" }).map((p) => p.id), ["n"])
  assert.deepEqual(ordenar(todos, { orden: "precio_desc" }).map((p) => p.id), ["m", "n", "c"])
  assert.deepEqual(ordenar(todos, { orden: "nombre" }).map((p) => p.id), ["c", "m", "n"])
  const muchos = Array.from({ length: 20 }, (_, i) => ({ id: i }))
  assert.equal(paginar(muchos, 1).items.length, 9); assert.equal(paginar(muchos, 3).items.length, 2); assert.equal(paginar(muchos, 99).pagina, 3)
  const f = filtrosDesdeParams(new URLSearchParams("q=oxigeno&pagina=2&orden=raro&modalidad=x"))
  assert.equal(f.pagina, 2); assert.equal(f.orden, "relevancia"); assert.equal(f.modalidad, "")
  assert.deepEqual(paramsDesdeFiltros({ ...f, q: "oxigeno" }), { q: "oxigeno", pagina: "2" })
})

test("órdenes: agrupación y número", () => {
  const lineas = resolverCarrito([
    { id_producto: "m", modo: "compra", cantidad: 1 },
    { id_producto: "c", modo: "alquiler", periodo: "dia", cantidad_periodos: 1, cantidad: 1, fecha_inicio: manana },
    { id_producto: "n", modo: "compra", cantidad: 1 },
  ], { m: monitor, c: conc, n: neb })
  const grupos = agruparLineas(lineas)
  assert.equal(grupos.length, 3)
  assert.equal(formatNumeroOrden(2026, 123), "MM-2026-000123")
})

test("formulario de producto", () => {
  const base = { nombre: "Monitor", descripcion: "Descripción suficiente", id_categoria: "x", modalidad: "compra", precio_venta: "100", stock: "3", imagenes: "https://a.com/x.jpg" }
  assert.deepEqual(validateProduct(base).errors, {})
  assert.ok(validateProduct({ ...base, stock: "" }).errors.stock)
  assert.ok(validateProduct({ ...base, precio_venta: "" }).errors.precio_venta)
  assert.ok(validateProduct({ ...base, imagenes: "ftp://x" }).errors.imagenes)
  assert.ok(validateProduct({ ...base, modalidad: "alquiler" }).errors.precio_alquiler_dia)
  assert.equal(validateProduct({ ...base, modalidad: "alquiler", precio_alquiler_mes: "5000" }).data.precio_venta, null)
})
