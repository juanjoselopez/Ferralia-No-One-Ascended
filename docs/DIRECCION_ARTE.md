# Ferralia · Estándar de sprites

Rama de trabajo `arte/ferralia-personajes` · Referencia original `352e42d`.

El [inventario de sprites](INVENTARIO_SPRITES.tsv) contiene una fila por clave que Phaser cargó del HTML. Es el índice para localizar un dibujo por nombre, verificar un traje o preparar un cambio sin perder una acción. El alcance es el atlas de esta rama. Quedan fuera los fondos, las baldosas, las plataformas, la fuente y las formas geométricas que el motor dibuja en tiempo real.

## Cómo reconocer el estilo

La silueta debe identificar al personaje de perfil a escala de juego. Primero se dibujan el cuerpo entero, el gesto, los apoyos y la herramienta. Al reducir la figura deben seguir leyéndose la dirección de la mirada, la mano activa y la separación entre las piernas. Un retrato recortado y pegado sobre otra anatomía rompe la continuidad de cuello, hombros y perspectiva.

| Modelo visual | Rasgos que se conservan en cada pose |
|---|---|
| Rook | Capucha de óxido, orejas salientes, antiparras de latón, bufanda turquesa que cubre la boca, guantelete y cola con punta crema. Mantener la identidad ambigua. |
| Miri | Orejas claras, melena cobriza, abrigo borgoña y cola fina clara. El cabello sigue la aceleración con retraso. Distinguir sombrero, vestido y mochila según la escena. |
| Pip | Orejas grandes, boina roja, pañuelo naranja, bolsa de correo y postura alerta. |
| Nela | Oreja caída, pañuelo gastado, hombros vencidos, delantal remendado. Se distingue el peso que descarga sobre la pala. |
| Varro | Perfil angular, cuello alto, capa ciruela, forro rojo y broche de latón. La verticalidad forma parte del carácter. |

Usar como modelos las claves `rook/idle/0`, `rook/run/3`, `miri/run/3`, `pip/idle/0`, `nela/idle/0` y `varro/idle/0` junto a sus retratos. Para un NPC nuevo registrar especie, altura relativa, gesto en reposo, oficio, herramienta, vestuario por capítulo y rasgo identificable a contraluz.

### Color y materiales

Paleta de referencia propuesta para futuras ilustraciones. Son tonos guía, con variaciones por personaje y bioma.

| Función | Sombra | Base | Luz |
|---|---|---|---|
| Tinta y paño oscuro | #1C132A | #40233E | #734259 |
| Cuero y óxido | #642839 | #B54A29 | #F58B46 |
| Latón | #75412E | #CC863D | #FFE299 |
| Tejido turquesa | #153440 | #33716D | #85C6A5 |
| Piel y pelaje claro | #A95B41 | #EDAD70 | #FFE4AE |

Iluminar desde arriba a la izquierda. Agrupar sombras en masas de color. Reservar los brillos más pequeños para ojos, remaches y aristas. Aplicar sombra de contacto bajo correas, solapas y piezas superpuestas. El metal tiene un reflejo corto y definido, la tela pliegues amplios, la madera vetas discontinuas. Mantener el color funcional de cada aviso, incluso si se aleja de esta paleta. Evitar halos, bordes suavizados contra un fondo opaco y ruido de píxeles aislados.

## Movimiento y diálogo

1. Fijar la línea del suelo y el centro corporal con el personaje quieto. En carrera alternar pie de apoyo, paso, extensión y vuelo. Verificar el ciclo hacia ambos lados y comprobar que la respiración no desplaza las botas.
2. Revisar por separado preparación, contacto y recuperación de cada ataque. Respetar la duración de los avisos, la orientación del arma y el punto de emisión del proyectil. Para disparo vertical deben coincidir mirada, salida y eje del disparo. Probar también en aire, con lanza, martillo y cadenas.
3. Conservar piezas independientes de los jefes, variantes de daño, estados elementales y cuadros de desaparición. El color del aviso debe distinguirse antes del impacto. Evaluar las fases en secuencia.
4. En retratos usar el mismo vestuario, proporción de orejas, hocico, ojos y señales de desgaste. Cambiar la expresión mediante cejas, párpados y postura. Consultar `src/ui/portraits.ts` para variantes por línea y progreso. Revisar ambos idiomas.
5. Para un objeto, la silueta de la herramienta o recurso debe reconocerse dentro de su casilla. Probar también en el inventario real. En utilería conservar bisagras y puntos de interacción. En efectos conservar dirección, centro, alcance y canal alfa.

