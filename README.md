# MedMarket CR

Marketplace de equipos médicos, insumos y alquileres.
Stack: React 19, Vite, React Router 7, Bootstrap 5 y Firebase (Authentication y Firestore).

## Obtener el proyecto (una sola vez)

Abrir una terminal en la carpeta donde se quiere guardar el proyecto y ejecutar:

```bash
git clone https://github.com/juankogr/medmarket-cr.git
cd medmarket-cr
```

Configurar el nombre y correo con los que se firmarán los cambios (los de la cuenta de GitHub):

```bash
git config --global user.name "Tu Nombre"
git config --global user.email "tu-correo@gmail.com"
```

Al clonar, GitHub pedirá iniciar sesión en el navegador. Se acepta y listo.

## Correr el proyecto

1. Abrir la carpeta `medmarket-cr` en VS Code (File > Open Folder).
2. Pegar el archivo `.env` en la raíz, junto a `package.json`.
3. En la terminal de VS Code:

```bash
npm install
npm run dev
```

4. Abrir http://localhost:5173

El `.env` conecta con el proyecto de Firebase compartido (`medmarket-cr`). No se sube a GitHub, el `.gitignore` lo excluye.

Terminal en VS Code: menú **Terminal > New Terminal**.

**Mac:** el archivo `.env` queda oculto en Finder. Para verlo se pulsa `Cmd + Shift + .` dentro de la carpeta. Los comandos de este documento son los mismos en Mac y en Windows.

## Trabajar con Git

### Cada día, antes de empezar

```bash
git pull
```

Si `package.json` cambió, volver a correr `npm install`.

### Subir cambios

```bash
git add .
git commit -m "Descripción corta de lo que se hizo"
git push
```

Lo mismo se puede hacer desde VS Code, en el panel Source Control (ícono de ramas en la barra izquierda): pulsar `+` en los archivos, escribir el mensaje, Commit y luego Sync Changes.

### Trabajar en una rama propia (recomendado)

```bash
git checkout -b nombre-de-la-rama     # crear y cambiarse a la rama
git push -u origin nombre-de-la-rama  # subirla por primera vez
```

Después, en GitHub se abre un **Pull Request** hacia `main` y se fusiona. Para volver a `main` y actualizarla:

```bash
git checkout main
git pull
```

### Comandos útiles

```bash
git status                 # ver qué archivos cambiaron
git log --oneline          # historial de commits
git branch                 # ver ramas locales
git checkout nombre-rama   # cambiarse de rama
git diff                   # ver los cambios sin guardar
```

## Comandos del proyecto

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
