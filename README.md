# MedMarket CR

Marketplace de equipos médicos, insumos y alquileres.
Stack: React 19, Vite, React Router 7, Bootstrap 5 y Firebase (Authentication y Firestore).

## Cómo correr el proyecto

1. Descargar el código desde **Code > Download ZIP** y descomprimirlo.
2. Pegar el archivo `.env` en la raíz del proyecto, junto a `package.json`.
3. Abrir la carpeta en VS Code. En la terminal ejecutar:

```bash
npm install
npm run dev
```

4. Abrir http://localhost:5173

El `.env` conecta con el proyecto de Firebase compartido (`medmarket-cr`). No se sube a GitHub.

## Comandos útiles

```bash
npm run dev      # servidor de desarrollo
npm run lint     # revisar el código
npm test         # pruebas de la lógica
npm run build    # compilar para producción
```

## Roles y cuentas

| Rol | Qué puede hacer |
|---|---|
| comprador | catálogo, favoritos, comparar, carrito, órdenes, consultas, calificar |
| distribuidor | publicar productos, atender órdenes y consultas (requiere aprobación) |
| administrador | aprobar distribuidores, categorías, usuarios, moderar productos |

- El administrador se crea registrando una cuenta de comprador y cambiando el campo `rol` a `administrador` en Firestore (colección `usuarios`).
- Los datos son compartidos por todo el equipo. Evitar borrar usuarios o colecciones de otros.

## Estructura

- `src/domain`: reglas de negocio (precios, alquiler, carrito, filtros, órdenes)
- `src/services`: acceso a Firestore, incluye las transacciones de órdenes
- `src/context`: sesión, catálogo, carrito, favoritos, comparador, notificaciones
- `src/features`: pantallas por módulo (auth, catálogo, carrito, órdenes, distribuidor, admin)
- `tests`: pruebas de la lógica de negocio
- `firestore.rules`: reglas de seguridad de Firestore

## Reglas de Firestore

Cambiar `firestore.rules` en el código no las aplica. Hay que pegarlas y publicarlas en Firebase Console, en Firestore, pestaña Reglas. Si alguien las modifica, avisar al equipo.
