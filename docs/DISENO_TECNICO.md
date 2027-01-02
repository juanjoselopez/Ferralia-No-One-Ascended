# Ferralia — Diseño y técnica

Reúne lo que no es planificación ([PROYECTO.md](PROYECTO.md)) ni historia ([GUION.md](GUION.md)): mecánicas, enemigos, arte, sonido, reglas de código, pruebas y licencias.

## 1. Controles

| Acción | Teclado | Control | Táctil |
| --- | --- | --- | --- |
| Moverse | Flechas o WASD | Palanca o cruceta | Cruceta |
| Saltar | Z o Espacio | A | Botón |
| Llave de chatarra | X | X | Botón |
| Guantelete | C | B | Botón |
| Impulso | Shift | RB | Botón |
| Chispa de Eco | V o F | LB | Botón |
| Golpe en picada | Abajo + X en el aire | Abajo + X | Botones |
| Planear con el Manto | Mantener Z al caer | Mantener A | Botón |
| Disparo cargado | Mantener C y soltar | Mantener B y soltar | Botón |
| Recuerdo de Eco | Mantener V | Mantener LB | Botón |
| Segundo salto | Z otra vez en el aire | A otra vez | Botón |
| Cambiar de arma: Llave, Lanza, Martillo | Q | LT | Botón ⚒ |
| Cambiar de disparo: Guantelete, Sierra | R | RT | Botón ➶ |
| Arrojar la Lanza de fuego, con cualquier arma | Mantener X y soltar | Mantener X y soltar | Botón |
| Contragolpe | X justo al recibir el golpe | X | Botón |
| Agarre de muro | Empujar el muro y Z | Empujar y A | Botones |
| Garfio | Arriba + Shift, sostener | Arriba + RB, sostener | Botones |
| Disco sierra | C con la Sierra en la mano, o C durante el Impulso | B | Botones |
| Foco | Arriba + V | Arriba + LB | Botones |
| Destello | V con el Foco encendido | LB con el Foco encendido | Botón |
| Taladro | Abajo + X en el aire | Abajo + X | Botones |
| Cambiar de chip | Abajo + V | Abajo + LB | Botones |
| Hablar o usar | Enter | Y | Tocar |
| Mapa | M | Select | Ícono |
| Habilidades | H | L3 | Botón H |
| Cuaderno | I o Tab | Select, y luego izquierda o derecha | Ícono del mapa |
| Pausa | Esc | Start | Ícono |

**Controles táctiles** (`src/ui/touch.ts`): la cruceta es una sola zona de ocho rumbos. El pulgar cambia de dirección deslizándose, sin levantarse, y entre las flechas no hay huecos. Cada dedo se sigue por separado. El pulgar derecho también puede rodar entre saltar, golpear, disparar e Impulso; los demás botones solo responden al tocarlos. Se comprueba con `node tests/touch.mjs`.

Con arriba se apuntan hacia lo alto el golpe y el disparo. Abajo y saltar deja caer de una plataforma.

### Valores iniciales

Pantalla de 640 × 360 con baldosas de 16 px. Son el punto de partida y se ajustan jugando.

| Parámetro | Valor |
| --- | --- |
| Salto máximo / corto | 4 / 1,5 baldosas |
| Margen tras dejar un borde | 100 ms |
| Margen al pulsar antes de caer | 120 ms |
| Pausa al acertar un golpe | 50 ms |
| Impulso | 5 baldosas en 0,2 s |
| Vida inicial | 5 puntos |
| Protección tras recibir daño | 1 s |
| Disparos en pantalla | 3 |

## 2. Progresión

| Zona | Habilidad (supervisor) | Recompensa (gerente o jefe) |
| --- | --- | --- |
| Prólogo: Cogsend | — | Impulso |
| Cap. 1: Subsuelo | Golpe en picada (Pip, tras la Hilandera) | Agarre de muro |
| Cap. 2, parte 1: Yermo de Vidrio | Manto de peregrino, Recuerdo | Disparo cargado |
| 1. Fundición Crisol | Botas propulsoras (doble salto) | Lanza de fuego |
| 2. Bombas Anegadas | Rodada (pasos estrechos) | Minas de marea |
| 3. Aserradero Caída Verde | Garfio | Disco sierra |
| 4. Refinería Pozo Negro | Foco de Eco (Faro muerto), Taladro (la picada rompe suelos) | Celda de energía mayor |
| 5. Cantera Veta Hueca | Cargas sísmicas | Martillo sísmico |
| 6. Química Verdín | Sello ácido | Guardia reflectora |
| 7. Central Jaula de Tormentas | Impulso de fase (atraviesa barreras) | Cadena de arco |
| 8. Astillero Coraza | Carrera límite | Riel temblor |
| Archivo Hundido | Traje de buceo (traje de Tomás), Aletas de rescate, Foco de fondo | Salto espiral, Cañón Hacedor |
| Cumbres Aurelia | Reparto, MK-12 prestada | El último nivel de Llave, Lanza, Martillo y Sierra |

**Regla de diseño:** cada habilidad se presenta en una sala segura, se combina con un enemigo y la exige el siguiente jefe.

Objetos ocultos: **Engranajes Corazón** (cuatro suman un punto de vida), **Núcleos Hacedores** (experiencia para todas las armas) y **Reliquias Hacedoras** (notas de historia).

### Niveles de arma

Inspirados en Mega Man Zero: el arma que remata a un enemigo gana la experiencia, y cada nivel desbloquea una técnica. Jefes, misiones y Núcleos Hacedores suman a todas las que Rook tenga. Cada Núcleo da 40 (`CORE_XP`), unos diez enemigos.

Los cuatro primeros niveles se reparten a lo largo de los primeros capítulos; del quinto en adelante el ritmo es más pausado. La curva se midió con las partidas guardadas del autor, que llegó a GARM-7 con 50 de experiencia en la Llave, terminó el capítulo 1 con 247 y la primera parte del 2 con 467. Con eso, a GARM-7 se llega con la Llave en nivel 2, el nivel 3 cae al vencerlo y el 4, en el capítulo 1. Quien explora casi todo gana más o menos una técnica por capítulo y completa la Llave y el Guantelete entre el 11 y el 12. Una técnica que mejora un poder no se alcanza sin él (`needs`): la Carga rápida espera al Disparo cargado, y el Rebote, a la Cadena de arco. Mientras tanto el arma se queda un punto antes de ese nivel. Las partidas anteriores conservan su experiencia, pero su nivel se calcula con la curva nueva.

| Nivel | Llave de chatarra | Exp. | Guantelete | Exp. |
| --- | --- | --- | --- | --- |
| 1 | Golpe | 0 | Tres disparos | 0 |
| 2 | Segundo golpe: X, X | 10 | Recarga rápida: cinco disparos | 25 |
| 3 | Giro aéreo: X en el aire | 60 | Disparo perforante | 110 |
| 4 | Remate: X, X, X. Doble daño, rompe guardias | 150 | Carga doble: uno de cada cuatro | 280 |
| 5 | Estocada de Impulso: X durante el Impulso | 330 | Carga rápida: la mitad del tiempo | 620 |
| 6 | Onda de choque del Remate | 600 | Estallido: el Disparo cargado hiere alrededor | 1000 |
| 7 | Brazo firme: un punto más de daño por golpe | 920 | Disparo astilla: tres astillas al chocar | 1450 |
| 8 | A la veta: el tercer golpe llega más lejos y pega más | 1300 | Trazadora: los disparos alumbran | 2000 |
| 9 | Golpe a ciegas: tras un Destello, el primer golpe pega doble | 1750 | Doble eco: el Disparo cargado se repite | 2650 |
| 10 | Golpe sordo: tras un rato en silencio, pega doble y no suena | 2280 | | |

**Tres armas más.** La Lanza (capítulo 2), la Sierra (4) y el Martillo (6) son armas completas desde que la trama las entrega. Se cambian con Q y R, y cada una tiene su nivel. Todas empiezan en el nivel 1.

| Nivel | Lanza de fuego | Exp. | Martillo sísmico | Exp. | Disco sierra | Exp. |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Estocada larga que prende fuego | 0 | Golpe lento que rompe guardias | 0 | Va, rebota y vuelve; C otra vez lo llama | 0 |
| 2 | Barrido: segundo golpe y giro en el aire | 40 | Doble onda: cada golpe manda una onda a cada lado | 40 | Sostenido: mantener C lo deja girando ahí | 40 |
| 3 | Avivar: el tercer golpe de fuego seguido estalla | 140 | Plantado: un golpe duele, pero no lo interrumpe | 140 | Dientes: corta más hondo y más de una vez | 140 |
| 4 | Ensartar: X en el Impulso deja un camino de llamas | 350 | Campanazo: aturde | 350 | Gemelo: dos discos | 350 |
| 5 | Reguero: la lanza arrojada deja fuego | 750 | Meteoro: la picada hunde el suelo | 750 | Rebote buscador | 750 |
| 6 | Contagio: quien cae ardiendo prende a los de cerca | 1200 | Epicentro: abajo + X hace saltar piedras | 1200 | Órbita: al volver gira alrededor de Rook | 1200 |

Para qué sirve cada una: la **Lanza** contra plantas, madera y petróleo, que arden casi el doble, y para quemar enredaderas (`thickets`); el **Martillo** contra corazas y jefes con pausas largas; la **Sierra** para no hacer ruido y golpear desde lejos sin quedarse quieto. Los golpes están en `src/config/arms.ts`.

| Enemigo | Exp. | Enemigo | Exp. |
| --- | --- | --- | --- |
| Rata, murciélago | 1 | Dron escudo, Medidor, Escorpión, Rodador | 3 |
| Dron explorador, Lodo, Araña, Buitre | 2 | Tasador, Cobrador | 4 |
| Lamprea, Red, Medusa | 3 | Soldado, Tortuga, Buzo, Talador | 5 |
| Espora | 2 | Sierra errante, Ciempiés, Zarza, Hollín, Podadora | 4 |
| Subjefe | 10 a cada arma | Jefe | 18 a cada arma |

