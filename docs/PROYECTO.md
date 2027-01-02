# Ferralia: Ecos de los Hacedores — Memoria del proyecto

*(Ferralia: Echoes of the Makers)*

Este archivo es la memoria del proyecto: la idea, las decisiones, el estado y lo que sigue.
**Se lee antes de trabajar y se actualiza al terminar cada sesión.**

- Historia y diálogos: [GUION.md](GUION.md)
- Misiones principales y secundarias, con sus lugares: [MISIONES.md](MISIONES.md)
- Plan del capítulo 2, construido: [CAPITULO_2.md](CAPITULO_2.md)
- Plan del capítulo 3, construido: [CAPITULO_3.md](CAPITULO_3.md)
- Plan del capítulo 4, construido: [CAPITULO_4.md](CAPITULO_4.md)
- Plan del capítulo 5, construido: [CAPITULO_5.md](CAPITULO_5.md)
- Plan del capítulo 6, construido: [CAPITULO_6.md](CAPITULO_6.md)
- Plan del capítulo 7, construido: [CAPITULO_7.md](CAPITULO_7.md)
- Plan del capítulo 8, construido: [CAPITULO_8.md](CAPITULO_8.md)
- Plan del capítulo 9, construido: [CAPITULO_9.md](CAPITULO_9.md)
- Plan del capítulo 10, construido: [CAPITULO_10.md](CAPITULO_10.md)
- Plan del capítulo 11, construido: [CAPITULO_11.md](CAPITULO_11.md)
- Plan del capítulo 12, construido: [CAPITULO_12.md](CAPITULO_12.md)
- Mundo, los ocho biomas, jefes y secretos: [BIOMAS.md](BIOMAS.md)
- Mecánicas, arte y reglas de código: [DISENO_TECNICO.md](DISENO_TECNICO.md)

## Retratos de diálogo

El acabado nuevo incluye 119 retratos de diálogo. Son 106 personajes, doce expresiones de Miri y Rook y una variante de Miri con la bata de voluntaria. Tres expresiones son del choque del prólogo (`miri_crash`, `miri_fluster` y `rook_crash`) y se ven en ambos acabados. Los originales de 1024 × 1024 están en `tools/art/retratos/`. Para incorporarlos al atlas se ejecuta `npm run art -- dibujos`. La [lámina del reparto](img/reparto.png) se actualiza con `python3 tools/art/faces.py`.

El acabado clásico conserva los retratos anteriores. El Marino del capítulo 9 habla sin retrato en ambos acabados. Bronya sigue en su atlas independiente.

## Decorados de los escenarios

El acabado nuevo incluye 532 decorados fijos de los 18 lotes. Las imágenes están en `tools/art/decorados/` y conservan la resolución de juego. Por ejemplo, `salvia__0.png` sustituye a `prop/salvia/0`. Las piezas móviles y los objetos que usa el jugador conservan sus dibujos. El acabado clásico conserva todos los originales.

