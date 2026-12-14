# MedMarket CR

Marketplace de equipos médicos, insumos y alquileres. React 19 + Vite + React Router 7 + Bootstrap 5 + Firebase (Auth y Firestore).

## Puesta en marcha
1. `npm install`
2. Copiar `.env.example` a `.env` y pegar los datos de tu proyecto Firebase.
3. Publicar `firestore.rules` en Firebase Console > Firestore > Reglas.
4. `npm run dev`

## Pruebas
`npm run lint` y `npm test` (lógica de precios, alquiler, carrito, filtros y órdenes).

## Primer uso (datos de ejemplo)
1. Registrar un comprador, un distribuidor y un administrador (el admin se crea como comprador y se cambia `rol` a `administrador` en Firestore).
2. Admin: Categorías > "Cargar categorías del prototipo"; Distribuidores > aprobar.
3. Distribuidor: Mis productos > "Cargar productos de ejemplo del prototipo".
4. Comprador: catálogo, favoritos, comparar, carrito, orden. Distribuidor: avanzar la orden. Comprador: calificar.

## Estructura
- `src/domain`: reglas puras (precios, fechas, carrito, filtros, órdenes, producto)
- `src/services`: acceso a Firestore (incluye transacciones de órdenes)
- `src/context`: Auth, Catálogo, Carrito, Favoritos, Comparador, Notificaciones
- `src/features`: auth, catalog, cart, orders, consultas, notifications, distributor, admin