Cada capítulo suma técnicas nuevas al final de la lista, en `src/data/skills.ts`.

### Estados

Lo que dejan ciertos golpes y lugares. Todos funcionan igual: se juntan de a uno con una pausa entre uno y otro, al completarse hacen efecto, y después hay un descanso en que no se puede volver a juntar. Las reglas están en `src/config/ailments.ts` y el sistema en `src/systems/ailments.ts`.

| Estado | Se junta con | Cuántos | Efecto | Cómo se quita |
| --- | --- | --- | --- | --- |
| Quemadura | Fuego, sol del Yermo, rayos de luz, petróleo encendido | 3 | Quita uno hasta tres veces, cada 1,7 s. Nunca la última tuerca | Agua o hielo |
| Veneno | Agua contaminada, escorpiones, lodo, zarzas | 3 | Quita uno dos veces, cada 5,4 s. Puede acabar con Rook | Recoger vida |
| Ropa mojada | Nadar, chorros, golpes de agua | 3 | El próximo golpe quita uno más. Mojado, el fuego no prende | Fuego, o esperar |
| Miedo | Oscuridad sin luz, golpes de sombras | 5 | El próximo golpe manda a volar | Encender el Foco. Un relámpago también lo espanta |
| Aturdimiento | Sonares, bocinas y derrumbes cercanos | 4 | Izquierda y derecha se cruzan | Esperar |
| Calambre | Arcos, rayos y cables vivos | 3 (2 con la ropa mojada) | Rook queda duro medio segundo | Esperar |
| Lastre | Remaches y percebes | 3 | Salta menos y cae más rápido. El viento no lo mueve | Esperar. A veces conviene |

Descansar en un Faro los borra. El modo asistido alarga las pausas y reduce a la mitad lo que quitan. Las esporas siguen mareando al instante, como siempre.

**Petróleo y fuego.** Una chispa o cualquier fuego enciende un charco entero, y arde tres segundos y medio (`src/systems/tarfire.ts`). Al Alquitrán lo vuelve rápido y peligroso, pero se consume solo.

### Dificultad que crece

`src/entities/menace.ts` mide cuánto creció Rook en vida y en armas. Con más tuercas y más técnicas, los jefes tienen hasta un 60 % más de vida, descansan menos y cada golpe quita dos (desde 13 tuercas) o tres (desde 20). Los enemigos comunes quitan dos desde 17. El modo asistido lo apaga. Los números están en `MENACE`.

### Lo que llega con la historia

El Disparo cargado y los chips elementales no se suben de nivel: se encuentran donde la trama los explica.

| Poder | Capítulo y lugar | Por qué ahí |
| --- | --- | --- |
| Chispa *(dron)* | Prólogo, Cámara Hacedora | Eco despierta |
| Disparo cargado *(guantelete)* | 2, Yermo de Vidrio | La arena fundida muestra qué hacía esa energía sin freno |
| Chip de Brasa *(dron y disparo)* | 2, Fundición Crisol | Estaba entre las cenizas de la Colada |
| Chip de Escarcha *(dron y disparo)* | 3, Bombas Anegadas | Refrigerante de las bombas |
| Chip de Viento *(dron)* | 4, Aserradero Caída Verde | Era el dispersor de semillas de la Raíz Madre |
| Foco *(dron)* | 5, Refinería Pozo Negro | Es la lente del único Faro que no contesta |
| Chip de Tormenta *(disparo)* | 8, Central Jaula de Tormentas | Corriente sin domar |

Con un chip puesto, el Disparo cargado toma ese elemento. Con dos o más, se elige con abajo + V o en la página de habilidades. Los objetos no dependen de esa elección: Eco usa el chip que haga falta.

### Movimientos del capítulo 3

| Movimiento | Botones | Para explorar | Para pelear |
| --- | --- | --- | --- |
| Alzada | Arriba + X, sostener | Rompe techos agrietados y suma un poco de altura | Lanza al enemigo al aire |
| Rodada | Abajo + Impulso, en el suelo | Pasa por huecos de una baldosa | Esquiva por debajo; el golpe siguiente pega más |
| Minas de marea | Abajo + C | Se hunden en el agua y abren muros agrietados y enredaderas | Hasta tres. Ruedan hacia el enemigo cercano y rompen corazas; un disparo las hace estallar antes |

**Agua limpia.** Rook flota: puede saltar desde la superficie y no se sumerge. Miri también flota, nada detrás de Rook y sale de un salto: los dos usan la misma cuenta (`buoy`, en `src/systems/buoyancy.ts`), y `game.footing.restBelow()` dice dónde termina quien cae, sea suelo o agua. El Impulso empuja ahí la mitad (`WATER.dashFactor`); las Aletas, más adelante, conservan su propio impulso. El equipo de buceo es del Archivo Hundido. **Agua sucia y barro** se comportan distinto: una hiere, el otro frena y hunde.

### Movimientos del capítulo 4

| Movimiento | Botones | Para explorar | Para pelear |
| --- | --- | --- | --- |
| Garfio | Arriba + Impulso, sostener | Cuelga de argollas, ramas y lámparas. Izquierda y derecha dan vuelo; soltar o saltar lanza con envión | Acerca a los livianos; acerca a Rook a los pesados |
| Viento | V, con el chip o frente a algo que se mueva con aire | Abre el humo, empuja bandejas y hace girar aspas | Aparta enemigos y desvía proyectiles livianos |
| Disco sierra | C durante el Impulso | Corta sogas | Hiere a la ida y a la vuelta. Hay uno solo: se lanza de nuevo cuando vuelve |

Tras engancharse o rebotar en un hongo se recuperan el segundo salto y el Impulso. Quien sube más rápido que un salto normal no lo gasta por pulsar antes de tiempo.

### Movimientos del capítulo 5

| Movimiento | Botones | Para explorar | Para pelear |
| --- | --- | --- | --- |
| Foco | Arriba + V. Arriba o abajo lo inclinan | Alumbra hacia donde mira Rook y endurece el vidrio Hacedor, que solo así sostiene | Deshace a los Ausentes antes de que tomen cuerpo y le baja la guardia al que ya lo tiene |
| Destello | V con el Foco encendido | — | Aparta todo lo que esté cerca. Después, un momento a oscuras |
| Taladro | Abajo + X en el aire | La picada atraviesa suelos agrietados sin frenarse | Pega el doble y rompe corazas desde arriba |
| Celda mayor | — | La Chispa alcanza nodos al doble de distancia | Sosteniendo más tiempo se guarda un segundo Disparo cargado |

**Técnicas.** *Trazadora* (guantelete): los disparos alumbran por donde pasan. *Golpe a ciegas* (llave): tras un Destello, el primer golpe pega el doble.

### Movimientos del capítulo 6

| Movimiento | Botones | Para explorar | Para pelear |
| --- | --- | --- | --- |
| Resonancia | Foco sobre un cristal, sin moverse | El cristal canta: abre compuertas que escuchan y alumbra | Distrae a quien se guía por el oído |
| Cargas sísmicas | Abajo + C, sostener, en el suelo | La onda corre por el piso hacia los dos lados, atraviesa muros y rompe la roca marcada | Lanza al aire a todo lo que pisa |
| Martillo sísmico | Abajo + X, en el suelo | Parte la roca dura | Golpe lento que quiebra cualquier guardia |

**Técnicas.** *Golpe sordo* (llave): tras un rato en silencio, el primer golpe pega el doble y no suena. *Doble eco* (guantelete): el Disparo cargado se repite, más débil, donde cayó.

### Movimientos del capítulo 7

| Movimiento | Botones | Para explorar | Para pelear |
| --- | --- | --- | --- |
| Sello ácido | Siempre activo | Se camina por el fondo del agua contaminada | Tras tocar ácido, los golpes envenenan durante seis segundos |
| Guardia reflectora | X justo cuando llega un disparo | Devuelve el rayo de los espejos rotos | El proyectil vuelve con más fuerza |

**Técnicas.** *Mala dosis* (llave): el tercer golpe suma un roce de veneno. *Horno* (lanza): un enemigo quemado y envenenado estalla. *Réplica* (martillo): el temblor se repite. *Etiqueta* (guantelete): el primer disparo marca y los siguientes buscan. *Salpicadura* (sierra): el disco lleva consigo el líquido que cruza.

### Movimientos del capítulo 8

| Movimiento | Botones | Para explorar | Para pelear |
| --- | --- | --- | --- |
| Impulso de fase | Shift | Atraviesa las rejas de energía | Atraviesa enemigos: los hiere por la espalda y los deja quietos |
| Cadena de arco | C cargado | Une terminales separadas y abre su compuerta | El Disparo cargado salta a dos enemigos más |

**Técnicas.** *Toma a tierra* (llave): el Calambre no traba y el tercer golpe descarga en otros. *Fusible* (lanza): el golpe que acabaría con Rook le deja una tuerca, una vez por descanso. *Descarga* (martillo): cae un rayo donde pega. *Rebote* (guantelete): la Cadena llega más lejos y vuelve. *Dinamo* (sierra): girando en el lugar, aturde.

### Electricidad

- **Pulso** (`src/systems/pulse.ts`): un solo reloj por sala. Peldaños, arcos y enemigos le preguntan si hay corriente. Avisa antes de cambiar.
- **Rayos** (`src/systems/storm.ts`): caen cerca de Rook o sobre el pararrayos levantado más próximo, y alumbran las salas a oscuras.
- **Cables** (`src/entities/cable.ts`): Rook se cuelga solo al pasar cerca. Abajo, o salto, suelta.
- **Signo** (`src/systems/polarity.ts`): placas que levantan, empujan o sostienen del techo.
- **Llaves de reparto, rejas, circuitos y terminales** (`src/story/grid.ts`): se declaran como datos de la sala (`feed`, `fences`, `circuits`, `bridges`).