La segunda revisión de decorados abarca 129 PNG seleccionados por el autor. La numeración sigue el orden de la guía original, con un índice por archivo. La copa de primer plano (#151), las plantas de los invernaderos (#268 y #269) y el dispensador de la oficina inundada (#421) se comprobaron en las salas `b_canopy`, `in_door` y `av_tower`. Tras la revisión, el espejo solar (#070, `panel.png`) conserva la primera propuesta, la columna central del catálogo de revisión. Los otros 128 cambios de esa selección se mantienen.

Para revisar tamaños, transparencia, base y silueta, ejecuta `python3 tools/art/decorados.py`. Después ejecuta `npm run art -- dibujos` para incorporar los PNG al atlas junto con los retratos y las hojas de personajes.

Los enemigos y jefes también son hojas PNG, en `tools/art/hojas/` (una fila por acción, en orden alfabético). Se vuelven a dibujar con `python3 tools/art/hojas/codigo/enemigos/enemigos.py tools/art/hojas` y se revisan con `python3 tools/art/hojas.py`. Los Ausentes (`absent`) y El Goteo (`leak`) no tienen hoja a propósito: conservan su dibujo original. En este mundo los humanos están extintos, así que ningún personaje debe parecer humano. Si falta un PNG se usa el dibujo generado. Al actualizar la rama, regenera el atlas con las fuentes de ambas versiones.

## Estado actual

| | |
| --- | --- |
| Última actualización | 2026-12-31 |
| Etapa | **La historia está completa:** prólogo, doce capítulos y dos finales, con mundo reexplorable |
| Próximo paso | Que el autor juegue el capítulo 12 y pase sus notas. Después, la partida completa del prólogo al final. Confirmar las decisiones de los capítulos 4 y 6 |
| Bloqueos | Ninguno |
| Repositorio | [Ferralia-No-One-Ascended](https://github.com/juanjoselopez/Ferralia-No-One-Ascended) (público) |

## La idea

Metroidvania 2D de mundo abierto, posapocalíptico. Pasaron miles de años desde que desapareció la humanidad y gobiernan razas animales antropomórficas de estética anime. La industria está llevando al planeta al colapso.

Rook, de raza canina, vive sin meterse en problemas ajenos hasta que conoce a Miri, una felina que huye de su propio padre, el dueño de esa industria. Juntos sabotean ocho complejos. Después descubren que la humanidad no superó su crisis, como todos creen: se aniquiló en una guerra por recursos. Y la historia se está repitiendo.

### Pilares

1. **Moverse se siente bien.** El control tiene prioridad sobre la cantidad de contenido.
2. **Cada habilidad abre camino y sirve para pelear.** Ninguna es solo una llave.
3. **El mundo se cuenta jugando.** Primero se ve el problema; después alguien lo explica.
4. **Rook y Miri son el corazón.** El vínculo cambia escenas y define el final.
5. **Nadie es malo sin motivo.** Salvo los Tasadores, cada antagonista cree tener razón.

### Referencias

Son inspiración de género y sensación, no material para copiar. Todos los personajes, nombres, mapas y dibujos son propios.

- **Personajes y tono:** Solatorobo: Red the Hunter.
- **Habilidades y combate:** TEVI, Hollow Knight y Silksong, la saga Mega Man X, Super Metroid, Metroid Fusion y Zero Mission.

## Decisiones vigentes

| Fecha | Decisión | Motivo |
| --- | --- | --- |
| 2026-12-06 | Protagonista canino de género imposible de deducir | Idea original del autor |
| 2026-12-06 | Compañera felina, vínculo afectivo de Rook | Idea original del autor |
| 2026-12-06 | Se conserva el diseño visual de Rook hecho en Google Playground | Al autor le encantó |
| 2026-12-23 | Se abandona Google Playground | El juego generado no captó la idea |
| 2026-12-23 | Motor: Phaser 4 | Gratuito, licencia MIT, probado de forma automática |
| 2026-12-23 | Se entrega como un solo archivo HTML | Se abre con doble clic, sin instalar nada |
| 2026-12-23 | Primera meta: el prólogo completo | Un tramo corto y pulido antes de crecer |
| 2026-12-23 | Ferralia es el nombre del planeta | Decisión del autor |
| 2026-12-23 | Subtítulo: «Nadie ascendió» / *No One Ascended* (reemplazado el 2026-12-25) | Elegido por el autor |
| 2026-12-23 | El repositorio es público, con el guion incluido | Decisión del autor |
| 2026-12-23 | La fiesta del prólogo es la Noche de los Faroles | Ferralia pasó a ser el planeta |
| 2026-12-23 | Rook se redibujó por código a partir del diseño que le gustó al autor | Animación completa y sin depender de condiciones ajenas |
| 2026-12-23 | El guantelete también dispara hacia arriba | Hace justa la segunda fase del jefe |
| 2026-12-23 | El Impulso se consigue a mitad del primer jefe | Propuesta; falta confirmarla |
| 2026-12-23 | Todo capítulo tiene subjefes antes de su jefe final | Pedido del autor |
| 2026-12-23 | Los ocho complejos son ocho biomas con enemigos, mecánicas y ataques propios | Pedido del autor |
| 2026-12-23 | El mundo se puede recorrer de vuelta y cada habilidad abre lugares antiguos | Es un metroidvania: es el corazón del proyecto |
| 2026-12-23 | El capítulo 1 suma Golpe en picada; el Taladro pasa a romper suelos | Propuesta; el rebote ya no se repite en dos habilidades |
| 2026-12-23 | Entre jefes hay al menos cuatro salas; el jefe final tiene dos fases o más | Pedido del autor: estaban muy juntos |
| 2026-12-23 | Las armas suben de nivel como en Mega Man Zero y desbloquean combos | Pedido del autor |
| 2026-12-23 | Los personajes dudan por partes; nadie concluye que «nadie ascendió» antes del Archivo Hundido, capítulo 11 | Pedido del autor: los diálogos iban muy directo |
| 2026-12-23 | Cada capítulo es una de las ocho fábricas, completa. Si es muy grande se divide en partes (2.1, 2.2) | Pedido del autor |
| 2026-12-23 | El desierto quita vida; Recuerdo aprobado; Miri acompaña solo donde la trama lo permite | Respuesta del autor |
| 2026-12-23 | El capítulo 2 es más grande que el 1: tres áreas, al menos tres subjefes y un jefe | Pedido del autor |
| 2026-12-24 | El guion se escribe en español latinoamericano neutro, con frases claras y naturales | Pedido del autor: había diálogos confusos |
| 2026-12-24 | Una fábrica apagada se puede volver a recorrer en frío | Propuesta: ningún secreto se pierde |
| 2026-12-24 | Apagar una fábrica deja una ciudad a oscuras | Propuesta: el dilema del final empieza aquí |
| 2026-12-24 | La madre de Miri, Elia, viajó con Barnaby y midió el río | Aprobado por el autor |
| 2026-12-24 | Gully es hija adoptiva de Corwen, en espejo con Aldric y Miri | Aprobado por el autor |
| 2026-12-24 | La represa no explota: se vacía despacio y cae sola | Aprobado por el autor |
| 2026-12-24 | Quien juega ve a Varro contento con cada fábrica que cae; los personajes no | Aprobado por el autor |
| 2026-12-24 | Inés, la Tasadora, es una rival que vuelve en varios capítulos | Aprobado por el autor |
| 2026-12-24 | Los dibujos tienen dos acabados y se cambian en Opciones | Pedido del autor: más bonitos, pero reversible |
| 2026-12-24 | Se queda el acabado nuevo. El original sigue disponible en Opciones | Decisión del autor |
| 2026-12-24 | Brújula de misiones opcional: se elige la misión y una flecha señala el camino | Pedido del autor. Viene apagada: explorar sin ayuda es la experiencia de base |
| 2026-12-24 | Las habilidades salen de la pantalla de juego y tienen página y botón propios (H) | Pedido del autor: la barra crecía con cada capítulo |
| 2026-12-24 | Rook reconoce la mochila de Miri por su modelo; las máquinas viejas son su tema favorito | Pedido del autor: Miri la mencionaba de la nada |
| 2026-12-24 | Elia murió en Caída Verde y le escribía a Miri cada año; Varro interceptó las cartas | Propuesta de Claude, por confirmar |
| 2026-12-24 | El Bosque con Nombres es un cementerio que nadie reconoce como tal | Propuesta de Claude, por confirmar |
| 2026-12-24 | Al Barón Cardo no se lo vence a golpes: se deja entrar el viento | Propuesta de Claude, por confirmar |
| 2026-12-25 | Habrá un área de terror: Eco alumbra, y las sombras que no se iluminan toman cuerpo y hieren a Rook | Pedido del autor |
| 2026-12-25 | Esa área es el Ala Cerrada, en el capítulo 5 (Refinería Pozo Negro). Las sombras son los trabajadores que Mabel escondió. El poder se llama Foco, porque «la Linterna» ya es el refugio de Miri | Aprobado por el autor |
| 2026-12-25 | El Obrero del prólogo trabaja en Pozo Negro; las sombras ayudan al final y Rook alumbra a Varga; Inés no pelea y empieza a ser aliada; Miri le teme a la oscuridad; esta fábrica no deja una solución para su gente; Mabel es un armadillo y Varga, un zorrillo | Aprobado por el autor |
| 2026-12-25 | Grit es un tejón; Moss viene de Veta Hueca y su casco era de Grit; Basalto no oye y lo esconde; de esta fábrica salen todos; los Hacedores cavaban unos contra otros; Eco le contesta a una grabación | Propuesta de Claude, por confirmar. El autor pidió planear y construir el capítulo sin esperar |
| 2026-12-25 | El Foco vuelve en el capítulo 6, combinado con el sonido, y en el 11. Cada idea se profundiza al llegar a ese capítulo | Pedido del autor |
| 2026-12-25 | Subtítulo nuevo: *Echoes of the Makers* / «Ecos de los Hacedores». «Nadie ascendió» queda como nombre del capítulo 11 | Elegido por el autor. De paso, el título ya no adelanta el final |
| 2026-12-25 | Los personajes no sonríen por defecto. Sonríe quien tiene un motivo: Elia, Rattigan, Varro, Gully y Cardo | Pedido del autor: parecía un libro infantil y no un mundo sin agua |
| 2026-12-25 | Retratos rehechos al nivel del intento de Google Playground. Cada personaje tiene especie y silueta propias, y su sprite se ve igual que su retrato | Pedido del autor: los personajes parecían primos |
| 2026-12-25 | Música con instrumentos grabados y arreglos más complejos, con las mismas melodías. La original queda como opción | Pedido del autor: le gustan los temas, pero sonaban a consola de 8 bits |
| 2026-12-25 | La Lanza, el Martillo y la Sierra son armas con niveles propios. Se cambian con Q y R | Pedido del autor |
| 2026-12-25 | Rook puede sufrir quemadura, veneno, ropa mojada, miedo y aturdimiento, siempre por acumulación | Pedido del autor, a partir del mareo de las esporas |
| 2026-12-25 | Los jefes crecen con la vida y las armas de Rook. El modo asistido lo apaga | Pedido del autor: el Metal que Despertó fue demasiado fácil |
| 2026-12-25 | El Ala Cerrada se queda a oscuras para siempre, y sus sombras siguen ahí | Pedido del autor |
| 2026-12-25 | Los subjefes y los jefes tienen música distinta | Pedido del autor |
| 2026-12-25 | Capítulo 7: Verdín no se destruye, cambia. Miri decide tomarse la muestra y deja instrucciones | Aprobado por el autor |
| 2026-12-25 | La seña de Rook se insinúa en el capítulo 7, con información parcial y medias verdades, y se revela completa en el 11 | Decisión del autor |
| 2026-12-25 | Cada entrega son dos archivos: uno con las herramientas de notas, para el autor, y otro sin ellas, para itch.io (`npm run build:itch`). Al terminar la última misión, un aviso dice que es una prueba de concepto | Pedido del autor |
| 2026-12-25 | Mientras se construye un capítulo, el jugador automático recorre solo ese capítulo. La partida completa, del prólogo al final, se corre cuando todo el juego esté hecho | Pedido del autor: tanta espera no rendía |
| 2026-12-25 | Capítulo 8: Eco se apaga durante la Jaula porque quiere; vuelve con una frase que no es suya, pista de SIBYL sin explicar; Pip y Nela se reencuentran y Nela descansa; Miri esconde la firma y miente, y lo confiesa en el 9 | Elegido por el autor |
| 2026-12-25 | La Central cae, a diferencia de Verdín. Lo que se salva es el hospital, a mano y por turnos | Propuesta de Claude, dentro del plan aprobado |
| 2026-12-26 | Capítulo 9: Miri cuenta sola lo de su firma, al final; el Astillero se transforma de a poco; Puerto Salvia compró un barco sin que Celia lo supiera | Elegido por el autor |
| 2026-12-26 | Inés advierte de la trampa y se la llevan. Contesta el interrogatorio con nombres. Escapa en el 11 y ayuda en el 12 | Idea del autor. Encaja con lo que ya se contó de ella desde el capítulo 3 |
| 2026-12-25 | La portada tiene música propia: suave, misteriosa y que crece de a poco | Pedido del autor |
| 2026-12-24 | Desde el capítulo 3 se viaja entre Faros ya visitados | Propuesta: el mundo ya es grande y las secundarias lo cruzan |
| 2026-12-31 | Las armas suben más lento, salvo los tres primeros niveles, que llegan rápido y de forma gradual; las nuevas empiezan en el nivel 1, cada Núcleo da 40 de experiencia y el Guantelete no llega a la Carga rápida sin el Disparo cargado | Pedido del autor: tenía las armas casi al máximo en el capítulo 2 |
| 2026-12-31 | Boss rush roguelike aparte de la historia: 45 combates como máximo, solo los jefes finales de capítulo llegan a nivel 3, un corazón cada tres combates y vida completa al empezar cada uno | Pedido del autor |
| 2026-12-31 | En el boss rush, una de las tres tarjetas ofrece siempre el Impulso hasta obtenerlo | Pedido del autor |
| 2026-12-31 | En el boss rush se empieza con 8 corazones, caer termina la partida y las 3 cartas de Miri se gastan al ganar | Propuesta de Claude, por confirmar |
| 2026-12-31 | Modo difícil opcional al empezar: misma vida y mismo daño, enemigos algo más rápidos e insistentes, una barrera de 0,3 s y un ataque final para cada jefe de capítulo. Es también el nivel 3 del boss rush | Pedido del autor: «desafiante, mas no injusto o injugable» |
| 2026-12-31 | La barrera empieza cuando el enemigo recibe un golpe, el Disparo cargado la atraviesa y la dificultad no se cambia a mitad de partida | Propuesta de Claude, por confirmar |
| 2026-12-31 | En el teléfono, la cruceta es una sola zona: el pulgar cambia de dirección deslizándose y cada dedo se sigue por separado | Pedido del autor: incomodaba saltar en movimiento y cambiar de dirección |
| 2027-01-02 | En el modo difícil la barrera solo frena los disparos sin cargar: los golpes cuerpo a cuerpo siempre entran | Pedido del autor en sus notas |
| 2027-01-02 | Los cuatro primeros niveles de las armas piden más experiencia; la Llave llega al 3 al vencer a GARM-7 y al 4, en el capítulo 1 | Pedido del autor: su Llave ya estaba en nivel 3 antes de GARM-7. Reemplaza la curva del 2026-12-31 |
| 2027-01-02 | La Encrucijada pierde su Faro y el Campamento conserva el suyo | Pedido del autor: sobraba uno de los dos. Claude eligió cuál |
| 2027-01-02 | En el Relevo, la compuerta se cierra, separa a Rook y a Miri, y se abre para siempre al cortar una pesa | El autor pidió darle una vuelta de tuerca; la idea es de Claude, por confirmar |
| 2027-01-02 | Lo que falta para seguir se ve: una compuerta con el ícono del poder, nunca una pared invisible | Pedido del autor |
| 2027-01-02 | En un Faro se elige entre descansar y viajar, y el viaje se hace sobre el mapa | Pedido del autor: nadie se aprende rápido los nombres de las ciudades. Reemplaza la lista |
| 2027-01-02 | En difícil, Brakk, Inés y el Desagüe también tienen ataque final, y todos los jefes presionan más | El autor los sintió muy fáciles. Los ataques son de Claude, por confirmar |
| 2027-01-02 | El Senescal tiene un único sprite, el del capítulo 12 | Pedido del autor |
| 2026-12-23 | Disparo cargado en el capítulo 2; chips elementales desde el 3 | Propuesta, según la trama |

### Por qué se llama Ferralia

Une *ferrum* (hierro, la industria), *feral* (los animales) y *Feralia*, la fiesta romana de los muertos. En la historia, el último mensaje de los humanos repetía «Feralia». Sus herederos creyeron que era el nombre del mundo.

**Esta explicación es un secreto de la trama.** La documentación la revela, pero no debe aparecer en la portada, la tienda ni el README.

## Plan de trabajo

### Meta 1: el prólogo

Las seis entregas ya tienen una primera versión. Las que siguen sin marcar dependen de que una persona las juegue.

- [ ] **Entrega 1. Control y combate.** Sala de pruebas, Rook, cuatro acciones y una rata. *Lista cuando moverse y golpear se siente bien, aun sin arte final.*
- [x] **Entrega 2. Rook, Miri y la paleta.** Sprites, retratos y baldosas. *Lista cuando retrato y sprite se reconocen como el mismo personaje.*
- [ ] **Entrega 3. Salas 1 a 5.** Vertedero, plaza, pozo, tejados, mapa y guardado. *Lista cuando alguien que no conoce la historia entiende qué preocupa al pueblo.*
- [ ] **Entrega 4. Salas 6 a 8.** Encuentro, persecución y pausa. *Lista cuando Miri sigue a Rook sin atascarse.*
- [x] **Entrega 5. Salas 9 a 12.** GARM-7, Impulso, final y escena de Varro. *Lista cuando cada fase se puede ganar sin recibir daño.*
- [ ] **Entrega 6. Pulido.** Música, inglés, control, táctil y dificultad. *Lista cuando se termina de principio a fin en computador y teléfono.*

### Metas siguientes

- [x] Meta 2a: capítulo 1 (Subsuelo y la Linterna). *Falta la opinión del autor.*
- [x] Meta 2b: capítulo 2 (Yermo de Vidrio y Fundición Crisol). *Falta la opinión del autor.*
- [x] Meta 2c: capítulo 3 (Bombas Anegadas). *Falta la opinión del autor.*
- [x] Meta 2d: capítulo 4 (Aserradero Caída Verde). *Falta la opinión del autor.*
- [x] Meta 2e: capítulo 5 (Refinería Pozo Negro). *Falta la opinión del autor.*
- [x] Meta 2f: capítulo 6 (Cantera Veta Hueca). *Falta la opinión del autor.*
- [x] Meta 2g: capítulo 7 (Química Verdín). *Falta la opinión del autor.*
- [x] Meta 2h: capítulo 8 (Central Jaula de Tormentas). *Falta la opinión del autor.*
- [x] Meta 3: capítulo 9 (Astillero Coraza), el último complejo. *Falta la opinión del autor.*
- [x] Meta 4: captura (capítulo 10), Archivo Hundido (capítulo 11) y regreso. *Falta la opinión del autor.*
- [x] Meta 5: Cumbres Aurelia y los dos finales (capítulo 12). *Falta la opinión del autor.*
- [ ] Meta 6: la partida completa, de corrido, del prólogo a los dos finales.

## Preguntas abiertas

- [ ] ¿Se confirma el destino de Elia que cuenta el capítulo 4? Está en [CAPITULO_4.md](CAPITULO_4.md#11-decisiones-por-confirmar).
- [x] Capítulo 11: cómo despierta Eco, quién es el Buzo Sin Nombre, dónde se completa la seña de Rook y qué se hace con el Cañón Hacedor. *Respuestas en [CAPITULO_11.md](CAPITULO_11.md#14-lo-que-se-decidio).*
- [x] Capítulo 12: quién dejaba caer la tapa, si se juega con Miri, qué pasa con Varro y cómo se toma la decisión. *Respuestas en [CAPITULO_12.md](CAPITULO_12.md#16-lo-que-se-decidió).*
- [ ] ¿Se confirman las decisiones del capítulo 6? Están en [CAPITULO_6.md](CAPITULO_6.md#12-decisiones-por-confirmar).
- [x] Los capítulos 8 y 9 traían personajes de especies que ya usa otro. Volta es un colibrí, Kade un pavo real, Remache un pelícano y Harrow una morsa.
- [x] Hasta dónde llega Inés: la capturan en el 9, escapa en el 11 y ayuda en el 12.
- [x] Barnaby es quien contó Nudo Viejo, el pueblo de Inés. Se descubre en el 11. Ver [CAPITULO_9.md](CAPITULO_9.md#14-lo-que-cambia-más-adelante-por-inés).
- [ ] La vida de Rook: desde el capítulo 7 cada uno trae ocho engranajes en vez de dieciséis. Con todos se llega a 27 puntos.
- [x] Eco es un fragmento de SIBYL. El autor eligió insinuarlo en el capítulo 8; se descubre en el Archivo Hundido.
- [ ] ¿Se aprueba el reparto de poderes elementales de Eco (ver DISENO_TECNICO)?
- [ ] ¿Se mantienen los nombres Tasadores y Cogsend?
- [ ] ¿Conviene el Impulso a mitad del jefe o como premio al final?
- [ ] ¿Qué nombre legal va en el aviso de derechos de autor?

## Autoría

La obra nace de una idea del autor. Conviene dejar claro qué aportó cada parte, porque la protección legal del material hecho con IA todavía es incierta.

- **Del autor:** premisa, mundo, trama completa, relación entre protagonistas, identidad ambigua de Rook, estructura de los ocho centros con sus dos mitades, giro de las ruinas, las dos IA opuestas, dilema y finales, referencias, elección del título.
- **Con asistencia de IA (Claude):** nombres propios, redacción de diálogos, detalle de salas y jefes, el origen de la palabra Ferralia y la documentación.
- **Con Google Playground:** primer diseño visual de Rook y Miri.

Mientras más reescriba y edite el autor, más sólida es su autoría sobre el texto final.

### Idea original, en palabras del autor (2026-12-06)

Transcripción sin corregir. **No se edita:** es el registro de origen de la obra.

> Quiero un mundo abierto 2d metroidvania post apocaliptico con personajes similares en estetica y personalidad a solatorobo:red the hunter.
>
> Quiero armamento a corto y largo alcance con enemigos que dependan de explotar las distintas mecanicas, armas y habilidades que iremos consiguiendo en el camino, las habilidades me gustaria que fueran similaes a Tevi, Hollow knight y silksong, megaman saga x y metroid (super metroid, metroid fusion o zero mision).
>
> La historia es la siguiente, similar a solatorobo, los humanos no existen han pasado miles de años y gobiernan razas animales antropomorficas anime. El mundo esta sumido en un casi colapso industrial, te da igual al principio pero conoces a un personaje femenino escapando que es hija de uno de los empresarios que esta por provocar un colapso industrial mundial, ella será el impulso del protagonista a investigar al principio, seguir adelante, comenzar a armarse de armas y habilidades que son vestigios de una antigua humanidad, descubre que la humanidad ya había estado al borde del colapso pero que de alguna manera desconocida logro salir adelante, tu nueva amiga (que sera el impulso emocional y afectivo del protagonista, que debe ser un protagonista cuyo aspecto debe ser dificil de deducir mas que nada no quiero que sea facil asumir el genero del protagonista) es tu informante de las operaciones de su padre aveces te acompaña en misiones y la debes proteger otras se queda dando inteligencia en la base, a medida que avanza la historia empiezas a planear sabotear los 8 complejos industriales que mas daño le hacen al planeta buscando frenar lo inebitable, obviamente (ademas de los jefes del prologo y los primeros capitulos) cada centro de aquellos esta dividido en dos partes, me gustaria que estos 8 centros furan tipo lo siguiente: avanzar, encontrar a un subjefe o supervisor del resinti, derrotarlo, conseguir una habilidad que te permita seguir adelante, luego seguir avanzando y llegar al jefe del area o gerente y este ultimo te de pistas para el siguiente punto y un arma o mejora de estadisticas permanentes por medio de un objeto. Luego de explotar los 8 centros y avanzar, te capturan unos matones de la industria (de nombre ia ingenioso creado por ti y vinculado al desastre del que se enterará el protagonista en esta segunda parte posterior a destruir los 8 centros), terminan lanzandote al mar, escapas de ahogarte y encuentras por giro del destino ruinas de la civilización anterior (humana) luego exploras consigues algunas armas y habilidades que potencian mucho tus competencias, matas algunos jefes dos almenos 3 sub jefes en toda esta area, te enteras que la humanidad no logro realmente sortear esta dificultad, que estalló una guerra por recursos que los anillquilo y fue el reset provocado por el fin de la humanidad lo que dio el respiro al resto de especies para progresar a lo que son hoy, pero estan repitiendo el mismo error, entonces entre la decepción conoces una ia de aquella epoca, es la que advirtió de todo pero nadie le hizo caso porque "en tiempos de guerra por escasez la razón es lo ultimo en la lista de comprobaciones", pero aun no estalla la guerra en la realidad del protagonista, logra entrar en contacto con su compañera, ella alcanza a hablar con el, el le cuenta sus dudas, descubrimientos y preocupaciones, ella lo relaja con un consejo sabio luego escucha en la llamada que alguien entró a buscarle y se corta abruptamente la transmisión, el protagonista debe subir cuanto antes de vuelta a donde estaba su centro de operaciones improvisado, al llegar investiga donde se llevaron a su doncella, descubre que esta en la mansion del dueño de las principales compañias de las que explotaste los centros. Al final avanzas por la zona final te enfrentas a la ia de la compañia que es opuesta a la que conozciste altes porque esta solo cargada con datos de la era actual y no de los humanos o civilización anterior y sus errores y eliges al final si matar o no al padre de la joven, por un lado es responsable de todo pero por otro estaba en desconocimiento.
>
> Puedes ir armando vida de npcs en el medio del juego, algun que otra verdad a medias algun giro de trama y al final dependiendo si matas al dueño de las compañias puedes progresar en la relación con la chica o sepultarla, porque pese a lo que hizo y que sabe que tu decisión de matarlo fue fundamentada era su padre, y si lo dejas con vida que el hombre se recupere entienda tus razones y pueda buscar fuentes alternativas y diplomaticas para evitar repetir el error de la humanidad. Esa es la trama del juego, ideal que el protagonista sea de raza canis (camino) y su ayudante de desarrollo afectivo sea Felin (felino). El resto ya los desarrollas como creas mejor.

## Registro de cambios

Lo más nuevo va arriba. Cada entrada dice qué cambió, por qué y qué archivos tocó.

### 2027-01-02 · Cardo, el Cabeceador, las huidas y la llama de Candil

- **Pedido:** ocho notas del autor, jugando los capítulos 4 y 5 en Difícil.
- **Casas altas y La orilla verde:** se bajaba por una escalera y se volvía por una puerta lateral. Ahora se vuelve subiendo por la misma escalera. Lo mismo con el teleférico del Tendido y la caseta del lago.
- **Las chapas:** la enredadera estaba en medio de la sala y se saltaba. Ahora tapa la salida entera.
- **Cardo, en Difícil:** tira tandas de tres sierras. Unas ruedan por el suelo; las que vuelan se clavan en la pared, tiemblan y salen otra vez hacia Rook. Descansa menos.
- **El Cabeceador, en Difícil:** su gas envenena y avanza hacia Rook, él sabe encenderlo, sus picotazos apuntan adonde Rook va y siempre levantan una ola. Estrena ataque final, «El campo respira».
- **Huidas:** lo que persigue a Rook quita la mitad de la vida total, en todas las dificultades: la oficina de Crisol, la presa, la última corta, el derrumbe de la veta, la Torre de Lucanne y la subida del capítulo 11. Las crecidas del Cauce quedaron igual: ahí se espera en un refugio, no se huye.
- **Barro, petróleo y grano:** hunden un tercio más rápido. En Difícil, el doble que antes.
- **La Linterna:** el brote de Miri va sobre la radio, en todas sus escenas.
- **Candil:** la llama es una animación con chispas y luz que respira. La noche en que se apaga se ahoga, intenta volver varias veces y queda humo.
- **Jugador automático:** se trababa en Los anillos porque cuatro instrucciones de capítulos distintos se llamaban igual y la última pisaba a las otras. Ahora un nombre repetido falla al empezar. También aprendió a vencer al Desagüe.
- **Archivos principales:** `src/systems/pursuit.ts`, `src/entities/bosses/cardoSaws.ts`, `src/entities/bosses/nodder.ts`, `src/story/eternalFlame.ts`, `tools/art/eternalflame.py` y `src/story/sprout.ts`. **Pruebas:** `node tests/hard.mjs cardo,nodder` y `node tests/rules.mjs`.

### 2027-01-02 · El viaje en la Draga, Miri en el agua y la salida hacia Rattigan

- **Pedido:** tres notas del autor. La salida del conducto hacia Rattigan se veía cortada, como un precipicio; el viaje en la Draga no se leía como un viaje en barco; y Miri se hundía donde Rook flota. También pidió que el Impulso empuje menos en el agua.
- **Salida hacia Rattigan:** `u_climb` era la única sala más angosta que la pantalla. Ahora la pared y el pasillo llegan hasta el borde.
- **Viaje (C4-02):** la Draga se dibuja entera, a la escala de Rook. Zarpa del muelle de Puerto Salvia, y el pueblo, el bosque y los tocones corren hacia atrás mientras conversan, con rueda de palas, espuma, humo y motor. Al amanecer entra al muelle de la Tala con los dos a bordo, y bajan. El diálogo no cambió.
- **Agua:** Miri flota y nada detrás de Rook en toda agua limpia, con dibujos de nado propios, también en bata. El Impulso empuja la mitad.
- **Para otras escenas:** `prelude` en una sala hace que la primera vez se pase antes por otra, con un cartel del momento; `backdrop.sail()` hace correr todos los planos del fondo.
- **Archivos principales:** `src/story/voyage.ts`, `tools/art/ship.py`, `src/systems/buoyancy.ts`, `src/entities/miri.ts` y `src/entities/wade.ts`. **Pruebas:** `node tests/water.mjs` y `node tests/rules.mjs`.

### 2027-01-02 · Los consejos se eligen: siempre, una vez o ninguno

- **Pedido:** nota del autor. Poder elegir, en Opciones y al empezar, si los consejos de abajo salen siempre, una sola vez o nunca; avisar que el juego tiene muchas habilidades y recomendar dejarlos a quien juega por primera vez.
- **Resultado:** «Nueva partida» pregunta por la dificultad, la brújula y los consejos. Empieza en «Siempre», como hasta ahora.
- **Decidido por Claude:** en «Ninguno» se sigue diciendo qué habilidad falta y por qué una salida está cerrada, para que nadie quede atascado. «Una sola vez» cuenta por partida, y pasar corriendo no gasta el consejo.
- **Archivos principales:** `src/ui/tips.ts`, `src/ui/menu.ts` y `src/i18n/tips.ts`. **Prueba:** `node tests/tips.mjs`.

### 2027-01-02 · Miri en bata, con pantuflas

Pedido del autor: con la bata de Promedio, Miri ya no lleva sus botas, sino pantuflas de hospital. Son de un verde gris algo más oscuro que la bata, con suela clara, y abiertas atrás. Tampoco lleva la malla oscura: se le ve el pelaje de las piernas, el tobillo y el talón. El cambio está en todas sus acciones (`gowned`) y en los dos acabados: `tools/art/hojas/codigo/miri.py` para el fino y `slippers` en `tools/art/people.py` para el clásico. Miri de calle conserva sus botas.

### 2027-01-02 · Miri pisa los mismos suelos que Rook

- **Pedido:** nota del autor. Al volver a la Plaza con Miri, ella atravesaba la losa rota y caía; pidió corregir también los suelos parecidos.
- **Resultado:** todo lo que sostiene a Rook sin ser baldosa (losas, tapas, puentes de tronco, hielo, peldaños, nenúfares, balsas, vagonetas, bombas, grúas) sostiene también a Miri, en todas las salas. Ahora ella sube con Rook a lo que se mueve; antes lo esperaba en la orilla o lo seguía volando.
- **Archivos principales:** `src/systems/footing.ts` y `src/entities/miri.ts`. **Prueba:** `node tests/footing.mjs`.

### 2027-01-02 · Catorce notas del autor sobre los capítulos 2 y 3

- **Salidas:** las que piden un poder o esperan a la historia se cierran con una compuerta que muestra qué falta, y se abre delante de Rook cuando vuelve con él.
- **Faros:** menú para descansar o viajar. El viaje se elige en el mapa, de Faro en Faro, con las misiones y lo que falta explorar a la vista.
- **Modo difícil:** los jefes avisan y descansan menos. Brakk («Fin del turno»), Inés («Tasación total») y el Desagüe («Cuarenta años de una vez») estrenan ataque final, que sale antes de que la pelea llegue a la mitad. El fuego de la huida de Crisol acelera si se queda atrás. Inés deja menos tiempo libre también en normal.
- **Errores:** el remolcador no tenía salida; en la Draga se caía al agua sin fin; los consejos salían lejos de lo suyo; el del balde salía sin balde; en las Esclusas internas el agua subía por encima del piso.
- **Se entiende mejor:** marca sobre las ruedas que giran, y ya no hay ruedas rojas de adorno; junto al chip y a las armas está la tecla que los cambia, y el ícono del chip adelanta cuál usará Eco.
- **Sin validar por una persona:** la dificultad nueva de esos jefes y de la huida.
- **Archivos principales:** `src/systems/exitGates.ts` y `network.ts`; `src/ui/travel.ts`; `src/entities/hard.ts` y `ultimate.ts`; `src/entities/bosses/brakk.ts`, `ines.ts` y `drain.ts`. **Prueba:** `node tests/signals.mjs`. Cómo funciona: [DISENO_TECNICO.md](DISENO_TECNICO.md#faros).

### 2027-01-02 · Treinta y siete notas del autor sobre el prólogo y los capítulos 1 y 2

- **Orientarse:** carteles que dicen qué hay hacia cada lado, una lupa sobre lo que se puede examinar, marcas sobre quien tiene una misión y escotillas que se ven abiertas o cerradas.
- **Cuaderno:** el mapa se dibujó de nuevo, con la forma real de las salas, leyenda, destino y misiones secundarias. La Colección va por región; las Misiones, en pendientes y completadas.
- **Avisos:** más chicos, y los de juntar o vencer dicen cuántos van. El registro de la partida es una tabla que se recorre. Cada estado que se suma lo dice sobre la cabeza de Rook.
- **Escenas:** nadie se arrastra. Había dos causas: Miri perdía la animación mientras una escena la llevaba, y los demás se movían sin una de caminar. En el despacho se entra y se sale por los lados.
- **Niveles de arma:** los cuatro primeros, más repartidos. Una partida guardada conserva su experiencia, pero puede bajar un nivel.
- **El Relevo:** ahora separa a Rook y a Miri, y Rook abre el paso para los dos.
- **Rompecaravanas:** después de atragantarse con una carga, ataca toda la arena antes de volver a mostrar la boca. Se esquiva sin habilidades.
- **Arreglos:** escorpión y buitre con dibujo nuevo; arañas que ya no vuelan; el tren de la Estación; la Estancada, sin olas; consejos que salían a otra altura; la bomba unida a su tubería; las reglas que miden hasta el agua; la carga, pegada al Guantelete; los pilares, hasta el techo; y un Faro menos.
- **Modo difícil:** la barrera ya no frena los golpes cuerpo a cuerpo.
- **Sin validar por una persona:** el ritmo nuevo de los niveles y la dificultad del Rompecaravanas.
- **Archivos principales:** `src/systems/signs.ts`, `beckon.ts`, `givers.ts` y `hatches.ts`; `src/ui/map/`; `src/story/walking.ts` y `relay.ts`; `src/data/regions.ts` y `signs.ts`; `tools/art/wayfinding.py` y `gauntlets.py`. **Pruebas:** `node tests/notebook.mjs` y `node tests/relay.mjs`. Cómo funciona: [DISENO_TECNICO.md](DISENO_TECNICO.md#carteles-marcas-y-avisos).

### 2026-12-31 · Modo difícil

- **Qué es** (pedido del autor): al elegir «Nueva partida» se pregunta Normal o Difícil. Queda guardado con la partida y se ve en el Estado del cuaderno.
- **Igual que en Normal:** la vida de todos y lo que quita cada golpe.
- **Enemigos:** se mueven un 12 % más rápido y esperan menos entre ataques. Tras recibir un golpe, 0,3 s sin que les entre otro: apretar sin pausa ya no sirve. El Disparo cargado sí entra.
- **Ataque final:** cada jefe de capítulo tiene uno, con nombre propio. Avisa 1,2 s con la sala a oscuras y su nombre en pantalla, y al terminar el jefe queda cansado. El primero llega a los 9 s y se repite, como poco, cada 18 s.
- **Boss rush:** el nivel 3 usa la misma barrera y los mismos ataques finales, y conserva su velocidad, que ya era mayor.
- **Sin validar por una persona:** si la dificultad es justa. La prueba solo confirma que cada ataque tiene un camino para esquivarlo caminando y saltando, sin habilidades.
- **Archivos:** `src/entities/hard.ts`, `src/entities/ultimate.ts`, `src/systems/finale.ts`, `src/i18n/hard.ts` y el `finisher()` de cada jefe. Cómo funciona: [DISENO_TECNICO.md](DISENO_TECNICO.md#modo-difícil). **Prueba:** `node tests/hard.mjs`.

### 2026-12-31 · Eco, ficha 105

El retrato de Eco combina las placas y las aletas articuladas de `src/assets/intro.mp4` con los tonos fríos, el borde inferior y la perspectiva más frontal del dibujo original. Las aletas recuperan el gris azulado del original. La lente turquesa sigue sin párpado. Se actualizan `tools/art/retratos/eco.png`, los atlas y la lámina del reparto. El sprite y el retrato clásico se conservan.

### 2026-12-31 · Boss rush: una partida aparte, de jefe en jefe

- **Qué es** (pedido del autor): un modo roguelike en la portada, «Boss rush». Rook empieza sin habilidades, elige entre tres rivales al azar y se lleva el premio de la tarjeta: un nivel para un arma, un arma o una habilidad. Cada tarjeta muestra la cara, el nivel y el premio; el detalle se lee al moverse.
- **El Impulso está siempre a mano** (pedido del autor): una de las tres tarjetas lo ofrece desde el primer combate, hasta que Rook lo consigue.
- **Duración:** los 13 jefes finales vuelven en nivel 2 y nivel 3. Los otros 43 rivales aparecen una sola vez, y caben seis por partida: entre 39 y 45 combates. Se gana con los 13 vencidos en nivel 3.
- **Niveles:** el rival vive más rápido (reloj, pasos y esperas). La vida no cambia.
- **Vida:** 8 corazones al empezar, uno más cada tres victorias, y cada combate empieza con la vida completa. Si Rook cae, la partida termina.
- **Ningún rival exige un poder.** Los que en la historia lo piden tienen otra salida solo en este modo, más lenta, y la tarjeta avisa qué falta.
- **Cartas de Miri:** a veces queda una al ganar. Con tres se la puede llamar: vuela, esquiva, tira bombas y nada la lastima. Entra con un globo desafiante y festeja con otro. Las cartas se gastan al ganar. El Trueno y Tomás no se vencen a golpes: ahí no se ofrece.
- **Guardado:** solo, después de cada combate, aparte de la historia. El código Bronya vale para una partida nueva de este modo.
- **De paso:** quien caía por un hueco durante una escena podía quedar para siempre bajo el suelo, también en la historia. Ya vuelve arriba.
- **Archivos:** `src/rush/`, `src/scenes/rush.ts`, `src/i18n/rush.ts`, `tools/art/rush.py` y la acción `bomb` de Miri. Cómo funciona: [DISENO_TECNICO.md](DISENO_TECNICO.md#boss-rush). **Prueba:** `node tests/rush.mjs`.

### 2026-12-30 · Revisión de 17 fichas de diálogo

Se retocaron los retratos 038, 041, 043, 057, 065, 068, 070, 075, 077, 089, 091, 099, 103, 105, 106 y 107 en `tools/art/retratos/`. Se corrigieron gestos, reflejos y perspectivas, y se rediseñaron las lentes de los drones y de la Raíz Madre. Se regeneraron los atlas y la lámina del reparto.

La ficha 076 conserva su número. Se retiró `marine.png` y su registro en `painted.py`. En `dialogueBox.ts` el Marino usa el ancho libre del panel y en `barks.ts` aparece su nombre. Al cambiar de interlocutor vuelve el retrato correspondiente.

### 2026-12-30 · Miri con la bata 206

En el acabado fino, la ficha 117 (`tools/art/retratos/miri_gowned.png`) muestra a Miri con la bata verde y la mirada apagada. Las líneas de Miri en `average.ts` y `calm.ts` usan el gesto `gowned` desde que le dan la bata en C7-05 hasta la palanca en C7-10. En la enfermería aún viste de calle. Al volver a la Linterna recupera su retrato habitual. El cambio se aplica por línea, también en las frases breves de `barks.ts`. En `faces.py` el acabado clásico conserva la cara habitual.

### 2026-12-28 · Nadie queda sin salida

- **Qué pasó:** un amigo del autor cruzó el foso de Bajo el pozo rebotando en las púas (Impulso, picada, repetir), llegó al Rompecaravanas sin el Recuerdo y no podía ganar ni volver.
- **«Volver al último Faro» y «Volver al último punto de control»** ahora son opciones distintas, en la pausa y en la derrota. Antes la primera llevaba al punto de control, que se guarda solo al entrar donde un jefe.
- **La picada ya no rebota en las púas.** Sí en enemigos y boyas.
- **Ocho pasos piden el poder que hace falta más allá** (`src/data/passes.ts`) y dicen cuál es y dónde se aprende. Una partida que ya quedó del otro lado sigue desde un Faro con camino hacia ese poder, sin perder nada.
- **Los jefes avisan qué poder falta** (pedido del autor). Rompecaravanas (Disparo cargado y Recuerdo), Cardo (Viento) y Varga (Taladro) no se pueden vencer sin él: el aviso queda toda la pelea y dice dónde buscarlo. Al volver con el poder, la pelea empieza de cero, con sus escenas. Gully, Corwen, Inés en el horno, la Raíz Madre, Grit, Kade, Harrow en la rampa y Aire se pueden vencer igual: avisan unos segundos que costará más esfuerzo.
- **Quien cerraba el juego justo después de vencer a Hackett, a la Raíz Madre o a la Última Orden** perdía el poder que venía en la charla. Lo recibe al continuar.
- **Archivos:** `src/systems/rescue.ts`, `src/data/passes.ts`, `src/scenes/game.ts`, `src/scenes/ui.ts`, `src/scenes/title.ts`, `src/entities/aerial.ts` y `src/story/bosses.ts`. **Prueba:** `node tests/rescue.mjs`.

### 2026-12-27 · Viñeta en la intro

- **Los bordes del video se oscurecen con suavidad,** para que se sienta como un recuerdo. Lo pidió el autor. Es una capa de `src/style.css`: el archivo del video no cambió.
- **Los avisos «Pulsa cualquier botón…» usan Jersey 10,** la letra del juego.

### 2026-12-27 · Pantalla completa y aviso con la letra del logo

- **El juego llena la ventana.** Antes solo crecía por números enteros (2 veces, 3 veces) y en muchas pantallas quedaba un marco negro grande. Ahora ocupa lo mismo que el video; solo quedan franjas si la ventana no es 16:9.
- **Los pixeles siguen parejos:** con un aumento no entero, el cuadro se copia al entero siguiente y se reduce suavemente (`src/ui/screen.ts`).
- **El aviso usa la letra y la sombra del título,** aparece, se lee y se desvanece en 5 segundos.
- **Nada espera un botón.** Si el navegador bloquea el sonido, el video empieza mudo: el primer botón le da sonido y el siguiente lo salta. Reemplaza la espera de «Pulsa cualquier botón».
- **Pruebas:** `node tests/screen.mjs` y `node tests/intro.mjs`.

### 2026-12-27 · La brújula se elige al empezar

- **«Nueva partida» pregunta «¿Activar la brújula desde el principio?»** con Sí, No y Volver. Lo pidió el autor.
- **El cursor empieza en lo que ya estaba elegido** (No, la primera vez), para no encenderla sin querer. Se sigue cambiando en Opciones. «Continuar» no pregunta.
- **Archivos:** `src/ui/menu.ts`, `src/scenes/title.ts`, `src/i18n/compass.ts`, `tests/compass.mjs`, `tests/skin.mjs` y `tests/intro.mjs`.

### 2026-12-27 · Aviso de proyecto independiente

- **Antes del video sale «Este es un proyecto independiente de MecanicoDeConfianza»,** abajo a la derecha sobre negro, durante 4 segundos. Lo pidió el autor.
- **Un botón durante el aviso pasa directo al video,** con sonido. Si el navegador lo bloquea, el aviso sigue visible junto a «Pulsa cualquier botón».
- **Archivos:** `src/ui/intro.ts`, `src/style.css`, `src/i18n/es.ts`, `src/i18n/en.ts` y `tests/intro.mjs`.

### 2026-12-27 · Video de presentación

- **El juego abre con la intro anime del autor** (35 segundos, `src/assets/intro.mp4`) y después pasa a la portada. Cualquier tecla, clic, toque o botón del control la salta.
- **El navegador no deja sonar nada hasta el primer gesto.** Si lo bloquea, aparece «Pulsa cualquier botón» y el video empieza ahí, con sonido (`src/ui/intro.ts`).
- **La tecla que salta no llega al menú,** para no empezar una partida sin querer. El volumen es el de Música.
- **Peso:** se comprimió de 25,9 a 6,2 MB en 1080p (H.264, CRF 24), porque va dentro del HTML. Cada HTML pasó de 19 a 27 MB.
- **Pruebas:** `node tests/intro.mjs`. Las demás entran directo a la portada; con `?test&intro` se ve el video.

### 2026-12-27 · El final bueno, con notas del autor

- **El reencuentro es más largo.** Miri cuenta la noche del secuestro, quién se paraba del otro lado de su puerta y por qué volvió pudiendo irse.
- **Caras nuevas** para Miri y Rook: `quien[cara]:` en el guion elige cuál (`portrait/miri_cry`, `portrait/rook_moved`…).
- **La Linterna,** de nuevo: la escena de Miri y Rook es el principio de algo más que una amistad.
- **Créditos con imágenes:** nueve cuadros vivos, en las salas `fe_1` a `fe_9` (`src/story/credits.ts`).
- **La escena del Archivo** va después de los créditos y da pistas: la lista, el décimo punto, la seña en la puerta y el farol azul.
- **Cinco temas,** todos en mayor: `hope`, `dawn`, `vow`, `bloom` y `journey`.

### 2026-12-27 · La decisión del Despacho

- **Las opciones no se veían:** el aviso se escondía durante las escenas. Ahora la pregunta está en pantalla, con la tecla para sí y la tecla para no (`src/ui/verdict.ts`).
- **Miri se pone en el medio.** Bajar el arma alcanza con una vez; para disparar hay que insistir tres.
- **Más de Aldric antes de decidir:** las ocho chimeneas, Elia y la carta que Miri le mandó sin remitente en el capítulo 4.

### 2026-12-27 · Diecinueve notas del autor sobre el capítulo 12

- **El Reparto no deja encerrado a nadie.** Se usa con E, no ataca y no se pierde. Un cable muestra qué mueve cada toma. La cuenta nueva `tests/shares.mjs` encontró cuatro salas con trampa además de las anotadas: se les agregó por dónde volver.
- **MERIDIAN, rehecho en la primera fase:** flotaba más alto de lo que llegan los golpes; ahora baja hasta el suelo. Siempre recibe daño, suelta sus cargas a golpes, no se pega a Rook y avisa antes de tirar.
- **El Directorio** aparece con más pausa y avisa quién sigue. **Varro** ataca menos seguido, siempre recibe daño y tarda más en volver a etiquetar.
- **Bolitas de fase** sobre la vida de todos los jefes que tienen más de una.
- **Brújula:** «Cuatro puertas» empieza al terminar el capítulo 11 y manda a la Linterna.
- **Menús:** sostener una flecha avanza cada vez más rápido. En la pausa se puede reiniciar la sala.
- **Radio:** se ve quién habla desde lejos.
- **Miri** nunca se ve como Rook, y no usa sus armas. La mochila muestra cuánto le queda.
- **Escenas:** Pip ya no atraviesa la tarima, y Perpetua no queda delante de una armadura.

### 2026-12-27 · Capítulo 12 completo: Cumbres Aurelia

- **Treinta y cinco salas y siete lugares viejos cambiados** para los finales. Cuatro alas en cualquier orden, seis enemigos, cuatro guardianes y dos jefes de tres fases: Varro y MERIDIAN.
- **La regla es repartir.** Las cargas se sacan de un lugar y se ponen en otro; nunca hay más.
- **Poderes:** Reparto, la mochila MK-12 de Miri y el último nivel de cuatro armas.
- **Se juega con Miri** cuatro salas, sin armas.
- **Decisiones del autor:** la tapa la dejaba caer Aldric; Varro queda vivo; la decisión se toma con los botones.
- **Dos finales que se caminan,** *Óxido* y *Amanecer*, con créditos. Después vuelve la víspera y la portada cambia según lo visto.
- **Tres misiones principales y cinco secundarias.** Tres personajes nuevos: Hipólito, Eusebio y Perpetua.
- **Catorce temas nuevos** y trece fondos, con la plaza de día.
- **Prueba nueva:** `tests/aurelia.mjs`. El jugador automático recorre el capítulo entero y los dos finales.
- **Sin validar por una persona:** la dificultad de los guardianes y de MERIDIAN, si el Reparto se entiende sin ayuda, si el pasillo a oscuras se hace largo, el ritmo de los finales y la música. El jugador automático usa vida infinita. Tampoco se jugó todavía el juego de corrido desde el prólogo.

### 2026-12-25 · Treinta y ocho notas del autor sobre los capítulos 4, 5 y 6

- **Armas nuevas con niveles:** Lanza de fuego, Martillo sísmico y Disco sierra, con cinco técnicas cada una. Las minas ruedan hacia el enemigo y se detonan de un disparo.
- **Cinco estados** que se juntan: quemadura, veneno, ropa mojada, miedo y aturdimiento.
- **Dificultad que crece** con la vida y las armas de Rook. Enemigos con más ritmo. Púas y agua también los matan a ellos.
- **El Metal que Despertó, rehecho:** las columnas quedan mudas después de un choque, un sonar obliga a quedarse quieto y demasiados golpes seguidos la sueltan antes.
- **Petróleo:** los charcos se encienden con una chispa y el Alquitrán arde.
- **Escenas sin cortes:** Hackett duda y pregunta antes de contar lo que sabe, donde fue vencido. Miri entra por la ventana del Aserradero a la vista. Rook camina en vez de aparecer. La tumba de Elia queda en silencio y Miri se queda ahí un rato más.
- **La viga y el derrumbe, rehechos:** Rook queda encerrado y a oscuras, Miri ayuda desde afuera y la huida tiene conversación, piedras que caen y una salida que se ve.
- **Oscuridad:** el Ala Cerrada no recupera la luz y sus sombras vuelven por la espalda; la Geoda y Oído Nueve son más oscuros. Eco muestra miedo. Un aro indica cuándo la luz hace efecto.
- **Música** para subjefes, para jefes y para lo que caza a oscuras.
- **Correcciones:** error de la Chispa (documentado en [DISENO_TECNICO.md](DISENO_TECNICO.md#errores-que-ya-pasaron)), contrapesos, camino de Miri, Garfio de argolla en argolla, bandejas que ahora siguen el soplido, brújula hacia un lugar sin salida, luz de Eco apagada después de Inés, puerta que no cerraba nada, carga sísmica que cargaba también el disparo y losa que seguía crujiendo en el suelo.
- **Sin validar por una persona:** la dificultad de los jefes y si los estados se sienten justos.

### 2026-12-25 · Música con instrumentos grabados

- **Pedido del autor:** conservar los temas, pero que dejaran de sonar a Atari y se acercaran a PlayStation 1, con arreglos como los de *Solatorobo*, *Mega Man Zero*, la saga *X* y *Hollow Knight*.
- **Los 37 temas** conservan su melodía y ahora la tocan instrumentos reales: piano, cuerdas, acordeón, flautas, guitarras, coro, batería y percusión de mano, entre 50 instrumentos y 35 golpes.
- **Arreglos nuevos:** acordes, contracantos, bajos que se mueven, secciones intermedias y percusión que varía. Cada zona tiene su grupo de instrumentos y su sala: seca en la Linterna, enorme en la Cámara.
- **Los cambios de tema se funden** en vez de cortarse.
- **Opciones → Estilo de música** alterna entre la nueva y la original.
- **Página para escucharla sin jugar:** `npm run listen`, con botón para comparar antes y ahora.
- **Corrección:** en la portada, los últimos renglones de Opciones quedaban fuera de la pantalla.
- **Falta** la opinión del autor: las pruebas miden volumen y choques de notas, no si un tema emociona.

### 2026-12-26 · Transiciones, apoyo y fondos

- **Pedido del autor:** que el mundo no cambie de golpe, que nada flote y que los fondos se vean mejor y se entiendan. Antes de tocar nada se estudió percepción, continuidad y arte de escenarios. La teoría, las reglas y las fuentes están en [PERCEPCION_Y_ARTE.md](PERCEPCION_Y_ARTE.md).
- **Fondos nuevos en los 83 lugares del juego,** con cuatro planos cada uno. Pesan 3,3 MB y se leen solo cuando hacen falta.
- **Telón nuevo:** con borde difuminado y un ritmo para cada tipo de paso. El ojo se adapta entre un lugar claro y uno oscuro.
- **El día y la noche se funden.** Un lugar recuerda cómo lo dejó Rook; si cambió, se lo ve cambiar.
- **La botadura de *La Capitana* ya no salta al mar:** la costa se va corriendo por atrás, una ola barre la cubierta y del otro lado están la misma torre y el mismo cielo. Harrow baja por una escotilla.
- **Nadie se vuelve transparente.** Entradas y salidas de veinte escenas pasan por puertas, sombras, escotillas o botes.
- **Los jefes que explotan se rompen en pedazos;** los que se rinden se quedan quietos antes del corte. Las oleadas caen del techo y las compuertas, desde arriba.
- **721 plataformas y 146 bloques sueltos** tienen ahora postes, cadenas, escuadras o ramas. Lámparas, hamacas y caños vienen de algún lado.
- **Pruebas nuevas:** `tests/afloat.mjs`, y las opciones `--saltos` y `--pelicula` de `tests/run.mjs`.
- **Corrección:** los troncos de la última corta (capítulo 4) quedaban quietos en el aire en vez de caer.
- **Sin validar por una persona:** si los tiempos se sienten bien y si algún fondo compite con lo que se juega.

### 2026-12-26 · Veinticinco notas del autor sobre los capítulos 8 a 10

- **Barcos inclinados:** el dibujo bajaba para un lado y Rook resbalaba para el otro, en el Casco Vacío y con Harrow. Ahora coinciden, y Rook resbala con los brazos abiertos en vez de caminar solo. En el Varadero se ve hacia dónde corre el agua.
- **Partida trabada tras perder:** si el jefe cambiaba de fase justo al caer Rook, su diálogo quedaba abierto en la partida siguiente. Corregido para todos los jefes.
- **Bucles entre salas:** la salida por la que se entró no funciona hasta soltar la flecha.
- **Brújula:** ya no propone salidas que dejaron de existir. El tren nocturno vuelve a pasar después del capítulo 5, así Candil se puede visitar a pie.
- **Puertas en medio de la nada:** la de tiza de los Libros, el mamparo del mástil, el del Casco tres, la raíz de las Esclusas y la de Hielo y brasa ahora llegan al techo. La compuerta de la proa cierra la puerta de entrada.
- **Se ve por dónde se baja:** escotilla y escalera en el Entrepuente, escalera en la Bobina.
- **Cajas:** Rook ya no tiembla encima. **Sacos de Grano:** rotos, dejan pasar los disparos. **Silo:** la plataforma que no llevaba a nada es ahora un atajo entre dos pisos.
- **Ventiladores:** los de adorno tienen otro dibujo, y lo que la Chispa mueve chisporrotea al pasar cerca.
- **Harrow en cubierta:** de frente casi no recibe daño, señala dos veces a media vida y ordena una andanada que solo deja dos huecos, uno a su lado.
- **Escenas:** sin Eco, el farol lo lleva Miri. Del collar del Trueno sale un cable que lleva a la mansión de Kade. La esclusa se abre, Rook nada y el agua baja. A Lía se la ve, y lleva dos faroles. El brote sigue en la mesa, y «Hablar» aparece donde está cada quien.
- **Diálogos más claros:** el farol, la lista de nombres de Eco y el papel de Barnaby. **Retrato nuevo** de Simón.
- **Prueba nueva:** `tests/playnotes.mjs`.
- **Sin validar por una persona:** si Harrow quedó con la dificultad justa y si la luz de Miri alcanza en la Jaula.

### 2026-12-26 · Capítulo 11 completo: Nadie ascendió

- **Treinta y cuatro salas** en nueve zonas: la Escuela, la Avenida, el Refugio, la Plaza, la Estación Ascenso, el Reparto, el Silo, el Archivo y la subida. Tres subjefes (Centinela de Ración, Coro de Alarmas y Buzo Sin Nombre) y dos jefes: Cancerbero-1, en dos fases, y El Último Argumento, en tres.
- **La regla es encender.** Donde hay luz no hay agua. Farolas que se cansan, que se turnan y una boya en la que se rema; tambores que flotan hasta que les falta el agua.
- **Poderes:** Traje de buceo, Aletas de rescate, Foco de fondo, Salto espiral y Cañón Hacedor.
- **Dos misiones principales y cinco secundarias.** Once lugares del mundo de arriba se abren con lo aprendido abajo.
- **Decisiones del autor:** Eco despierta en la escuela, al apoyarlo en su cuna; el Buzo es el traje vacío de Tomás, el dueño del guantelete; la seña de Rook se completa en la noche trece, o en la llamada para quien no la encontró; el Cañón da un disparo por Faro y el juego se puede terminar sin usarlo.
- **Se dice la verdad del juego.** SIBYL la cuenta con las luces de su sala. El mural lo pintó una madre para que un niño no tuviera miedo.
- **Quince temas nuevos.** La Linterna queda en silencio mientras Miri no vuelva.
- **Para todo el juego:** entre dos cosas cercanas se usa la que está más cerca, y las escenas pueden moverse al compás de cada renglón.
- **Sin validar por una persona:** la dificultad, si nadar y caminar en la misma sala marea, si se entiende que la luz aparta el agua, el ritmo de la escena de SIBYL, la música y el largo. El jugador automático usa vida infinita.

### 2026-12-26 · Nota del autor: la música de La Linterna

- **Corregido:** en *Cuarenta preguntas* (capítulo 7) sonaba la música de la fiesta en lugar de la de La Linterna. Ahora sigue el tema del lugar. Lo mismo en las dos escenas del capítulo 8 que pasan ahí.
- **Los temas entran de a poco** cuando relevan a otro. Los de pelea y huida siguen entrando de golpe.
- **Prueba nueva** en `tests/notes.mjs`: las escenas de La Linterna no cambian su tema por otro; a lo sumo se callan.
- **Para mirar:** en la partida del autor, Lucanne lo venció diez veces y Muestra Nueve, cuatro. El resto de los subjefes y jefes, entre ninguna y dos.

### 2026-12-26 · Capítulo 10 completo: La cuenta

- **Treinta y dos salas** en siete zonas: el camino de los postes, la Sentina, el Entrepuente, el Depósito, los Libros, la Cubierta y el fondo. Tres subjefes (Agua, Grano y Aire) y el Auditor, en tres fases.
- **La regla es restar.** Una emboscada que no se gana le quita a Rook todos los poderes. Vuelven por partes: el agua, tres estantes y Eco.
- **Poderes:** Grillete y Canje. **Estado nuevo:** Embargo, una marca de tiza que apaga un poder por unos segundos. Se ve arriba, al lado de los otros estados.
- **Dos misiones principales y seis secundarias.** Si Rook encontró el objeto de un guardián, le dice su nombre y se quita la máscara. A la niña nacida a bordo le elige el nombre quien juega.
- **Decisiones del autor:** Rook pierde todo y lo recupera por partes; a Eco también lo capturan; Rook se entrega por las cuarenta y una personas; los guardianes son niños de pueblos contados.
- **Nueve temas nuevos.** La Linterna queda en silencio la primera noche sin Rook.
- **Para todo el juego:** las respuestas largas ahora se parten en dos renglones en lugar de salirse de la pantalla.
- **Sin validar por una persona:** la dificultad, si perder todo molesta o entusiasma, si la caída emociona, la música y el largo. El jugador automático usa vida infinita.

### 2026-12-26 · Capítulo 9 completo: Astillero Coraza

- **Treinta y cuatro salas** en seis zonas: el Varadero, la Grada, el Dique, las Naves, los Cuatro cascos y la Capitana. Tres subjefes (el Casco Vacío, Remache y los cuatro compradores) y el Almirante Harrow, que se pelea en tres fases.
- **El peso es la regla del capítulo.** Grúas que sirven de escalón y de ascensor, contenedores que regalan su envión, torretas que se dan vuelta, una marejada, chapas que cuelgan y un barco que se inclina.
- **Poderes:** Carrera límite y Riel temblor, que es un arma con niveles. **Técnicas:** Palanca, Arpón, Ancla, Retroceso y Hélice. **Estado nuevo:** Lastre.
- **Dos misiones principales y seis secundarias.** En *Cuatro cañones* se elige en qué se convierte cada uno, y aparece en un pueblo que ya se conocía. Seis secretos nuevos en salas antiguas; uno está a un paso de donde empieza el juego.
- **Inés** advierte, sale por su propio pie y contesta con nombres. **Miri** muestra la hoja del libro de Kade. **Barnaby** reconoce la tiza y no dice de dónde. Sin humo de ocho fábricas, se ve una estrella.
- **Once temas nuevos.** La Grada tiene dos: con banda y sin banda. La Linterna conserva el suyo durante toda la fiesta.
- **Corregido al probar:** Rook se caía de los contenedores cuando subían; las grúas temblaban al llegar; una pinza se iba volando; los marinos pegaban a través de un mamparo; el Impulso no contaba para la carrera; una orilla baja frenaba a quien corría sobre el agua.
- **Sin validar por una persona:** la dificultad, si el envión se siente bien, el largo del capítulo, la música y si las escenas emocionan. El jugador automático usa vida infinita.

### 2026-12-25 · Capítulo 8 completo: Central Jaula de Tormentas

- **Treinta salas** en seis zonas: el Tendido, Mediodía, la Subestación, las Bobinas, la Jaula y la Corona. Tres subjefes y Ferro Kade, que se pelea en tres fases.
- **El ritmo es la regla del capítulo.** Suelos, arcos y enemigos que se encienden y se apagan. Además: cables para viajar, rayos que se guían con pararrayos, signos que levantan o cuelgan del techo.
- **Media parte sin Eco.** La Jaula se cruza a oscuras, entre relámpagos y sin nadie que conteste.
- **Poderes:** Impulso de fase, Chip de Tormenta y Cadena de arco. **Técnicas:** Toma a tierra, Fusible, Descarga, Rebote y Dinamo. **Estado nuevo:** Calambre.
- **Dos misiones principales y seis secundarias.** *El turno* vuelve a visitar gente de cinco capítulos. Cuatro secretos nuevos en salas antiguas.
- **Siete temas nuevos.**
- **Corregido al probar:** dos misiones compartían identificador; el Impulso de fase no hería a quien llevaba escudo; las llaves subían y bajaban con la misma serie de golpes; el cielo de Mediodía seguía celeste cuando hablaban de las estrellas; Miri rebotaba sin parar sobre un Topo quieto (capítulo 6).
- **Sin validar por una persona:** la dificultad, si la Jaula a oscuras da tensión o cansa, la música y si las escenas emocionan. El jugador automático usa vida infinita.

### 2026-12-25 · Música propia para la portada

- **Tema nuevo, «title»,** pedido del autor: el de antes, compartido con Miri, le parecía muy alegre y movido. Un piano solo que empieza casi en silencio, suma chelo, cuerdas y coro durante dos minutos, y se vuelve a apagar.
- El tema de Miri sigue igual en el resto del juego.
- **Página de itch.io:** portada de 630 × 500 y ocho capturas.

### 2026-12-25 · Capítulo 7 completo: Química Verdín

- **Treinta y una salas** en seis zonas: La Linde, Promedio, los Invernaderos, la Sala de mezclas, Programa Calma y la Torre. Tres subjefes y Lucanne, que se pelea en tres fases.
- **Tres líquidos que se mezclan.** Ácido, burbujas y espuma: los tira cualquiera y reaccionan entre sí. Se resuelve probando, y equivocarse no cuesta nada.
- **Poderes:** Sello ácido y Guardia reflectora. **Técnicas:** Mala dosis, Horno, Réplica, Etiqueta y Salpicadura.
- **Dos misiones principales y seis secundarias.** Cinco secretos nuevos en salas de los capítulos 1 y 2.
- **La seña de Rook queda a medias,** como pidió el autor: indicios y una media verdad. Se completa en el capítulo 11.
- **Seis temas nuevos,** cada zona con el suyo. El de Promedio toca casi siempre la misma nota.
- **Menos vida que antes:** ocho engranajes, no dieciséis.
- **Sin validar por una persona:** si los acertijos se entienden sin leer, la dificultad de los jefes, la música y si las escenas emocionan. El jugador automático usa vida infinita.

### 2026-12-25 · Capítulo 6 completo: Cantera Veta Hueca

- **Treinta y seis salas** en seis zonas: el Tajo, Susurro, las Galerías mudas, la Geoda, Oído Nueve y la Veta. Tres subjefes y Basalto, que se pelea en tres fases.
- **El ruido es la regla del capítulo.** Todo lo que suena llega hasta cierta distancia y algo lo oye. Se ve con un círculo: también se juega sin sonido.
- **Poderes:** Resonancia, Cargas sísmicas y Martillo sísmico. **Técnicas:** Golpe sordo y Doble eco.
- **Dos misiones principales y seis secundarias.** Cinco secretos nuevos en salas antiguas; uno se ve desde el prólogo.
- **Conversaciones en voz baja y con las manos.** Lo que dice Vera no se entiende hasta aprender las señas.
- **Corregido:** el engranaje de *Casas sin noche* (capítulo 5) tenía el mismo nombre que uno del 3, y quien había tomado aquel no podía encontrar este. Ahora aparece. Con más de catorce puntos de vida, las tuercas se achican y no llegan a la barra del jefe.
- **Pruebas:** ningún objeto puede repetir nombre; el techo no cae por caminar; la puerta de silencio no se abre con ruido.
- **Sin validar por una persona:** si el silencio da tensión o aburre, la dificultad de los jefes y si la melodía de la puerta se entiende a la primera. El jugador automático usa vida infinita.

### 2026-12-25 · Capítulo 5 completo: Refinería Pozo Negro

- **Treinta y seis salas** en seis zonas: la Mancha, Candil, el Patio de tanques, el Ala Cerrada, las Torres de quema y el Pozo. Tres subjefes y Varga, que se pelea en tres pisos.
- **Poderes:** Foco (con Destello), Taladro y Celda mayor. **Técnicas:** Trazadora y Golpe a ciegas.
- **Área de terror,** pedida por el autor: a oscuras, lo que Eco no alumbra toma cuerpo. Los sonidos vienen del lado donde están las cosas. **Opciones → Terror suave** la hace más clara y más lenta.
- **Sistemas:** oscuridad y luces, gas que se enciende, llamaradas por turnos, bombas que suben y bajan, tablones, suelos agrietados, vidrio que solo sostiene alumbrado y placas que se leen con luz.
- **Dos misiones principales y seis secundarias.** Seis secretos nuevos en salas antiguas.
- **Corregido en todo el juego:** el aire caliente sostenía a quien planeaba mucho más arriba de su columna. Al caer en púas, Rook ya no reaparece pegado a ellas. Dos pistas compartían clave y una tapaba a la otra; ahora `npm run docs` lo detecta. Miri ya no está en dos lugares a la vez.
- **Sin validar por una persona:** cuánto miedo da el ala, la dificultad de los jefes y si cada regla de Mabel se entiende a la primera. El jugador automático usa vida infinita.

### 2026-12-25 · Cinco notas del autor sobre los capítulos 3 y 4

- **Un muro tapaba la salida a Las cascadas** en el Túnel de escarcha, y la brújula señalaba hacia él. Abierto. La página de misiones ahora dice en qué sala está lo que falta.
- **El engranaje de los Conductos era imposible:** la repisa estaba una baldosa más abajo que la ranura.
- **Las pistas de habilidades** avisan cuál falta si Rook todavía no la tiene.
- **La subida del muro:** el agua sube más rápido y no se queda atrás, y arriba hay un cierre antes de cambiar de lugar.
- **La charla de las marcas** conserva la música preocupada.
- **Nuevo:** `tests/reach.mjs` revisa que ninguna salida esté tapada y que todo objeto tenga camino.

### 2026-12-25 · Plan: un área de terror en el capítulo 5

- **Pedido del autor:** un área donde Eco alumbra y las sombras sin iluminar se vuelven enemigos.
- **Se registra** el Ala Cerrada en la Refinería Pozo Negro: el poder Foco, los Ausentes, las reglas del miedo y el Goteo como subjefe del área. Todavía no hay código.
- **Plan completo del capítulo** en `CAPITULO_5.md`: seis áreas, tres subjefes, Varga en tres fases y personajes nuevos.
- **El Foco vuelve** en los capítulos 6 y 11. Las primeras ideas quedaron anotadas en `BIOMAS.md`.
- **Archivos:** `CAPITULO_5.md`, `BIOMAS.md` (5.4, 5.5 y 6), `DISENO_TECNICO.md` (progresión, poderes y accesibilidad) y `GUION.md` (borrador de escenas).

### 2026-12-25 · Retratos nuevos y sprites con especie propia

- **Cuarenta y cinco retratos rehechos**, más grandes (84 × 84) y pintados uno por uno: ojos con párpado y brillo, pelaje, pliegues de tela y luz de costado.
- **El motivo de que parecieran primos:** el generador hacía una sola cabeza y le cambiaba orejas, color y sombrero. Ahora cada personaje tiene su propia cabeza.
- **Treinta y ocho sprites actualizados** para que coincidan con su retrato: especie, sombrero, ropa, cola y tamaño. Los jefes también.
- **Expresiones acordes al mundo:** bocas rectas o caídas, cejas de preocupación, ojeras, hollín, cicatrices y ropa remendada. Sin mejillas rosadas.
- **Título:** «Ecos de los Hacedores» en español y *Echoes of the Makers* en inglés. El nombre del repositorio no cambió.
- **Cuadro de diálogo** un poco más alto, con marco de latón. Entra el mismo texto por línea.
- **Archivos:** `brush.py`, `anatomy.py`, `faces*.py`, `heads*.py` y `wardrobe.py` en `tools/art`; `src/ui/dialogueBox.ts`.
- El acabado clásico conserva los retratos y sprites anteriores.

### 2026-12-25 · Capítulo 4 completo: Aserradero Caída Verde

- **Treinta y nueve salas** en seis zonas: los Tocones, Nudo, el Aserradero, el Bosque con Nombres, los Secaderos y Casa Cardo. Cuatro subjefes, el Barón Cardo con tres fases y una persecución final.
- **Poderes:** Garfio, Chip de Viento y Disco sierra. **Técnicas:** A la veta y Disparo astilla.
- **Sistemas:** troncos que ruedan, cintas, sierras sobre riel, contrapesos, hongos, humo, bandejas, aspas y sogas.
- **Historia:** qué le pasó a Elia, un bosque con un árbol por nombre, las cartas que Varro mandó quemar, e Inés pierde la cuenta.
- **Tres misiones principales y seis secundarias.** Siete secretos nuevos en salas antiguas.
- **Página de habilidades** con botón propio (H). La barra de botones sale de la pantalla.
- **Prólogo:** Rook reconoce la mochila de Miri antes de que ella la explique.
- **Corregido:** un engranaje de los Tejados de Puerto Salvia compartía nombre con uno de Cogsend, y al tomar uno desaparecía el otro. El segundo salto ya no frena a quien viene subiendo más rápido. Vencer con Contragolpe a un enemigo que también tocaba a Miri detenía el juego.
- **Sin validar por una persona:** dificultad de los jefes, la persecución y cuánto cuesta aprender el Garfio. El bot juega con vida infinita.

### 2026-12-24 · Brújula de misiones

- **Opciones → Brújula de misiones.** Una aguja gira alrededor de Rook y señala el objetivo en cualquier dirección, también si está justo encima o debajo. Arriba a la derecha se lee la misión, el rumbo y cuántas salas faltan.
- **Se elige qué seguir** en Cuaderno → Misiones, con Enter. Sin elección, sigue la misión principal.
- Con el objetivo a la vista, una marca queda sobre él. En el mapa se ve la sala, y la red de Faros recomienda a cuál viajar.
- **Los dibujos nuevos se quedan**, por decisión del autor.

### 2026-12-24 · Capítulo 3 completo: Bombas Anegadas

- **Cuarenta salas** en seis zonas: el Cauce, Puerto Salvia, las Galerías, el Pueblo hundido, las Compuertas y la Represa alta. Cuatro subjefes y la Dama Corwen, de tres fases.
- **Sistemas:** agua limpia con niveles y compuertas, hielo, cascadas, barro, crecidas, minas, ráfagas y viaje entre Faros.
- **Poderes:** Alzada, Chip de Escarcha, Recuerdo con sonido, Rodada y Minas de marea.
- **Tres misiones principales y ocho secundarias,** siete personajes con encargos y vecinos que cambian según lo que pase.
- **Dibujos:** nuevo acabado con volumen para todos, con el original a un botón en Opciones.
- **Repaso de lo anterior:** escenas nuevas en la Linterna, el Parador y Cogsend que preparan el capítulo 3; Faros en los Fuelles y las Prensas; secretos nuevos en salas antiguas; una plataforma más en las Esclusas para llegar a la salida de arriba.
- **Corregido en todo el juego:** un golpe junto a una puerta ya no saca a Rook de la sala, y ningún enemigo aparece a menos de siete baldosas de la puerta por la que se entra. Quien cerró el juego antes de una escena final la ve al volver, y los guardados del capítulo 2 siguen sirviendo.
- **Sin validar por una persona:** dificultad de los jefes, ritmo de las crecidas y el recorrido con el balde. El bot juega con vida infinita.

### 2026-12-24 · Guion revisado, modo desarrollador y plan del capítulo 3

- **Guion:** más de 170 líneas reescritas en español e inglés. Se completaron frases cortadas, se quitaron dobles sentidos de «llave», Eco trata siempre de usted y se corrigió un cruce de radio en la entrada de Crisol.
- **Modo desarrollador:** F2 deja una nota con la situación exacta y F4 la repite o exporta el informe (`src/dev/`).
- **Corrección:** al reintentar la segunda fase de Ossia, ya no cae al horno durante la presentación.
- **Plan del capítulo 3,** con cinco decisiones por validar.

### 2026-12-24 · Capítulo 2 completo: Fundición Crisol

- **Veinte salas:** entrada, Hornos, Cadenas, Torre de Dirección, la oficina de Ossia y el escape.
- **Sistemas:** metal fundido, válvulas, cadenas con palanca, prensas, emboscadas, sellos que se queman y una sala que se derrumba.
- **Poderes:** Chip de Brasa, Botas propulsoras y Lanza de fuego.
- **Jefes:** la Colada, Brakk y Ossia Flint, con tres fases. **Enemigos:** Escoria, Fuellero, Yunque y Soldador.
- **Historia:** la deuda con Brakk, la ciudad a oscuras y la factura de Bombas Anegadas.
- **Tres misiones secundarias,** una de ellas cambia una escena, y cuatro Núcleos Hacedores en zonas antiguas.

### 2026-12-24 · Capítulo 2, parte 2.1 completa

- **Diecisiete salas:** Campo de Espejos, la Zanja y el Pozo Guardado.
- **Sistemas:** luz y espejos, Recuerdo, Disparo cargado, vidrio grueso, suelo quebradizo, penumbra, Contragolpe y Rebote.
- **Jefes:** Espejista Mayor, la Última Orden y el Rompecaravanas, con tres fases.
- **Historia:** el sello de los Vantorre, la gente que corría, la tubería que la máquina no tocó, y Varro se entera.
- **Cinco misiones secundarias** y escenas nuevas en la Estación, la Capilla y el Muro con el Recuerdo.
- **Prueba nueva:** toda imagen y salida de sala debe existir. Un nombre mal escrito mostraba a otro personaje.

### 2026-12-23 · Capítulo 2, etapas 1 y 2: Parador y Mar de Vidrio

- **Once salas:** Puerta oeste, Llanura, Parador, Cisterna, Dunas, Ruta, Muro, Cañón, Caravana varada, Paso y Santuario.
- **Sol y sombra** (`src/systems/sun.ts`), tres enemigos, la Caravana sin Conductor y el Manto de peregrino.
- **Historia:** las huellas del muro, los dos amaneceres y el regreso por el aire. Cuatro personajes nuevos.
- **Misiones:** El camino a Crisol, Huellas en el muro, Sombra para diez y Colas de vidrio. Las dos primeras siguen en las próximas etapas.
- **Numeración:** cada capítulo es una fábrica; los tres finales pasan a ser 10, 11 y 12.

### 2026-12-23 · Capítulo 1 ampliado, niveles, misiones y cuaderno

- **Capítulo 1 de 10 a 17 salas.** Se suman Esclusas, Campamento, Estación, Archivo, Hilos, Capilla y Bodega. Cada jefe queda a cuatro salas del anterior.
- **Rattigan tiene tres fases:** máquina, coraza y a pie. Al perder se reintenta desde la última máquina vencida.
- **Diálogos revisados.** Rook, Miri y Olmo se resisten a creer lo que ven. La progresión está en «La escalera de la duda», en el guion. Se ajustó el prólogo y la escena de SIBYL.
- **Niveles de arma** con combos de tres golpes, giro, estocada y onda; el guantelete también crece.
- **Once misiones,** cinco principales y seis secundarias, y su documento: [MISIONES.md](MISIONES.md).
- **Cuaderno** con estado, técnicas, colección, misiones y mapa.
- **Dos vecinos nuevos,** Tula y Moss, y mecánicas de vapor, balsa y oleadas.
- **`npm run docs`** comprueba que guion y misiones coincidan con el juego.

### 2026-12-23 · Capítulo 1 y mundo reexplorable

- **Correcciones pedidas por el autor:** Eco ya no aparece en Cumbres Aurelia. Sus caritas pasaron de 14 a 44, salen mucho menos y dependen de lo que ocurre: calma, pelea, diálogo, poca vida o victoria. La causa del exceso era que cada sala reiniciaba la espera.
- **Capítulo 1 completo:** diez salas nuevas, cuatro enemigos, dos subjefes (la Estancada y la Hilandera), Rattigan y la Linterna como refugio.
- **Dos habilidades:** Golpe en picada y Agarre de muro.
- **Reexploración:** todas las salas del prólogo se pueden recorrer de vuelta, hay un atajo del Subsuelo a la plaza, nueve engranajes y dos reliquias. La plaza cambia tras el corte de agua.
- **Mapa:** colores por bioma, conteo de secretos y salidas sin explorar.
- **Escalabilidad:** registros de biomas, enemigos y habilidades; base común de jefes; secretos y compuertas como datos; diálogos y textos por capítulo.
- **Nuevo documento:** [BIOMAS.md](BIOMAS.md), con los ocho complejos.
- **Pruebas:** el jugador automático termina prólogo y capítulo 1, y otra prueba confirma que cada secreto se alcanza con su habilidad. El automático no puede morir: la dificultad la decide una persona.

### 2026-12-23 · Eco y el nuevo final

- **Eco**, dron de memoria de los Hacedores, acompaña a Rook desde la Cámara. Da información mediante grabaciones y obtiene poderes elementales para resolver acertijos. El primero es la **Chispa**.
- **La voz de GARM-7 se explica:** es la grabación de su operador humano. Antes, Rook oye a la hija que lo esperaba. Miri dice en voz alta la confusión que tuvo el autor al jugar.
- **P-12:** Rook cuenta lo que vio; Miri revela quién es y pide ayuda; Rook se resiste, admite curiosidad y acepta.
- **P-13:** Aldric y Varro muestran qué les preocupa y qué harán: doblar turnos, cerrar el agua de Cogsend y avisar a Rattigan.
- **Eco muestra caritas** al azar: contento en calma, enfadado en combate, sorprendido o pensativo en diálogos.
- **Primera partida medida del autor:** 9:18, 16 golpes, 0 muertes. El Mercado concentró 7 golpes. La dificultad parece amable; conviene confirmarlo con más personas.

### 2026-12-23 · Mochila de Miri

- Miri corre y salta; esquiva a los enemigos de un salto. La mochila solo se enciende para no caer al vacío o llegar a donde no alcanza saltando, y se apaga apenas hay suelo.

### 2026-12-23 · Ajustes tras la primera partida del autor

- **Ascender se entiende desde el inicio:** el mural y el predicador lo explican, Aldric lo usa a su favor y Miri nota la contradicción al caer GARM-7.
- **Pozo de evacuación:** sala nueva que muestra cómo Rook vuelve al andén.
- **Enemigos:** se congelan en diálogos y cinemáticas, y las compuertas también los frenan.
- **Transiciones:** Rook entra y sale caminando, y un telón acompaña el cambio de sala.
- **Guantelete:** los Tejados lo presentan con un interruptor que solo se activa disparando; las armas y sus botones quedan siempre a la vista.
- **Miri:** vuela con una mochila propulsora. Esquiva cerca de tres de cada cuatro enemigos; el resto la alcanza, a pedido del autor.
- **Derrota:** pantalla para volver al último punto de guardado o salir al título.
- **Registro de partida:** tiempo, golpes y muertes por sala. Se queda en el navegador y solo se comparte copiándolo.

### 2026-12-23

- Primera versión jugable del prólogo: 12 salas, 5 tipos de enemigo, GARM-7 en tres fases y la escena de Varro.
- Todo el arte se genera con `tools/art`; toda la música y los efectos, con Web Audio.
- Textos en español e inglés, mapa, guardado, control, botones táctiles y modo asistido.
- Un bot juega el prólogo completo en cada prueba.
- Pendiente: controles reasignables, velocidad de texto y releer diálogos.
- Se publica el repositorio en GitHub.
- Subtítulo definitivo: «Nadie ascendió».
- Ferralia pasa a ser el nombre del planeta; la fiesta se llama Noche de los Faroles.
- Se crean la memoria, el guion, el documento técnico y las licencias.
- Se simplifican las recompensas de los ocho complejos: cada supervisor da una habilidad y cada gerente, un arma o mejora.
- Giro nuevo, por confirmar: los sabotajes le regalaron a Varro la escasez que buscaba.

### 2026-12-06

- Idea original del autor.
- Primer intento con Google Playground.


### Revisión de diálogos en español latinoamericano

Se ajustaron las claves españolas del prólogo y los capítulos 1 a 11 junto con el guion. Se preservan las decisiones, los vínculos y las mecánicas. El capítulo 12 permanece en borrador. Se aclararon la exclusividad prometida a las ciudades, la producción parcial de Verdín y la identidad del interlocutor en la pista de Varro. Las decisiones creativas del capítulo 12 siguen abiertas.

### Apariencia secreta Bronya

En la pantalla de título, pulsar arriba dos veces y abajo nueve veces.
Al iniciar una partida nueva se usa la apariencia Bronya. La selección
se conserva en el guardado. Las partidas normales mantienen a Rook.
Los diálogos de la historia se conservan; en P-08.4 aparece «Rook Bronya».
La nueva lámina procede de los estudios visuales entregados al autor. Los
207 cuadros del atlas original relacionados con Rook (83 propios, 18 lanza,
18 martillo, 37 cadenas, 43 Muestra Nueve, 5 retratos y 3 escenas finales)
tienen una entrada exacta; además se conserva la pose de puntería.
En reposo respira y parpadea al ritmo de Rook, y tras un rato quieta se
sienta, saca una consola del abrigo y juega una partida entera. Sus coletas van en cuadros aparte (`coleta/…`) y
`src/entities/pigtails.ts` las atrasa hasta 3 píxeles al moverse. Todo eso lo pone
`tools/art/bronya_vida.py`, que se corre después de `bronya_studies.py`.
Los archivos de ejecución son `src/assets/bronya.webp`, `src/assets/bronya.json`
y `src/assets/bronya-muzzles.json`. El mapa de fuentes está en
`tools/art/bronya-studies-map.json`.
Para reconstruir la lámina a partir de los PNG de los estudios originales:
`python3 tools/art/bronya_studies.py /ruta/a/generated_images`.
El generador anterior (`bronya.py`) es histórico: no se debe ejecutar para
actualizar esta versión porque recuperaría el dibujo antiguo.

El personaje conserva el cuadro lógico de 72 × 64, pivote (36,62), y su
colisión original. La boca horizontal queda en (52,42); el tiro vertical
utiliza el anclaje del cañón levantado en los estudios, con la protección
de paredes y techos existente. La marcha armada mantiene ocho fases y
conserva la fase al cambiar entre caminar y disparar. Los cuadros de rodar
se ajustan al túnel original. Los retratos expresivos, cadenas, armas,
Muestra Nueve y la escena de espaldas del capítulo 12 se seleccionan solo
para la partida secreta. El atlas original de Rook no se modifica.
Las pruebas de cobertura exacta están en `tests/skin.mjs`.