## Registro y producción

| Tratamiento | Originales | Añadidos | Fuente de visualización |
|---|---:|---:|---|
| Figuras, acciones y trajes | 1.564 | 152 | figures y plates a 3× |
| Movimiento ilustrado de criaturas y piezas | 699 | 0 | rig a 2× |
| Movimiento adaptado a la geometría original | 14 | 0 | rig a 2× |
| Objetos de inventario | 107 | 0 | plates a 3× |
| Retratos | 101 | 20 | atlas, celdas de diálogo |
| Utilería | 633 | 0 | atlas con acabado por material |
| Efectos | 204 | 0 | atlas con acabado de luz y tinta |
| Gestos y estados | 63 | 0 | atlas, emote y ail |
| Interfaz | 26 | 0 | atlas, ui |
| Superficies preservadas | 40 | 0 | atlas original |
| **Total** | **3.451** | **172** | **3.623 claves** |

Los cuadros de movimiento incluyen 687 poses ilustradas y 12 rotaciones de tres diseños de rodadura. En otros 14 cuadros se ajustó el arte nuevo al contorno de cada pose a doble resolución, con sombreado y tinta en las zonas de unión. El archivo `tools/art/adapted.txt` los identifica uno por uno. Son los enlaces de Carcoma y Logworm, el charco de Leak, la disolución de Nine y la preparación de Plated. Se pueden localizar en el comparador mediante el filtro «Movimiento adaptado».

Las claves cuentan fotogramas y variantes. Distintos cuadros pueden compartir una pose, variar el anclaje o mantener una expresión durante varios tiempos. El registro comprueba cobertura técnica. La continuidad estética y la sincronía de cada escena requieren revisión visual.

- El lienzo lógico mide 640 × 360. En `src/assets/atlas.json` cada fila contiene x, y, ancho, alto, desplazamiento x e y, ancho y alto de la caja completa. Conservar la caja para que el cambio de acabado no mueva las colisiones.
- `src/core/figures.ts` resuelve primero las poses por clave completa y luego las secuencias de `figures.json`. En `poses.json` y `rig.json` el orden es x, y, ancho lógico, alto lógico, página, desplazamiento x e y. Solo las coordenadas de origen están en píxeles de la hoja. El TSV registra anchos y altos de corte en píxeles físicos y desplazamientos y cajas en unidades lógicas.
- Las hojas WebP sin pérdida de `src/assets/cast/` son originales de producción. Mantener numeración continua desde cero en cada serie, orden lexicográfico y margen transparente. Para cambiar una pose compartida sin alterar las demás, añadir un recorte y actualizar solo las claves deseadas. Ajustar el índice junto al dibujo. El generador del atlas común no reconstruye estas hojas.
- En el atlas común, `tools/art/engrave.cjs` aplica tinta, biseles, luces y texturas según el material de la pieza. Conserva la geometría de utilería, efectos, estados, gestos e interfaz. `platforms.json` conserva los píxeles originales de las superficies protegidas. El modo clásico usa una fuente separada.
- Para generar el atlas común ejecutar `npm run art -- dibujos`. Revisar el diff de fuente y baldosas porque el comando también las genera. Las imágenes de diálogo se mantienen en `tools/art/atelier/portraits.png` y su índice. Consultar [Diseño técnico](DISENO_TECNICO.md) para los vínculos de diálogo.

## Control antes de publicar

Ejecutar desde la raíz con las dependencias instaladas. Si Chromium está en otra ubicación, definir `FERRALIA_BROWSER`.

```sh
npm run build
node tests/catalog.mjs
node tests/spritePixels.mjs
node tests/figures.mjs
node tests/art.mjs
node tests/rules.mjs
npm run docs
```

Las pruebas de píxeles y la generación del comparador requieren la revisión original en Git. Para abrir una vista comparativa sin conexión, ejecutar `node tools/art/catalog.cjs` y abrir `dist/Ferralia_Catalogo.html`. El visor agrupa cuadros por clave y los presenta a 5 por segundo, independientemente de los tiempos reales del motor.

Después de una incorporación deliberada, regenerar el TSV con `node tests/catalog.mjs --write` disponiendo del commit original en Git. Revisar el diff y volver a ejecutar la prueba sin esa opción. Cada clave original debe existir, su recorte debe caber en la hoja, la caja lógica debe conservarse y el ciclo fino → clásico → fino debe restaurar cada cuadro. Para revisar en pantalla, alternar Opciones → Dibujos en la misma escena y probar los extremos del ciclo a velocidad normal y cuadro a cuadro.
