# Esquina Bajo

Tienda de ropa urbana con el arte de los micros antiguos de Cochabamba. Es una idea propia: próximamente, mi marca de ropa.

© 2026 Esquina Bajo. Todos los derechos reservados. El código, los dibujos, las fotos editadas y el diseño no se pueden copiar, modificar ni usar sin permiso escrito. Las letras y las fotos de base conservan sus propias licencias.

**La clienta o el cliente** filtra por prenda, talla y color, arma su pedido y ve el mensaje tal como llegaría a WhatsApp.
**El panel** (`/panel`) muestra pedidos, stock por talla y color, lo que se acaba, lo más vendido, y permite crear y editar prendas.

## Cómo cuida el stock

- Un pedido no reserva: el stock baja recién al confirmar la venta.
- Confirmar bloquea el pedido en la base y descuenta todo o nada. Confirmar dos veces descuenta una sola.
- Si no alcanza, no se vende: se avisa cuánto queda. La base además prohíbe cantidades negativas.
- `pruebas/` comprueba esto con confirmaciones simultáneas sobre un Postgres real.

## Copia por visitante

El panel es público, así que cada visitante trabaja sobre su propia copia. Se crea con su primer cambio y se borra a las 24 horas. En una tienda real, el panel iría con inicio de sesión.

## Usar en local

Necesita Node 24 o superior. La base se levanta sola, no hay que instalar Postgres.

```
npm install
npm run dev
```

Abre http://localhost:4180. `npm test` corre las pruebas y `npm run build` seguido de `npm run local` levanta la versión compilada.

## Publicar

En Vercel, con una base de Neon conectada desde Storage (deja puesta `DATABASE_URL`). Cada publicación crea las tablas que falten y recarga la tienda modelo, sin tocar las copias de los visitantes. En otro servidor: `npm run db:preparar` y `npm run build`.

## Carpetas

- `src/lib`: catálogo, reglas de stock y pedidos, base de datos
- `src/ui` y `src/app`: pantallas
- `propuesta`: maqueta de diseño y dibujos originales
- `fotos`: cómo se imprimieron los estampados sobre las fotos

Desarrollado por MandragoraDev