Los números están en `src/config/voltage.ts`.

### Movimientos del capítulo 9

| Movimiento | Botones | Para explorar | Para pelear |
| --- | --- | --- | --- |
| Carrera límite | Shift sostenido mientras se corre | Rompe mamparos, corre sobre el agua y cruza suelos podridos | Embiste: hiere más cuanto más larga fue la carrera |
| Riel temblor | R para elegirlo, C | Cruza paredes finas y abre puertas blindadas | Atraviesa a todos. En el aire, el retroceso empuja hacia atrás |

El Riel es un arma con niveles: *Carga rápida*, *Temblor*, *Ida y vuelta*, *Dos tiros* y *Culatazo*.

**Técnicas.** *Palanca* (llave): el tercer golpe devuelve lo pesado. *Arpón* (lanza): arrojada, trae al enemigo. *Ancla* (martillo): la picada cae casi el doble de rápido. *Retroceso* (guantelete): el Disparo cargado empuja en el aire. *Hélice* (sierra): con agua, lluvia o viento, el disco llega más lejos.

### Movimientos del capítulo 10

| Movimiento | Botones | Para explorar | Para pelear |
| --- | --- | --- | --- |
| Grillete | ▴ y Shift | Tira de argollas y bultos, también a través de una reja | Arranca máscaras y escudos |
| Canje | ▴ y Shift sostenido | Cambia a Rook de lugar con un bulto, aunque haya una reja en medio | El enemigo queda donde estaba Rook, y aturdido |

Comparten botón con el Garfio: la cadena sale solo si hay algo que agarrar.

### Movimientos del capítulo 12

| Movimiento | Cómo | Para qué |
| --- | --- | --- |
| **Reparto** | E junto a una toma | Sacar la carga, o poner la que se lleva. No sirve para atacar y no se pierde |
| **MK-12, prestada** | Z sostenido al empezar a caer | Un segundo de empuje hacia arriba. Se recarga al pisar |
| **Decidir** | Sostener C, o apretar ▾ | Solo una vez en el juego |

### El Reparto

- `src/systems/shares.ts` guarda las tomas de la sala y la carga que Rook lleva. El total nunca cambia: una carga está en una toma o en la mano. Se usa con el botón de hablar, por `things`.
- Un cable dibujado une cada toma con lo que mueve. Lo que se ve es lo que hace: ventilador sopla, fuente cierra el paso, llave abre una puerta y lámpara alumbra o enciende peldaños.
- Al entrar por el lado de la salida, los portones y los chorros de la sala no cierran el paso.
- `tests/shares.mjs` recorre todas las reparticiones posibles de cada sala y falla si alguna deja a alguien sin salida.
- Una sala lo declara con `sockets`; los portones que quedan abiertos para siempre, con `locks`. Los jefes suman tomas con `shares.add`.
- En las salas `mr_` quien juega es Miri (`state.guest`): sin armas ni poderes, sin miedo y sin recibir daño. `dressed()` nunca vuelve a los cuadros de Rook: si falta una pose, usa la de estar de pie. Al salir, todo lo de Rook está como estaba.

### Fases, menús y radio

- La vida de un jefe muestra una bolita por fase. Las que comparten barra salen de `marks`; las de barra propia, de `rounds`.
- `input.nudged` repite una dirección mientras se sostiene, cada vez más rápido. Lo usan todos los menús.
- El menú de pausa puede reiniciar la sala: `GameScene.again()`. No aparece durante una escena.
- Quien habla por radio lleva «por radio» junto al nombre, el retrato teñido y ondas. Lo decide `byRadio` en `dialogueBox.ts`.

### Créditos

- `startCredits` pone el título, recorre las salas `fe_*` y termina en el Archivo. `TOWN_S` es lo que dura cada pueblo en la partitura `journey`: si cambia una, cambia la otra sola.
- El telón negro (`ui.blackout`) aguanta de una sala a la otra, porque la interfaz no se reinicia.

### Movimientos del capítulo 11

| Movimiento | Cómo | Para qué |
| --- | --- | --- |
| **Nadar** | Flechas, con el Traje | Moverse hacia cualquier lado bajo el agua. Quieto, baja apenas |
| **Brazada** | Z bajo el agua | Un empujón hacia donde se apunta |
| **Bucear** | ▾ flotando en un agua vieja | Bajar al fondo de los estanques de arriba |
| **Embestida** | Shift bajo el agua, con las Aletas | Hiere, protege un instante y vence cualquier corriente |
| **Foco de fondo** | El Foco, bajo el agua | Un túnel de aire. Con la luz de Tomás llega más lejos |
| **Salto espiral** | ▴ y Z, en tierra, aire o agua | Sube girando, golpea varias veces y rompe redes. En el aire gasta el segundo salto |
| **Cañón Hacedor** | X y C a la vez, sin soltar | Una carga por Faro. Abre los mamparos de los Hacedores. El juego se termina sin usarlo, y queda registrado si se usó (`maker.fired`) |
| **Remar** | X, de pie en una boya | Lleva el aire a través de la corriente |

### La luz que aparta el agua

- `src/systems/deep.ts` responde una sola pregunta: si un punto está mojado. Rook, los enemigos, los tambores y los jefes se la hacen al mismo lugar.
- Hay aire donde llega una farola (`globe.ts`), una bolsa que alguien lleva encima (`pockets`) o el Foco de fondo. A Rook no lo deja en seco su propio Foco.
- El velo de agua se pinta a media resolución y se vacía donde hay luz: un solo dibujo por cuadro, sin importar cuántas farolas haya.
- La superficie se puede mover: así se inunda la sala de Cancerbero-1.
- **Una farola que queda encendida no puede encerrar a nadie.** Lo comprueba `tests/airpockets.mjs`, que nada en el agua y en el aire sube solo hasta dos saltos.

### Lo que se pierde

- **Tres maneras de no tener un poder** (`src/core/state.ts`): `seized`, hasta encontrarlo en un estante; `marks`, por unos segundos de tiza; `banned`, mientras dure el sello de una sala. `can()` mira las tres; `knows()` dice si alguna vez se aprendió.
- **Qué se quita y dónde vuelve** está en `src/data/seizures.ts`. `tests/ledger.mjs` comprueba que todo lo que se quita vuelva.
- **Embargo** (`src/systems/embargo.ts`): borra una marca golpear a quien la puso, mojarse o esperar. La lluvia la apura.
- **Sin Llave**, los golpes son de cadena: mismas formas, otra pose y menos daño.
- **La emboscada** usa `game.spare`: la vida no baja de uno, porque no hay forma de ganar.

### Bultos y balanzas

- **Bultos** (`src/systems/parcels.ts`): pesan uno, igual que Rook; con Rook encima, dos. Flotan. Con una punta fuera del plato todavía no pesan, y se acomodan solos.
- **Balanzas, rejas, sellos y puertas de tiza** (`src/story/ledger.ts`): datos de la sala (`scales`, `grates`, `ban`, `chalks`). Una balanza vacía también cuadra, pero no abre.
- **La seguidora** (`src/entities/follower.ts`): Lía pisa donde pisó Rook, un poco después. No necesita saber saltar.

Los números están en `src/config/ledger.ts`.

### Lo que pesa

- **Grúas** (`src/story/cranes.ts`): la palanca avisa un momento, para dar tiempo a subirse. Recuerdan dónde quedaron (`dials`, en el guardado) y nunca se traban.
- **Contenedores que se hamacan** (`src/story/shipyard.ts`): se mueven con la velocidad exacta del péndulo, no con la medida entre cuadros. El salto se lleva esa velocidad, con un tope (`CARRY`).
- **Torretas** (`src/story/turrets.ts`) y **mamparos, puertas blindadas y suelos podridos** (`shipyard.ts`): datos de la sala (`turrets`, `bulkheads`, `blastdoors`, `rotten`).
- **Marejada** (`src/systems/surge.ts`): mide el fondo de la sala una vez y sube desde ahí.
- **Barco que se inclina** (`src/systems/tilt.ts`): gira la cámara y empuja; el suelo sigue recto. El dibujo baja siempre para el lado hacia el que resbala Rook.
- **Resbalar no es caminar** (`player.ts`): cuando algo lo empuja y nadie aprieta una flecha, Rook se afirma con los brazos abiertos. Vale para barcos, mareas y viento.
- **Umbral** (`src/systems/threshold.ts`): quien cruza corriendo no puede volver a la sala anterior hasta soltar la flecha. Evita los bucles entre dos salas que se conectan por el mismo lado.
- **Derrota**: con Rook en el suelo (`game.fallen`) el combate se detiene y no se abre ningún diálogo.
- **Puertas de cuatro baldosas** (mamparos, tiza, raíces, rejas): siempre con pared encima. Lo revisa `tests/playnotes.mjs`.
- **Lo que se usa y lo que adorna**: lo que la Chispa puede mover chisporrotea cuando Rook pasa cerca, y su dibujo no se repite como decorado.
- **Balas de cañón, chapas, barriles y remaches** (`src/systems/cargo.ts`): también hieren a enemigos.

Los números están en `src/config/hull.ts`.

### Líquidos, burbujas y nubes

Todo lo que cae al suelo pasa por `src/systems/spills.ts`, sin importar quién lo haya tirado: dos líquidos que se tocan se mezclan. Lo que sale de una mezcla (burbuja, escalón, balsa o nube) es un `Product` de `src/systems/mixture.ts`: dura un rato y se va solo. Los enemigos también se envenenan (`src/entities/venom.ts`), salvo los `acidproof`. Los números están en `src/config/liquids.ts`.

### El ruido

Todo lo que suena pasa por `src/systems/noise.ts`: quién lo hizo, dónde y hasta dónde llega. Lo que tiene oídos (piedras, cristales, topos, bocinas, puertas) se anota ahí y decide qué hacer. En las salas con `quiet` se dibuja un círculo con el alcance exacto: **ninguna regla depende de oír el juego.** Los números están en `NOISE`, en `src/config/physics.ts`.

