# Ferralia — Percepción, transiciones y arte del espacio

Por qué un cambio brusco molesta, por qué un cofre en el aire distrae y cómo se separa un fondo de lo que se juega. La primera parte resume lo que se estudió; la segunda, las reglas que salen de ahí y dónde están en el código.

Documento abierto el 2026-12-26, a partir de una nota del autor: *«pasar de día a noche instantáneamente… se hace transparente hacia abajo y desaparece… mucho elemento flotante… los fondos, menos Atari»*.

## 1. Lo que dice la teoría

### Un corte no molesta: molesta un corte sin motivo

- **La cabeza arma continuidad sola.** En el cine, buena parte de los cortes pasan sin que nadie los note si respetan hacia dónde miraba y qué esperaba quien mira (*edit blindness*, Smith y Henderson, 2008 [1]). Cuando se cambia algo sin acción que lo explique, el corte se ve.
- **Vivimos en escenas.** La memoria parte lo que pasa en sucesos, y los límites caen donde algo importante cambia: el lugar, la meta, quién está (segmentación de eventos, Zacks y otros [2][3]). Cruzar una puerta es un límite natural [4]. Conviene cambiar el mundo **en** ese límite, y no un segundo después.
- **De ahí:** lo que cambia de lugar, cambia detrás de un telón. Lo que cambia a la vista, cambia de a poco y con una causa.

### Nada sale de la nada

- **Lo que aparece de golpe se lleva la mirada**, aunque no importe. Por eso un aviso sirve y un vecino que se materializa distrae.
- **Anticipar, actuar, rematar.** Es la regla de la animación tradicional y también la de la sensación de juego [5]: cada cosa importante necesita un antes que avise y un después que pese.
- **Cuánto dura.** Para la interfaz se recomienda entre 100 y 500 milisegundos; más corto parece un error y más largo, una espera [6]. Lo que entra frena al llegar; lo que se va acelera. Una escena puede tomarse más, porque ahí nadie está esperando el control.
- **Volverse transparente no es irse.** Un cuerpo no se borra. Sale caminando, cruza una puerta, baja una escotilla, se hunde o se rompe.

### La gravedad también se mira

- **Una escena tiene gramática.** Reconocemos un lugar de un vistazo porque esperamos ciertas cosas en ciertos sitios. Un objeto que flota rompe una regla física, y los ojos tardan más en soltarlo [7][8].
- **Es atención robada.** Quien mira un cofre en el aire no mira al enemigo.
- **Se arregla mostrando el apoyo**, no moviendo el cofre: un poste, una cadena, una escuadra en la pared, una rama. El apoyo además cuenta quién construyó eso.

### Que se entienda qué hay atrás

- **Aire entre planos.** Cuanto más lejos, menos contraste, menos saturación y más parecido al cielo [9]. Es lo que separa un fondo de una plataforma sin tener que leer nada.
- **Formas grandes primero.** Una silueta reconocible (una torre, un casco, un bosque) ubica más que mil detalles iguales.
- **Lo que se pisa manda.** El contraste más alto y los bordes más duros se guardan para Rook, los enemigos y el suelo. *Hollow Knight* trabaja así: capas oscuras adelante, luz atrás, y lo jugable en medio [10].

## 2. Las reglas en Ferralia

### Cambiar de sala

| Paso | Telón | Tiempo |
| --- | --- | --- |
| Caminar a la sala de al lado | Se corre hacia ese lado, con el borde difuminado | 0,3 s + 0,4 s. Pasa cientos de veces |
| Puerta o escalera | Se cierra en su lugar | 0,3 s + 0,4 s |
| Corte de escena | Se cierra y espera un momento en negro | 0,6 s + 0,9 s |
| Una ola | Agua que tapa la pantalla y escurre | Solo en la botadura de *La Capitana* |

- Está en `src/ui/curtain.ts`. **Mientras el telón está cerrado se puede mover cualquier cosa; con el telón abierto, nada cambia de lugar solo.**
- **El ojo se adapta** (`src/systems/gaze.ts`). Al pasar de un lugar claro a uno oscuro, la sala empieza en penumbra y se va viendo; al revés, encandila un instante.

### Cambiar de hora o de clima

- **Un lugar recuerda cómo lo dejaste** (`sights`, en el guardado). Si la historia lo cambió desde entonces, Rook entra y lo ve como era; un segundo después, el cielo gira hacia como es. Así anochece en la Grada mientras Inés cruza la plaza.
- `room.backdrop.turn(lugar, ms)` cambia el fondo capa por capa. **Solo se funden las capas distintas:** si la torre es la misma, la torre no parpadea.
- `room.dye(color, ms)` tiñe la sala con el mismo ritmo.

### Entrar y salir de una escena

Todo está en `src/story/passing.ts`. **Ninguna persona se vuelve transparente.**

| Función | Qué se ve |
| --- | --- |
| `goIn`, `comeOut` | Una puerta que se abre a un interior oscuro. Primero la sombra, después alguien |
| `goDown` | Una escotilla. Baja escalón por escalón y el suelo lo tapa |
| `fromShadow`, `intoShadow` | Alguien que ya estaba donde no llega la luz |
| `climbAboard` | Un salto a un bote; el casco le tapa las piernas |
| `dropIn` | Cae de arriba y levanta polvo |
| `walk` | Lo de siempre: caminar desde afuera de la pantalla |

