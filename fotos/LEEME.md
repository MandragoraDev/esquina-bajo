# Fotos de las prendas
Prendas lisas de Unsplash (licencia de uso gratuito) con los estampados propios impresos encima.

1. Bajar los originales a `originales/N.jpg` (ancho 3000) desde `https://images.unsplash.com/photo-<id>`:
   1 `1622445275463-afa2ab738c34`, 2 `1622445272461-c6580cab8755`, 3 `1738486260203-dbd8afd27862`, 4 `1622445270936-5dcb604970e7`, 5 `1738486260141-f9a2561323c4`, 6 `1649114383220-c4f0f0dbafbe`, 7 `1588850561407-ed78c282e89b`, 8 `1630381260512-e3fe55c11973`.
2. Exportar los dibujos de `propuesta/estampados.html` sin el borde crema, a 2000 px, como `trabajo/a_<nombre>.png`.
3. `node recortar.cjs`, `python imprimir.py N` por cada prenda y `node exportar.cjs`.

`contornos.json` guarda el contorno de cada prenda e `impresion.json` la posición del estampado.
En la foto 6 se borra el bordado de otra marca. Falta anotar el nombre de cada fotógrafo.