### Cuaderno

Seis páginas: **Estado** (vida, engranajes, niveles y totales), **Habilidades** (y los estados que Rook ya sufrió), **Armas** (niveles y técnicas; Enter la pone en la mano), **Colección** (reliquias, grabaciones y objetos), **Misiones** y **Mapa**. Todo sale de los registros de `src/data/`.

- **Secciones que se pliegan** (`unfold`, en `src/ui/notebook/entries.ts`). La Colección va por región y las Misiones, en pendientes y completadas. Las regiones están en `src/data/regions.ts`: **un bioma nuevo se anota en la suya.** Cada pieza sabe sola de qué región es, por la sala donde está o por su capítulo; si no se puede deducir, lo dice ella con `region`.
- **Mapa** (`src/ui/map/`). Cada sala se dibuja con su forma real, sacada de sus sólidos (`roomShape`). Se ve una región a la vez y se pasa de una a otra con arriba y abajo. Muestra a Rook, los Faros, los caminos sin explorar, quién tiene una misión y el siguiente paso de la misión elegida, con una leyenda debajo. El destino se ve siempre, aunque la brújula esté apagada.
- **Registro de la partida** (`src/ui/logView.ts`): una tabla con el nombre de cada columna, que se recorre con arriba y abajo.

**Habilidades** se abre directo con H. Agrupa por uso (moverse, pelear, Eco), muestra el botón de cada una y permite elegir con qué chip pelea Eco. Una habilidad nueva aparece sola al sumarla a `TOOLS`, en `src/data/abilities.ts`.

### Qué se ve mientras se juega

Solo lo que cambia: la vida, el chip de Eco cuando hay más de uno, las armas en la mano cuando hay con qué cambiarlas (cada cosa, con la tecla que la cambia), los estados con sus puntos y, por un momento, la experiencia que gana un arma. Cuando la luz del Foco hace efecto sobre algo, un aro se completa a su alrededor: sin aro, alumbrar ahí no sirve de nada. La lista de habilidades no va en pantalla: crecía con cada capítulo.

### Carteles, marcas y avisos

- **Carteles** (`src/data/signs.ts`, `src/systems/signs.ts`). Toda salida a pie que cruza a otra zona recibe uno solo, con el nombre de esa zona. Los que dicen algo más preciso se escriben en `SIGNS`. Al acercarse se lee qué hay hacia cada lado, y el dibujo sale de esas direcciones.
- **Marcas** (`src/systems/beckon.ts`). Una lupa flota sobre lo que se puede examinar y aún no se miró; sobre quien ofrece, sigue o cierra una misión va otra marca, la misma que usa el mapa (`src/systems/givers.ts`). Un punto de examinar sin ningún objeto lleva `post: true`, que pone un hito.
- **Escotillas** (`src/systems/hatches.ts`): se dibujan abiertas o cerradas según se pueda bajar o no.
- **Textos breves:** `fx.rise(x, y, texto, color)` hace subir un texto con borde oscuro. Así se anuncia cada estado que se suma («+1 veneno»), con el color que tiene en `src/config/ailments.ts`.
- **Avisos** (`src/ui/notices.ts`): los que cuentan algo llevan una clave, y el nuevo reemplaza al anterior en vez de apilarse. Las misiones de juntar o de vencer dicen cuántos van.
- **Consejos por altura:** `rows` en un consejo lo limita a unas filas de la sala. En una sala alta con varios pisos en la misma columna es obligatorio: `tests/signals.mjs` lo exige. Con `carrying`, sale solo mientras Rook lleva algo en las manos (`src/core/carry.ts`).
- **Cuántos consejos** (`src/ui/tips.ts`): siempre, una sola vez o ninguno. Se pregunta en cada partida nueva (`askHints` en `src/ui/menu.ts`), se cambia en Opciones y vale al instante. «Una sola vez» cuenta por partida (`tips` en el guardado) y solo lo que se alcanzó a leer. Rige para todos los textos `hint.*`. **Lo que alguien necesita para no quedar atascado no lleva esa clave:** las salidas cerradas (`ui.barred`), los avisos de jefe (`hud.warn`) y la habilidad que falta (`HINT_NEEDS`) salen siempre.
- **Lo que gira** (`things.addCrank`, en `src/systems/interactions.ts`): ruedas y válvulas llevan una flecha en círculo y se mueven a golpes o con el botón de usar. Los engranajes del fondo son decorado. **Una rueda roja que no gira no se pone de adorno.**
- **Compuertas de salida** (`src/systems/exitGates.ts`). Toda salida a pie que pide un poder, o que la historia aún no abre, queda tapada por una compuerta con el ícono de lo que falta. Sale sola de `requires`, `until` y `src/data/passes.ts`. La primera vez que Rook vuelve con el poder, se abre delante suyo (`way.<sala>.<destino>`).

### Faros

Con la red encendida y otro Faro conocido, un Faro ofrece descansar o viajar. Viajar abre el mapa del cuaderno (`src/ui/travel.ts` sobre `drawMap`), con los mismos íconos y la misma leyenda: izquierda y derecha pasan de Faro en Faro, aunque estén en otra región; arriba y abajo cambian de región, tenga Faros o no. Empieza en el más cercano al objetivo si la brújula está encendida. Adónde se puede ir lo dice `src/systems/network.ts`.

### Brújula de misiones

Ayuda opcional: viene apagada. Se elige al empezar una partida nueva (`askCompass` en `src/ui/menu.ts`) y se cambia en Opciones. Señala el siguiente paso de una misión.

- **Qué misión.** La que se elija en Cuaderno → Misiones con Enter; elegirla enciende la brújula y volver a elegirla la suelta. Sin elección sigue el hilo principal (`trunk` en `src/data/quests.ts`). Entre un capítulo y otro, `THREADS` dice hacia dónde sigue el camino.
- **Dónde está.** Objetos, vecinos, enemigos y recuerdos se ubican solos desde los datos de las salas. Lo que ocurre en una escena se anota en `src/data/goals.ts`. **Todo paso nuevo necesita uno de los dos:** `tests/compass.mjs` lo exige.
- **Por dónde.** `src/systems/route.ts` busca el camino más corto entre salas. Evita los pasos cerrados (`requires`) y los que piden algo que Rook aún no tiene (`needs`), y usa la red de Faros cuando existe.
- **Cómo se ve.** `src/systems/compass.ts` dibuja la aguja en 24 direcciones y la marca sobre el destino; `src/ui/guideLabel.ts` escribe el rumbo. Se oculta en diálogos, escenas y peleas de jefe.

### Caritas de Eco

Son un gesto ocasional, no un indicador. Cada grupo se agota antes de repetirse y ninguna sale a menos de 7 s de la anterior.

| Situación | Variantes | Frecuencia |
| --- | --- | --- |
| Calma | 12 | Cada 28 a 60 s |
| Pelea a la vista | 12 | A veces al empezar; luego cada 11 a 20 s |
| Diálogo | 12 | Como mucho una por conversación, no siempre |
| Golpe con poca vida | 4 | Al ocurrir |
| Victoria o secreto | 4 | Al ocurrir |
| Oscuridad | 12 | Cada 9 a 19 s, y al asustarse |

En cinemáticas no aparecen.

### Poderes elementales de Eco

Las armas son para pelear; los poderes de Eco, para resolver acertijos. Todos aturden o alteran a los enemigos; solo la Brasa hace daño.