Las sombras de la Refinería y los espejismos de Nueve sí se deshacen: están hechos de eso.

### Terminar una pelea

Está en `src/story/endings.ts`.

- **Quien explota se rompe en pedazos de su propio dibujo**, que caen, rebotan una vez y quedan un momento en el suelo.
- **Quien se rinde se queda quieto medio segundo** y la pantalla corta a negro. La escena siguiente ya puede tener a los dos en otro lado.
- **Si todo sigue en el mismo lugar no hay corte** (`stays`): la Gotera se escurre hasta ser un charco, el Cultivo se achica hasta su tamaño y Harrow se levanta y sube a la parte alta del barco.
- **Entre dos fases el lugar tiene que llevar a la siguiente.** En *La Capitana*: crujen los puntales, el astillero empieza a correrse por atrás (es el barco el que se mueve), la costa pasa cada vez más rápido y una ola barre la cubierta. Detrás de la ola están la misma torre y el mismo cielo; lo que se fue es la tierra.
- **Las compuertas** caen desde afuera de la pantalla y se guardan en el techo o fuera de la vista.

### Nada flota

- **Las plataformas y los bloques sueltos eligen solos su apoyo** (`src/systems/supports.ts`): escuadra si tocan una pared, cadena si el techo está más cerca, postes si está más cerca el suelo, y un pilar ancho si es muy alto. En el bosque son ramas que salen de un tronco.
- **Cinco materiales** según el lugar: madera, hierro, piedra, piezas de los Hacedores y raíz (`tools/art/supports.py`).
- **Lo que cuelga tiene de dónde colgar** (`src/systems/rigging.ts`): hamacas, lámparas y tendederos llevan su cuerda o su poste, y los caños siguen hasta una pared.
- **Una marca de tiza se escribe sobre algo:** una casa, un muro o una chimenea.
- Lo lejano se apaga con color (`distant`), no con transparencia: a través de una casa no se ve nada.

- **La sombra del Yermo** tiene el borde blando y una mancha en el suelo. Antes parecía un vidrio.

### Los fondos

![Nueve lugares con sus fondos y sus apoyos](img/fondos.png)

- **Ochenta y tres lugares, cuatro planos cada uno:** cielo, lejos, medio y cerca. Se generan con `tools/art/scenery/` (`npm run art -- fondos`).
- **Cada plano tiene un trabajo.** El cielo da la hora. Lo lejano dice en qué parte del mundo se está. El medio muestra qué se hacía ahí. Lo cercano es una silueta y nunca compite con el suelo.
- **Con el aire del lugar:** cada plano se mezcla con el color del cielo según su distancia.
- **Sin patrones a la vista:** nubes, piedras y árboles se deforman con ruido para que el ojo no encuentre la repetición.
- Solo se leen los fondos que hacen falta, durante el telón (`src/core/scenery.ts`).

## 3. Cómo se comprueba

- **`node tests/afloat.mjs`** falla si queda una plataforma, un bloque o un objeto sin apoyo.
- **`node tests/run.mjs --desde=sala --hasta=sala --saltos=archivo.json`** anota cuadro por cuadro lo que aparece, desaparece, se derrite o cambia de lugar a la vista. Lo que tapa el telón no cuenta.
- **`--pelicula=carpeta`** guarda cuadros de cada escena, para mirarla en una tira.
- **A ojo, y al final:** si algo «se siente raro» y ninguna prueba lo marca, vale la sensación. La regla se escribe después.

## Fuentes

1. Smith, T. J. y Henderson, J. M. (2008). *Edit Blindness: The relationship between attention and global change blindness in dynamic scenes*. [doi:10.16910/jemr.2.2.6](https://doi.org/10.16910/jemr.2.2.6)
2. Segmentación de eventos y memoria. [PMC8710938](https://pmc.ncbi.nlm.nih.gov/articles/PMC8710938/)
3. Zacks y otros: segmentación de eventos en la percepción cotidiana. [PMC2819197](https://pmc.ncbi.nlm.nih.gov/articles/PMC2819197/)
4. Puertas y límites entre sucesos. [PMC4955252](https://pmc.ncbi.nlm.nih.gov/articles/PMC4955252/)
5. Pichlmair, M. y Johansen, M. *Designing Game Feel: A Survey*. [arXiv:2011.09201](https://arxiv.org/abs/2011.09201)
6. Nielsen Norman Group. *Executing UX Animations: Duration and Motion Characteristics*. [nngroup.com](https://www.nngroup.com/articles/animation-duration/)
7. Võ, M. L.-H. y Henderson, J. M. (2009). *Does gravity matter? Effects of semantic and syntactic inconsistencies on the allocation of attention during scene perception*. [core.ac.uk](https://core.ac.uk/reader/28967803)
8. Gramática de escenas: objetos fuera de lugar. [PMC4838599](https://pmc.ncbi.nlm.nih.gov/articles/PMC4838599/)
9. Slynyrd, *Pixelblog* 23 y 62: profundidad y fondos en pixel art. [slynyrd.com](https://www.slynyrd.com/)
10. *The Art of Hollow Knight*, Medium: capas y contraste.
