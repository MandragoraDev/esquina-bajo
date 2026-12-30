/* Tablas. Cada visitante tiene su propia copia de la tienda: por eso todo cuelga de `tienda`. */
export const ESQUEMA = `
create table if not exists tiendas (
  id text primary key,
  creada_en timestamptz not null default now(),
  vence_en timestamptz
);
create table if not exists prendas (
  tienda text not null references tiendas(id) on delete cascade,
  id int not null,
  nombre text not null,
  tipo text not null,
  precio int not null check (precio > 0),
  descripcion text not null default '',
  historia text not null default '',
  estampado int not null,
  colores text[] not null,
  visible boolean not null default true,
  primary key (tienda, id)
);
create table if not exists existencias (
  tienda text not null,
  prenda int not null,
  color text not null,
  talla text not null,
  cantidad int not null check (cantidad >= 0),
  primary key (tienda, prenda, color, talla),
  foreign key (tienda, prenda) references prendas(tienda, id) on delete cascade
);
create table if not exists pedidos (
  tienda text not null references tiendas(id) on delete cascade,
  id int not null,
  clave text,
  cliente text not null,
  entrega text not null check (entrega in ('recojo', 'envio')),
  estado text not null default 'nuevo' check (estado in ('nuevo', 'confirmado', 'anulado')),
  total int not null check (total >= 0),
  creado_en timestamptz not null default now(),
  resuelto_en timestamptz,
  primary key (tienda, id),
  unique (tienda, clave)
);
create table if not exists pedido_lineas (
  tienda text not null,
  pedido int not null,
  linea int not null,
  prenda int not null,
  nombre text not null,
  tipo text not null,
  estampado int not null,
  color text not null,
  talla text not null,
  cantidad int not null check (cantidad > 0),
  precio int not null,
  primary key (tienda, pedido, linea),
  foreign key (tienda, pedido) references pedidos(tienda, id) on delete cascade
);
create index if not exists tiendas_vence on tiendas (vence_en);
`;