| Poder | Dónde | Para qué sirve |
| --- | --- | --- |
| Chispa | Prólogo | Enciende nodos: compuertas y plataformas de luz. Paraliza máquinas y baja escudos |
| Brasa | Fundición Crisol | Quema raíces y funde sellos. Suma 3 de daño a la Chispa. Al Eco Roto no lo quema |
| Escarcha | Bombas Anegadas | Congela un trozo de superficie para pisarlo, una cascada para treparla o a un enemigo para usarlo de escalón. Dura unos segundos |
| Recuerdo con sonido | Pueblo hundido | El Recuerdo dura más, se oye, y un pulso señala hacia lo escondido en la sala |
| Viento | Aserradero Caída Verde | Mueve plataformas colgantes, hace girar aspas, despeja humo y desvía proyectiles |
| Resonancia | Cantera Veta Hueca | El Foco hace cantar los cristales: abren compuertas y engañan a quien se guía por el oído |
| Tormenta | Central Jaula de Tormentas | Un rayo sobre el enemigo más cercano, que salta a los demás. Enciende nodos de tormenta |
| Foco | Refinería Pozo Negro | Alumbra hacia donde mira Rook y deshace a los Ausentes antes de que tomen cuerpo. Ver [el Ala Cerrada](BIOMAS.md#54-refinería-pozo-negro) |

### Vínculo con Miri

Valor oculto de 0 a 100 que empieza en 20.

| Acción | Cambio |
| --- | --- |
| Respuesta que la apoya | +3 a +5 |
| Escolta con dos golpes o menos | +5 |
| Entregarle una reliquia que pidió | +4 |
| Respuesta que la hiere | −3 |

Desde 60 se activan las variantes marcadas **[Vínculo alto]** en el guion. Nunca bloquea el avance.

## 3. Enemigos

Los del Subsuelo y los biomas siguientes están en [BIOMAS.md](BIOMAS.md).

| Enemigo | Ataque | Respuesta |
| --- | --- | --- |
| Rata de chatarra | Corre y muerde | Golpe simple |
| Murciélago de óxido | Cae en picada | Disparo o golpe hacia arriba |
| Dron escudo | Avanza cubierto por delante | Saltarlo y golpear por la espalda |
| Dron explorador | Cae en picada | Disparo o golpe hacia arriba |
| Tasador | Lanza tiza explosiva | Acercarse entre lanzamientos |

### GARM-7

| Fase | Ataques | Lo que exige |
| --- | --- | --- |
| 1. Caza | Embestida que lo aturde contra el muro; mordida | Saltar y golpear mientras está aturdido |
| 2. Artillería | Misiles en arco desde la grúa | Disparar al núcleo |
| Quiebre | Rompe el suelo | Conseguir el Impulso y volver |
| 3. Furia | Barrido de fuego; doble embestida | Atravesar el fuego con el Impulso |

**Huidas.** Lo que persigue a Rook quita la mitad de la vida total, redondeada hacia arriba. Toda huida nueva lo cobra con `overrun()`, de `src/systems/pursuit.ts`, y después retrocede, para que un alcance no sean dos.

**Peligros del lugar.** Las púas, el vacío y el agua honda también matan a los enemigos que caminan. Quien nada (`aquatic`) o vuela no se ahoga.

**Ritmo.** Las esperas y los avisos corren un poco más rápido que el reloj del juego (`src/entities/tempo.ts`); los golpes en curso, no.

Todo capítulo tiene al menos dos subjefes antes de su jefe final. Reglas para todos los jefes: aviso visual y sonoro de al menos 0,5 s, reintento desde la última fase alcanzada y siempre una forma de ganar sin recibir daño.

### Modo difícil

Se elige al empezar (`state.data.hard`) y no cambia vidas ni daños. `hard()`, en `src/entities/hard.ts`, dice si está activo: en la historia, por la partida; en el boss rush, por el nivel 3. Ahí están también sus números (`HARD`).

- **Ritmo.** `sharpen()` acelera reloj y cuerpo (`pace`) y `tempo()` acorta las esperas (`wait`). Los enemigos que son parte de un acertijo (`timed`) y las salas que se juegan con Miri quedan como estaban. El modo asistido sigue aparte y devuelve las esperas a su largo original.
- **Barrera.** Tras un golpe de Rook, `enemy.barrier` rechaza los disparos sin cargar durante 0,3 s. Los golpes cuerpo a cuerpo y el Disparo cargado siempre entran, y tampoco frena explosiones ni derrumbes.
- **Ataque final** (`src/entities/ultimate.ts`). Un jefe lo declara en `finisher()`: nombre, poses, duración y `cast(cue)`, que reparte los golpes en el tiempo. Lo suelta con `if (this.unleash(…)) return;` donde elige su próximo ataque. La primera vez sale a los 7 s o al bajar del 65 % de la vida, lo que llegue antes (`EARLY`): así nadie termina la pelea sin verlo. Si no puede en una fase, `finisher()` devuelve `undefined`. También lo tienen Brakk, Inés y el Desagüe. Las piezas que comparten están en `src/systems/finale.ts`.
- **Jefes** (`HARD_BOSS` y `tougher()`). Esperan y avisan menos, y quedan expuestos menos tiempo. Cada uno puede sumar lo suyo con `tougher(normal, difícil)`: Brakk golpea dos veces, Inés tira una andanada más, el Desagüe aspira más. En la huida de Crisol el fuego acelera si Rook le saca ventaja. Cardo alterna tandas de sierras (`TOUGH`, en `cardoSaws.ts`): agregar una es agregar una lista de tiempos e inclinaciones. El gas del Cabeceador avanza y envenena (`hunts`, en `src/systems/gas.ts`) y él lo enciende con `hazards.ember()`; también tiene ataque final.
- **Lo que hunde** usa `MUD_HARD` en lugar de `MUD` (`src/config/physics.ts`): caminando se aguanta cerca de un segundo y medio antes de tener que saltar.
- **Todo ataque final nuevo se esquiva sin habilidades.** `tests/hard.mjs` anota qué zona hiere en cada cuadro y busca un camino caminando y saltando.

### Boss rush

Un modo aparte de la historia. La partida vive en `src/rush/run.ts` y las pantallas en `src/scenes/rush.ts`; el combate ocurre en la sala de cada rival, con su código de siempre.

- **Roster** (`src/rush/roster.ts`): sala, suceso que cierra la pelea, cara y poderes. `helps` es lo que se echa de menos (la tarjeta avisa), `lends` lo que el lugar presta durante el combate (la escafandra bajo el agua), `frail` cuánto más daño recibe y `gentle` quien no se vence a golpes.
- **Sin poderes.** `lacking('wind')` es verdadero solo en este modo y sin ese poder. Con eso cada jefe abre otra salida: Cardo se desgasta a golpes, el piso de Varga cede solo, la coraza de Rattigan deja pasar parte del daño. En la historia no cambia nada. **Todo jefe nuevo que exija un poder necesita la suya.**
- **Niveles** (`src/rush/pace.ts`): `PACE` acelera el reloj, el cuerpo y las animaciones; `HASTE`, las esperas entre ataques. El nivel 3 suma la barrera y los ataques finales del [modo difícil](#modo-difícil). La vida no sube. El daño se empareja con la vida del rival para que un combate dure parecido con todos.
- **Premios** (`src/rush/rewards.ts`): una tarjeta ofrece siempre el Impulso (`FIRST`) hasta obtenerlo. Del resto, solo sale lo que se puede usar. Un chip pide la Chispa, y un poder que sirve contra pocos rivales deja de salir cuando ya cayeron.
- **Combate** (`src/rush/duel.ts`): reemplaza a la apertura y al cierre de `bossFight`, sin charlas. Miri está en `src/rush/ally.ts`.
- **Guardado:** `ferralia.rush`, aparte. Durante el modo `state.sandbox` impide tocar la partida de la historia. Salir a mitad de un combate devuelve a la elección, con las mismas tarjetas.

## 4. Arte

- Pixel art con estética anime; personajes de 32 a 48 px y unas tres cabezas de alto.
- **Una paleta por personaje**, compartida por retrato y sprite.
- **Nadie es primo de nadie.** Cada personaje tiene especie, silueta, ropa y mirada propias. Si dos se confunden en sombra, uno se rediseña.
- **Expresión:** a Ferralia le falta agua, comida y sueño, y se nota. La boca va recta o caída (`mouth` en `anatomy.py`). Una sonrisa se dibuja a mano y necesita un motivo de personaje.
- **El retrato manda.** Lo que se ve en el retrato (sombrero, manchas, cuernos, bufanda) se tiene que ver en el sprite.
- **Cuatro planos de fondo:** cielo, lejos, medio y cerca, cada uno con más aire que el anterior. Todo lo que se ve se apoya o cuelga de algo. Reglas y motivos en [PERCEPCION_Y_ARTE.md](PERCEPCION_Y_ARTE.md).
- El color cuenta la historia: naranja y crema al inicio, violeta en la huida, fuego en el jefe.

| Personaje | Paleta |
| --- | --- |
| Rook | Abrigo `#C4622D`, bufanda `#4E8C88`, pelaje `#D9773A` y `#F2D7B0`, latón `#B8863B` |
| Miri | Pelaje `#F3E2C4`, pelo `#A9552B`, ojos `#3FB57A`, abrigo `#7A2335`, broche `#C9A04A` |

**Rook:** capucha, bufanda sobre el hocico, gafas en la frente y abrigo holgado. La silueta no debe sugerir género. Nunca se muestra sin bufanda.

## 5. Sonido

- **Música:** 73 temas propios, tocados en vivo por el juego con instrumentos grabados, como en las consolas de 32 bits. No son canciones ya grabadas: el juego lee una partitura y hace sonar cada nota.
- **Cambios de tema:** el que se va se apaga y el que llega entra de a poco, salvo los de pelea y huida. Una escena no cambia el tema del lugar por otro más alegre: a lo sumo lo calla.
- **Efectos:** sintetizados con Web Audio.
- **Referencias de estilo, sin copiar melodías:** *Solatorobo* (acordeón, cuerdas y pueblos cálidos), *Mega Man X* y *Zero* (guitarra, bajo y batería en la acción), *Hollow Knight* (piano, cuerdas y coro con mucho aire).
- **Las melodías no cambiaron** respecto de la primera versión. Lo nuevo es quién las toca, los acordes, las segundas voces, los bajos y la percusión. Cada tema tiene varias secciones antes de repetirse.
- **Opciones → Estilo de música** vuelve al sonido original en plena partida.
- **Peso:** los instrumentos suman 3,7 MB. El juego completo pasa de 4,7 a 9,7 MB.
- La melodía de la fiesta vuelve lenta y triste en la Cámara Hacedora. En el Archivo Hundido se descubre que era un canto fúnebre humano.

## 6. Código

### Herramientas

Phaser 4, TypeScript y Vite. Las pruebas usan Playwright. La compilación genera un único HTML.

### Estructura

```text
src/
  main.ts            Arranque y ajuste a la ventana
  config/            Física, golpes de cada arma (arms), estados (ailments), resolución y colores
  core/              Tipos, estado, guardado y carga de arte
  scenes/            Título, juego, interfaz y cierre
  entities/          Rook, Miri, Eco y bases de enemigo y jefe
    enemies/         Enemigos, un archivo por bioma
    bosses/          Jefes y subjefes
    wade.ts, roll.ts Nadar, hundirse en el barro y rodar
    hook.ts          Garfio: columpio y tirón
    wrench.ts        El arma que Rook lleva en la mano; lance.ts, la que arroja
    tempo.ts, menace.ts  Ritmo de los enemigos y dificultad que crece
    hard.ts, ultimate.ts  Modo difícil y ataque final de cada jefe de capítulo
    burning.ts       Fuego prendido en un enemigo
  systems/           Combate, salas, efectos, controles e interacciones
                     (agua: basin, falls y water; Cauce: river; humo: air; Disco: disc;
                     luz: lamp y gloom; gas: gas; de dónde viene un sonido: hearing;
                     ruido: noise; onda de las Cargas: seismic; disparos: shots;
                     estados: ailments; llamas de la Lanza: embers; petróleo: tarfire;
                     camino de Miri: airway; electricidad: pulse, storm, volts, polarity y phase; peso: cargo, surge y tilt; plataformas que bajan: riding; suelos que no son baldosas: footing;
                     lo que orienta: signs, beckon, hatches y exitGates; red de Faros: network;
                     fondos: backdrop y gaze; apoyos: supports y rigging)
  story/             Qué ocurre en cada sala
  rush/              Boss rush: partida, rivales, premios, niveles y Miri
  data/              Biomas, salas, habilidades, técnicas, misiones, colección y diálogos
  dev/               Modo desarrollador: notas de prueba y repetición
  ui/                Cuadro de diálogo, menús, avisos y vida
    notebook/        Páginas del cuaderno
    map/             Mapa: regiones, forma de cada sala, íconos y leyenda
  audio/             Motor de sonido, efectos (sfx) y música original (classic y themes)
    music/           Música nueva: acordes, estilos de acompañamiento, instrumentos y reproductor
      scores/        Partituras, un archivo por zona
  i18n/              Textos en español e inglés
  assets/            Arte generado; no se edita a mano
tools/check_docs.py  Avisa si la documentación no coincide con el juego
tools/art/           Programas en Python que dibujan todo el arte
tools/audio/         Recorta y empaqueta los instrumentos grabados
tools/listen/        Página para escuchar toda la música sin jugar
tests/               Jugador automático (bot, uno por capítulo desde el 4, y routes), reglas, agua, misiones y secretos
docs/                Esta documentación
```

**Cambios del mundo.** Cuando un suceso altera cómo se ve una zona entera (Crisol apagada, el horizonte sin humo), se declara en `src/core/world.ts`. Las salas no se duplican.

### Cómo agregar contenido

- **Una sala:** se suma a `src/data/rooms/` y se enlaza con `exits`. Secretos, agua, boyas y compuertas de Chispa también son datos. Si ocurre algo en ella, se escribe en `src/story/`.
- **Un diálogo:** los textos van en `src/i18n/`, en un archivo por capítulo con ambos idiomas; el orden y las respuestas, en `src/data/dialogues/`.
- **Agua:** se declara en la sala con `water`. Un estanque puede tener otro nivel (`other`), ruedas (`wheels`), compuertas que lo aguantan (`shutters`), corriente (`flow`) o un tapón (`plug`). Las cascadas van en `falls`. Siempre debe haber una rueda del lado al que se puede llegar.
- **Troncos, cintas, sierras, contrapesos, argollas y hongos:** `logs`, `belts`, `blades`, `weights`, `rings` y `caps`. Cada tronco necesita un refugio a la vista. Una repisa que se alcanza desde abajo va en `platforms`, no en `solids`: el Garfio lanza hacia arriba.
- **Quién acompaña:** los tramos en que Miri camina con Rook fuera de Cogsend se declaran en `VISITS`, en `src/core/world.ts`.
- **Bombas, gas, llamaradas, tablones, suelos agrietados, vidrio y placas:** `pumps`, `gas`, `flares`, `boards`, `floors`, `glints` y `plates`. Un suelo agrietado tapa un hueco de `carve` y su ancho es múltiplo de tres. El vidrio y las llamaradas se prueban siempre con `tests/heights.mjs` o con el jugador automático.
- **Techo suelto, puntales, vagonetas, roca marcada y roca dura:** `loose`, `struts`, `carts`, `marks` y `hardrocks` (`src/story/quarry.ts`). **Cristales, compuertas que escuchan, bocinas y puertas de silencio:** `chimes`, `choirs`, `horns` y `hushes` (`src/story/crystals.ts`). Un puntal nunca debe poder cerrar el paso: si la losa cae mal, tiene que haber otro camino.
- **Hablar en voz baja o con las manos:** una línea que empieza con `(` se escribe más tenue y sin voz. Quien habla con señas no tiene voz: se decide en `src/ui/dialogueBox.ts`. `src/data/dialogues/sounds.ts` hace sonar algo mientras se lee una línea.
- **Enredaderas:** `thickets`. Solo ceden con fuego, filo o una mina. Van después del capítulo 2, cuando Rook ya tiene la Lanza.
- **Frases al pasar:** `ui.bark(escena)` dice una conversación del guion sin detener la partida. Para persecuciones y esfuerzos.
- **Mover a Rook en una escena:** `player.walkTo(x)`. `body.reset` lo hace aparecer de golpe y solo sirve con el telón cerrado. `player.pose(cuadro)` dura hasta que Rook vuelve a responder.
- **Con qué se hace daño:** `strike` y `hurt` aceptan un elemento (`fire`, `poison`, `water`, `fear`, `noise`), que decide qué estado se junta. Los enemigos lo declaran en `ELEMENT_OF`; los jefes, en su clase.
- **Oscuridad:** `dark: true` es penumbra; `dark: 'dim'`, una cueva donde casi no se ve; `dark: 'deep'` no deja ver sin el Foco. La dibuja `src/systems/gloom.ts`, y toda luz (Foco, lámparas, chispas, disparos) se registra ahí.
- **Quién está y quién no:** un vecino aparece con `requires`, se va con `until` y pasa un tiempo en otro lado con `away`. Lo decide `isPresent`, en `src/core/world.ts`.
- **Entrar y salir de una escena:** con `src/story/passing.ts` (puerta, escotilla, sombra, bote) o caminando. Nadie se vuelve transparente ni aparece en su sitio.
- **Caminar en una escena:** `walk(game, quién, id, columna, ms)` o `stride`, en `src/story/walking.ts`. Elige entre caminar y correr según la velocidad y ajusta el ritmo de las piernas a lo que avanza. **No se mueve a un personaje con `tweens` a mano:** queda quieto y parece que lo arrastran. Si usa el cuerpo de otro dibujo, se anota en `src/data/bodies.ts`. `tests/notebook.mjs` revisa que toda animación pedida exista.
- **El final de una pelea:** `src/story/endings.ts`. Con `quiet`, la pantalla corta a negro y la escena que sigue empieza con `reveal(game)`. Con `stays`, sigue en el mismo lugar y sin corte.
- **Un fondo nuevo:** se pinta en `tools/art/scenery/` y se genera con `npm run art -- fondos`. Si la historia lo cambia, la variante se declara en `FACES` (`src/core/world.ts`) y solo trae los planos distintos.
- **Un objeto que cuelga** se declara en `HUNG` (`src/systems/rigging.ts`); uno que va clavado a la pared, en `HELD` (`tests/afloat.mjs`).
- **Saltos de lugar o de tiempo:** `ui.interlude(lugar, momento)` deja la pantalla en negro con dos líneas. Sin eso, un cambio de sala después de una escena se siente como un corte.
- **Una pista:** si enseña una habilidad, se anota en `HINT_NEEDS` (`src/data/abilities.ts`). Quien todavía no la tiene lee que le falta, en vez de una combinación que no va a funcionar.
- **Crecidas:** `flood` en la sala. `high` es la fila que alcanza: todo lo que esté más arriba es refugio.
- **Un bioma, un enemigo o un jefe:** ver los pasos en [BIOMAS.md](BIOMAS.md#7-cómo-sumar-un-bioma-al-código).
- **Una misión:** ver [MISIONES.md](MISIONES.md#6-cómo-sumar-una-misión).
- **Una técnica:** se suma en `src/data/skills.ts` y se usa con `state.skill`.
- **Un tema musical.**
  1. **Partitura:** se escribe en `src/audio/music/scores/` y se suma a `index.ts`. `sections` tiene los acordes de cada parte; `form`, el orden en que suenan; `parts`, quién toca y qué hace en cada sección.
  2. **Estilos:** una melodía se escribe nota por nota con `tune`. Lo demás se adapta solo a los acordes: `pad` (sostenido), `arp`, `strum`, `stab`, `power`, `bass` y `beat`. Todos están explicados en `arrange.ts`.
  3. **Un instrumento nuevo** se declara en `tools/audio/catalog.py` y se genera con `python3 tools/audio/build.py`. Si es de otra colección, su licencia va en `TERCEROS.md`.
  4. **Revisión:** `npm run listen` crea la página para escucharlo y `node tests/music.mjs` avisa si hay choques de notas o volúmenes fuera de lugar. Las dos cosas miden: si es bonito, lo decide una persona.
- **Los dos acabados de los dibujos.** Cada dibujo se genera dos veces con las mismas formas: `fine` (nuevo, con volumen y detalle) y `classic` (el original, intacto). Los dos ocupan el mismo lugar en `atlas.webp` y `atlas-classic.webp`, y `applyArt` cambia de uno a otro en plena partida desde Opciones → Dibujos. Lo que solo existe en el acabado nuevo va detrás de `if c.fine`. Para volver atrás del todo: poner `classicArt: true` por defecto en `core/state.ts`, o borrar `fine` de `build.py`.
- **Un personaje.** Tiene tres partes, y al final se ejecuta `npm run art`:
  1. **Cuerpo:** colores en `LOOKS` (`people.py`, acabado clásico) y en `NEW` (`wardrobe.py`, acabado nuevo: ropa, cola, cuello y tamaño).
  2. **Cabeza del sprite:** una función en `heads_town.py`, `heads_road.py`, `heads_river.py`, `heads_refinery.py` o `heads_quarry.py`, con las piezas comunes de `heads.py`.
  3. **Retrato.** Guarda el PNG de 1024 × 1024 en `tools/art/retratos/` con el identificador del personaje. Para las expresiones se agrega el sufijo del gesto, por ejemplo `miri_calm.png`. Si el personaje aún no tiene un retrato generado por código, registra su identificador en `NEW` de `painted.py` para que el dibujo aparezca en ambos acabados.
- **Preparación de los retratos.** `painted.py` reduce cada PNG a 84 × 84 y recorta la transparencia del borde. Meridian y el Centinela llenan el cuadro. El acabado clásico conserva sus dibujos originales. Si falta un PNG de un personaje de `CAST`, el acabado nuevo usa su dibujo de `faces_*.py`.
- **Dibujos de respaldo.** Cada función de `faces_*.py` se registra en `CAST` de `faces.py`. El pincel de `brush.py` trabaja a ocho veces el tamaño final y asigna un material y luz a cada punto. Los pliegues (`fold`), mechones (`strands`) y pelajes (`fuzz`) modifican la luz. Al reducir, cada píxel toma el color predominante de la paleta. Los ojos, hocicos y bigotes están en `anatomy.py`.
- **Actualización.** Ejecuta `npm run art -- dibujos` para regenerar los dos atlas y sus coordenadas. Ejecuta `python3 tools/art/faces.py` para actualizar la [lámina del reparto](img/reparto.png) con los mismos retratos que usa el juego.

### Reglas

1. **Un archivo, una responsabilidad.** Si pasa de unas 300 líneas, se divide.
2. **Contenido fuera de la lógica.** Agregar una sala o un diálogo no obliga a tocar el motor.
3. **Sin números sueltos.** Todo valor ajustable vive en `config/` con su unidad en el nombre: `JUMP_BUFFER_MS`.
4. **Nombres en inglés, comentarios y documentación en español.**
5. **Los comentarios explican el porqué.** Cada módulo abre con una descripción breve.
6. **Funciones cortas y con nombre claro**, antes que un comentario que las aclare.
7. **TypeScript estricto.** Sin `any` salvo que se justifique al lado.
8. **Ningún texto visible en el código.** Todo pasa por `i18n/`.
9. **Commits pequeños en español** que digan qué cambia y por qué.

### Datos de ejemplo

```ts
/** Una línea de diálogo. El id coincide con la escena en GUION.md. */
interface Line {
  who: Speaker;
  text: TextKey;        // "P-06.1"
}
```

### Guardado

Usa `localStorage`, con número de versión para poder migrar partidas antiguas. Guarda sala, vida, habilidades, objetos, decisiones, vínculo y mapa. Si falla el almacenamiento, el juego sigue y avisa.

**Punto de control y Faro son dos cosas.** `checkpoint` avanza solo al entrar donde un jefe; `beacon` es el último Faro donde se descansó. La pausa y la derrota ofrecen las dos vueltas. La del Faro solo aparece si desde ahí se puede regresar a pie, para no cortar una huida (`src/systems/rescue.ts`).

**Nadie se salta un poder.** `src/data/passes.ts` dice qué hay que saber para entrar a ciertas salas y a qué Faro se vuelve si falta. Vale para las salidas, para «Continuar» y para las vueltas de la pausa. **Toda sala nueva que no se pueda ganar sin un poder se anota ahí;** `tests/rescue.mjs` comprueba que desde ese Faro se llegue a aprenderlo. En las púas la picada no rebota.

**A un jefe sí se entra sin el poder, y la pelea lo dice.** Si es imprescindible, la sala lleva `fight` en `passes.ts`: el aviso queda abajo toda la pelea, con dónde buscar el poder, y al volver con él se olvidan esos sucesos y la pelea empieza de cero, con sus escenas. Si solo ayuda mucho, se anota en `EASIER` y el aviso dura unos segundos.

## 7. Escritura e idiomas

- **Rook no tiene género gramatical.** Prohibidos los adjetivos, participios, artículos y pronombres que lo revelen, también en boca de otros. En inglés se usa «Rook» o «you»; si no se puede evitar, *they*.
  - Mal: «¿Estás cansado?» Bien: «¿Dormiste algo?»
  - Mal: «Salen los dos juntos». Bien: «Salen a la vez». Con Miri, el plural masculino también delata.
- Rook habla en frases cortas. Miri puede extenderse.
- Máximo de dos líneas por cuadro de diálogo, unos 90 caracteres.
- El texto en inglés se adapta, no se traduce palabra por palabra.

| Español | Inglés |
| --- | --- |
| Hacedores | Makers |
| Tasadores | Tallymen |
| Noche de los Faroles | Lantern Night |
| Faro de Señal | Signal Beacon |
| Impulso | Dash |
| Eco | Echo |
| Chispa | Spark |
| Archivo Hundido | Sunken Archive |
| Cumbres Aurelia | Aurelian Heights |

## 8. Accesibilidad

- Controles reasignables. *(Pendiente.)*
- Opción para reducir temblor de pantalla y destellos.
- La información nunca depende solo del color.
- Velocidad de texto ajustable y diálogos que se pueden releer. *(Pendiente.)*
- Modo asistido: más vida o menos velocidad enemiga, sin castigos.
- **Terror suave** (Opciones): penumbra más clara, Ausentes más lentos y sin sonidos bruscos. Lo que se sabe por el oído también se ve: donde gotea hay un brillo.

## 9. Pruebas

- **Documentación:** `npm run docs` compara guion y misiones con los textos del juego, y avisa si dos textos comparten clave.
- **Automáticas:** `tests/run.mjs` juega del prólogo al capítulo 10; con `--desde=sala` y `--hasta=sala` recorre un tramo, con `--brujula` compara el camino con el que ella propone, con `--saltos=archivo` anota lo que aparece o desaparece de golpe, con `--pelicula=carpeta` guarda cuadros de las escenas, y sus caminos están en `tests/routes.mjs`. `tests/secrets.mjs` confirma qué habilidad abre cada secreto (acepta una lista para probar solo algunos), `tests/heights.mjs` hace lo mismo con los que piden Garfio, Viento, Disco, Foco, Taladro, Celda mayor, Resonancia, Cargas, Martillo, Sello, Guardia, Impulso de fase, Tormenta, Cadena, Carrera o Riel, `tests/afloat.mjs` comprueba que ninguna plataforma ni objeto quede en el aire, `tests/reach.mjs` revisa sala por sala, sin jugarlas, que ninguna salida quede tapada por un muro y que todo objeto tenga camino, `tests/quests.mjs` completa las secundarias, `tests/compass.mjs` comprueba que la brújula sepa llevar a cada paso de cada misión, `tests/water.mjs` revisa agua, hielo, crecidas y Faros, `tests/music.mjs` toca los temas y busca notas que chocan, volúmenes disparejos, saturación y cambios que se quedan sonando, `tests/saves.mjs` confirma que los guardados de versiones anteriores siguen donde corresponde (con un número prueba desde ese capítulo), `tests/verdin.mjs` prueba los tres líquidos, sus mezclas, el Sello, la Guardia y las técnicas del capítulo 7, `tests/volt.mjs` el pulso, las llaves, los poderes, las técnicas y los encargos del 8, `tests/hull.mjs` las grúas, el envión, las torretas, la marejada, los poderes y los encargos del 9, `tests/ledger.mjs` lo que se quita y vuelve, la cadena, el Canje, las balanzas, la tiza y los encargos del 10, `tests/foes.mjs` prueba a cada enemigo contra cada ataque, púas y agua, `tests/notes.mjs` y `tests/playnotes.mjs` repiten lo que el autor anotó jugando (la segunda revisa además, en los datos de todas las salas, que ninguna puerta deje un hueco por arriba y que toda bajada se vea), y `tests/rules.mjs` vigila que no vuelvan fallas ya corregidas.
- **Boss rush:** `node tests/rush.mjs` simula 300 partidas para revisar las reglas y pelea contra los 56 rivales sin ninguna habilidad, en tiempo acelerado. Acepta una lista y un nivel (`cardo,varga 3`) y `--miri`.
- **Consejos:** `node tests/tips.mjs` prueba los tres modos junto a un consejo y en los de la historia, las Opciones y la pregunta de la partida nueva, en los dos idiomas.
- **Suelos:** `node tests/footing.mjs` recorre todas las salas, pone a Rook y a Miri sobre cada tipo de pieza que sostiene (losas, tapas, puentes, hielo, balsas, montacargas) y mira que ninguno caiga. También falla si un archivo crea un suelo que choca solo con Rook.
- **Señales:** `node tests/signals.mjs` revisa que las puertas se alcancen de pie, que cada consejo diga en qué piso vale, que el agua no pase sus orillas, las compuertas de salida, las marcas de lo que gira, la vuelta a la cubierta de la Draga y el viaje entre Faros.
- **Modo difícil:** `node tests/hard.mjs` prueba la pregunta, el guardado, la barrera, el ritmo y que cada ataque final se pueda esquivar. Acepta una lista (`cardo,varga`).
- **Humanas:** sensación de control, dificultad y emoción. Las decide una persona jugando.
- **Naturalidad:** leer cada línea en voz alta. Español latinoamericano neutro, frases completas y sin adivinanzas: si una línea necesita pensarse dos veces, se reescribe. «Llave» es la de chatarra; el agua sale de tuberías o llaves de agua. Eco siempre trata de usted.
- **Escritura:** revisar en cada cambio de guion que nada revele el género de Rook.

**Cuándo correr qué.** Durante un capítulo: `node tests/run.mjs --desde=<su primera sala>` y las pruebas de lo que se tocó. La partida completa (`npm test`) se deja para el final del juego, por decisión del autor: tarda más de una hora.

### Dos versiones para entregar

- `npm run build` lleva el modo de notas (F2 y F4). Es la del autor.
- `npm run build:itch` lo quita (`__NOTES__` en `vite.config.ts`). Es un solo `.html`, que itch.io acepta tal cual. Se probó dentro de un marco como el de itch.io: el teclado responde tras el primer clic y las flechas no mueven la página.
- Al terminar la última escena construida aparece el aviso de prueba de concepto (`unfinished`, en `src/scenes/ui.ts`). Sigue solo al último renglón de `PINS`: al sumar un capítulo se corre sin tocar nada.

### Errores que ya pasaron

Cada uno tiene una prueba que falla si vuelve.

| Qué pasó | Por qué | Regla |
| --- | --- | --- |
| `Cannot read properties of undefined (reading 'center')` al usar la Chispa con el chip de Brasa | La descarga acababa con el enemigo y, en la línea siguiente, el código pedía su `body`. Phaser lo borra al destruirlo | Después de golpear a alguien, preguntar `enemy.active`. Desde afuera se usa `enemy.middle`, nunca `body.center`. Lo vigila `tests/foes.mjs`: todos los enemigos contra todos los ataques |
| Rook parpadeaba al bajar en un contrapeso | La plataforma bajaba más rápido que la gravedad de un cuadro, y Rook quedaba en el aire cada dos cuadros | Lo que baja con alguien encima usa `src/systems/riding.ts` |
| Se bajaba por una escalera y se volvía por una puerta lateral | Cada sala declaraba su salida sin mirar la otra | La salida junto a la que se aparece es la inversa de la que se tomó: `by: 'down'` pide `by: 'up'` |
| Una enredadera se pasaba de un salto | Estaba al aire libre | Toda enredadera va bajo una pared, a cuatro baldosas del piso |
| El jugador automático se trababa en una sala que antes pasaba | Dos capítulos le enseñaban una instrucción con el mismo nombre, y la última pisaba a la primera | `window.botModes` rechaza un nombre repetido |
| Miri saltaba sin parar bajo una repisa | Iba en línea recta hacia Rook | Busca camino por el aire (`src/systems/airway.ts`) |
| El Garfio salía como Impulso | Se exigía arriba y Shift en el mismo cuadro | La orden se guarda 190 ms, en cualquier orden |
| Dos misiones se llamaban `clock`: una pisaba el nombre y los objetivos de la otra | Los identificadores se escriben a mano | `tests/rules.mjs` revisa que ninguna misión repita identificador y `npm run docs`, que ningún texto repita clave |
| Una llave de reparto subía y bajaba con la misma serie de golpes | Cada golpe la movía | Lo que cambia de estado a golpes ignora los que llegan pegados al anterior |
| Un plato de balanza quedaba un píxel más abajo que el piso, y Rook no podía salir | Se detenía «cerca» de su altura | Al llegar se coloca justo en su altura |
| Un bulto a medio subir trababa la balanza | Contaba como peso con una punta apoyada en el piso | Pesa recién cuando entró entero, y mientras tanto se corre solo |
| `ease is not a function` al mover la cámara | `camera.pan` no entiende `Sine.inOut`, aunque las animaciones sí | Con la cámara se escribe `Sine.easeInOut` |
| Rook se caía de un contenedor cuando subía | La plataforma lo empujaba hacia arriba, y el choque solo valía si él bajaba | Se compara con la velocidad de la plataforma, no con cero |
| La grúa temblaba para siempre al llegar | `setPosition` movía el dibujo, pero el motor le sumaba lo que había avanzado en ese cuadro | Lo que se detiene en un punto exacto usa `body.reset` |
| Una pinza se iba volando de la sala | Al alejarse, los enemigos se duermen y solo se frenaba su velocidad horizontal | Quien no tiene gravedad también frena la vertical |
| Los marinos pegaban a través de un mamparo | El golpe es un rectángulo y no miraba qué había en el medio | `strike` pregunta si hay una compuerta entre quien pega y Rook |
| En la cubierta a flote no había cielo | La variante solo traía el plano que cambia, y nadie buscaba los otros en el lugar de origen | Un lugar que es otro con algo distinto se declara en `SAME` (`src/core/world.ts`) |
| Los troncos del acopio quedaban quietos en el aire | Eran troncos de juego, que se detienen cuando Rook no se puede mover | Lo que se mueve en una escena usa animaciones propias, no objetos de la pelea |
| El juego se cerraba, a veces, al entrar donde había un marino de pie | Empezaba a respirar en un cuadro al azar de cuatro, y ese dibujo tiene dos | El azar mira cuántos cuadros hay |
| Los tambores huecos se hundían | El motor les sumaba su gravedad a la propia | Lo que calcula su peso apaga la del motor (`setAllowGravity(false)`) |
| Una farola en un pozo angosto dejaba a Rook sin salida | El aire iba de pared a pared, y desde adentro no se podía nadar | `tests/airpockets.mjs` prueba cada sala con todo encendido |
| Al bucear en un estanque viejo, Rook salía por abajo del mapa | Esos estanques nunca habían tenido fondo: antes se flotaba | El fondo de la sala es el fondo del agua (`swim.ts`) |
| Un objeto tapaba a otro que estaba más cerca | Se elegía el primero de la lista | Se elige el más cercano (`interactions.ts`) |
| En la Draga, Rook caía al agua una y otra vez | La crecida anotaba la cubierta como lugar firme, y al moverse el barco quedaba aire. En difícil, además, la Draga arrancaba antes de que bajara el agua | Lo firme es el suelo de la sala; donde lo seco se mueve, se vuelve a donde esté ahora (`flood.raft`) |
| No se podía salir del remolcador | La puerta estaba dibujada en el techo, once filas más arriba que el piso | Una puerta va a la altura de quien está de pie; `tests/signals.mjs` lo exige |
| Miri atravesaba la losa rota de la Plaza y caía al hueco | Cada suelo que no es baldosa pedía su choque con Rook por su cuenta, y nadie lo pedía para Miri. Además, ella no lo contaba como suelo al elegir dónde pararse | Un suelo nuevo se anota con `game.footing.addLedge()` o `game.addBarrier()` (`src/systems/footing.ts`), que lo hacen valer para los dos; nunca `collider(game.player, …)`. Lo vigila `tests/footing.mjs` |
| Miri caminaba por el fondo de los estanques mientras Rook flotaba | El agua limpia solo existía para Rook | Lo que el agua le hace a Rook vive fuera de `player.ts` y vale para quien camina con él. Lo vigila `tests/water.mjs` |
| La salida hacia Rattigan parecía dar al vacío | La sala medía 30 columnas y la pantalla muestra 40: a la derecha se veía el fondo pelado | Ninguna sala mide menos de 40 columnas por 22,5 filas. Lo vigila `tests/rules.mjs` |
| Miri avanzaba quieta, como arrastrada, en las escenas | `tick` le devolvía la animación de reposo en cada cuadro mientras la escena la movía | Mientras una escena la lleva, `led` apaga su conducta |
| Las arañas del techo volaban | Al aturdirlas perdían el techo y nada las devolvía | Un enemigo atado a un lugar guarda cuál es y vuelve a él |
| Las poses de las escenas no se veían | `tick` volvía a poner la de reposo en el cuadro siguiente | `pose()` se recuerda mientras Rook esté detenido |
| Rook quedaba para siempre debajo del suelo en el Silo | Caía por un hueco durante una escena, el borde del mundo lo frenaba y ese lugar se anotaba como firme | Bajo la sala nada es suelo (`trackGround`); `tests/rush.mjs argument` lo repite |

### Modo desarrollador: notas de prueba

Sirve para que quien juega avise de una falla sin tener que explicar dónde estaba.

| Tecla | Qué hace |
| --- | --- |
| **F2** | Congela el juego y abre una nota. Enter la guarda, Esc la cancela |
| **F4** | Lista de notas: ir a ese momento, repetir los segundos previos, vida infinita, descargar o copiar el informe |

Sin teclado se abre desde *Pausa → Notas de prueba*.

- **Qué guarda cada nota:** texto, imagen, versión, sala, posición, velocidad, vida, poderes, misiones y sucesos, enemigos con su vida y su turno, metal, cadenas, espejos, nivel del agua, cascadas congeladas y crecidas, diálogo abierto, errores del navegador y los botones de los últimos 9 segundos.
- **En la consola** (F12) aparece cada nota con sus datos completos. También se puede usar `notas.lista()`, `notas.repetir(3)`, `notas.repetir(3, true)`, `notas.informe()` y `notas.salir()`.
- **Repetir no toca la partida guardada.** Al salir, se vuelve a ella.
- **Para revisar un informe:** `npm run replay -- informe.json 3 --antes` vuelve a la nota 3 unos segundos antes, repite los botones y deja imágenes.
- **Límite:** repite la situación, no el azar. Un jefe vuelve con su vida y su fase, pero elige sus ataques de nuevo.
- Nada se envía solo: las notas quedan en el navegador hasta que alguien descarga el informe.

El código está en `src/dev/` y lo vigila `tests/dev.mjs`.

## 10. Riesgos

| Riesgo | Respuesta |
| --- | --- |
| El proyecto es enorme | Entregas jugables; no se avanza sin cumplir el criterio |
| El arte por código queda simple | Aprovechar el diseño de Rook o sumar a un artista más adelante |
| Miri molesta en las escoltas | Esquiva casi siempre saltando, usa la mochila para no caer y nunca muere |
| Parecerse demasiado a los referentes | Personajes, nombres, mapas y dibujos propios |

## 11. Licencias

| Material | Licencia | Archivo |
| --- | --- | --- |
| Código | PolyForm Noncommercial 1.0.0 | [`LICENSE`](../LICENSE) |
| Historia, guion, personajes, arte y música | CC BY-NC-SA 4.0 | [`LICENSE-CONTENIDO`](../LICENSE-CONTENIDO) |
| Título «Ferralia» y logotipo | Derechos reservados | [`README.md`](../README.md) |
| Phaser | MIT, de Phaser Studio | [`TERCEROS.md`](../TERCEROS.md) |
| Tipografía Jersey 10 | OFL 1.1 | [`TERCEROS.md`](../TERCEROS.md) |
| Notas de instrumentos: FluidR3 GM | CC BY 3.0, de Frank Wen | [`TERCEROS.md`](../TERCEROS.md) |
| Notas de instrumentos: VCSL y Virtuosity Drums | CC0 | [`TERCEROS.md`](../TERCEROS.md) |

En simple: cualquiera puede ver, aprender, modificar y compartir sin ganar dinero, dando crédito. Para vender se necesita permiso. El autor sí puede venderlo cuando quiera.

### Pendientes legales

El repositorio es público desde el 2026-12-23. Las Creative Commons no se pueden retirar a quien ya recibió la obra.

- [ ] Poner el nombre legal del titular.
- [ ] Revisar las condiciones de Google Playground: el juego no usa sus imágenes, pero el diseño de Rook se inspira en ellas.
- [ ] Evaluar inscribir el guion en el Departamento de Derechos Intelectuales de Chile.

Esto es información general, no asesoría legal.
