# Capítulo 2. El Yermo de Vidrio — Plan para validar

> **Estado: propuesta.** Nada de esto está en el juego. Cuando el autor lo apruebe, pasa a [GUION.md](GUION.md), [MISIONES.md](MISIONES.md) y [BIOMAS.md](BIOMAS.md), y empieza la construcción.

**Revela la trama del capítulo.**

## 1. En una frase

Rook cruza un desierto de vidrio para llegar a la Fundición Crisol, y descubre que allí nunca faltó agua: alguien puso máquinas para que nadie llegara a ella.

## 2. Tamaño frente al capítulo 1

| | Capítulo 1 | Capítulo 2 |
| --- | --- | --- |
| Salas | 17 | 28 |
| Áreas | 1 | 3, más el Parador y el tramo final |
| Subjefes | 2 | 3 |
| Jefe final | 3 fases | 3 fases, una por cada habilidad nueva |
| Habilidades | 2 | 3 y una mejora |
| Enemigos nuevos | 4 | 9 |
| Engranajes Corazón | 7 | 8 (dos puntos de vida) |
| Misiones secundarias | 6 | 7 |

## 3. Resumen de la trama

**Inicio.** Miri termina la radio y se queda en la Linterna. Rook sale por la puerta oeste. El suelo es de vidrio hasta el horizonte y al fondo humea Crisol. El camino está cortado: el **Rompecaravanas**, una máquina enterrada, destruye todo lo que se acerca.

**El Parador.** Peregrinos, comerciantes varados y obreros que van a Crisol comparten un refugio. **Sera**, guía de los peregrinos, enseña que en el Yermo ascendieron los Hacedores: la luz fue tan fuerte que fundió la arena. **Dunia**, caravanera, solo quiere saber qué le pasó a su gente. Los obreros van a la fábrica igual, porque allá pagan.

**Área 1, Mar de Vidrio.** Rook sigue la ruta de las caravanas perdidas. En los muros hay siluetas impresas: los peregrinos las llaman *huellas del ascenso*. Una de ellas se cubre la cara con los brazos. Rook lo nota. Sera pide que no lo diga en voz alta.

**Área 2, Campo de Espejos.** Miri viene en persona, porque los espejos se mueven de a dos. Es una central solar de los Hacedores: tenían energía de sobra. Entonces, ¿qué les faltaba? Miri compara fechas y encuentra algo peor: su familia compró este lugar hace años y lo borró de los mapas.

**Área 3, la Zanja.** Bajo el vidrio hay túneles con literas, sacos de arena y puertas que solo abren desde adentro. Eco recupera el **Recuerdo**: muestra por unos segundos cómo era un lugar. Aparece gente corriendo hacia los túneles. No se oye nada. Eco no sabe de qué huían. Rook tampoco lo quiere adivinar.

**Final, el Pozo Guardado.** El Rompecaravanas no caza caravanas: vigila un pozo. Tras vencerlo, sale agua limpia y el Parador celebra. Dura poco. Detrás del pozo hay una tubería nueva de Vantorre que va directo a Crisol, y la máquina nunca la atacó. Lleva un sello de los Hacedores. **Alguien de hoy sabe usar las llaves de ellos.**

**Cierre.** En la Linterna, Miri lee la orden grabada en la máquina: *«Que nadie llegue al agua»*. Barnaby repite que los Hacedores lo resolvieron. Miri pregunta: «¿Cómo?». No responde nadie. En paralelo, Varro se entera de que cayó la máquina y manda contar el Parador. La última imagen: Rook frente a la puerta de Crisol, y un jabalí que mira desde arriba.

### Qué avanza en cada hilo

| Hilo | Empieza | Termina |
| --- | --- | --- |
| **El agua** | Va a los complejos | Hay un pozo vivo, oculto y conectado a Crisol |
| **Los Hacedores** | Teoría A y B de Miri | Tenían energía, túneles y máquinas que guardaban el agua. Todavía creen que era contra ladrones |
| **Rook y Miri** | Se separan por primera vez | Miri descubre que extraña el ruido de la chatarra. Rook se lleva la radio aunque no la necesite |
| **Barnaby** | Evita una pregunta | Se le escapa que ya conocía el Yermo |
| **Los Tasadores** | Mandan de lejos | Marcan con tiza la puerta del Parador |
| **Los obreros** | Van a Crisol por hambre | Dejan planteada la pregunta que hará Brakk: «¿Y mañana qué comen?» |

**Lo que nadie concluye todavía:** que hubo una guerra. Cada pista tiene una explicación más cómoda, y los personajes la eligen. Eso se reserva para el capítulo 5.

## 4. Mapa

```mermaid
graph LR
  L[La Linterna] --> E[Puerta oeste] --> P((Parador))
  P --> A[Área 1<br/>Mar de Vidrio]
  A -- Manto --> P
  P -- Manto --> B[Área 2<br/>Campo de Espejos]
  P -- Manto --> C[Área 3<br/>La Zanja]
  B -- Disparo cargado --> C
  C -- Recuerdo --> B
  B --> F[Pozo Guardado]
  C --> F
  F --> J{{Rompecaravanas}} --> K[Puerta de Crisol]
  K -. atajo .-> P
```

- El área 1 va primero. **Las áreas 2 y 3 se hacen en el orden que se quiera.**
- El Pozo Guardado pide las tres habilidades.
- El Parador es el centro: Faro, vecinos, misiones y atajos que se abren desde cada área.

## 5. Las tres áreas

### Área 1. Mar de Vidrio *(7 salas)*

**Se ve:** dunas fundidas, sol blanco, reflejos que se mueven un poco tarde.

| | |
| --- | --- |
| **Peligro propio** | Calor: al sol sube, a la sombra baja. Si se llena, quita vida |
| **Acertijo** | Avanzar de sombra en sombra, algunas en movimiento |
| **Escorpión de vidrio** | Invisible hasta que se mueve. Lo delata su reflejo |
| **Rodador** | Bola de púas que rebota. Se detiene con el Remate |
| **Buitre recolector** | Roba experiencia y huye. Se recupera al derribarlo |
| **Subjefe: la Caravana sin Conductor** | Carros encadenados que cruzan la pantalla a toda marcha. Se salta de techo en techo y se rompe cada enganche |
| **Habilidad: Manto de peregrino** | Mantener saltar en el aire para planear. Sobre aire caliente, eleva |

### Área 2. Campo de Espejos *(7 salas, con Miri)*

**Se ve:** cientos de paneles, una torre al centro y rayos que cortan el paso.

| | |
| --- | --- |
| **Peligro propio** | Rayos de luz concentrada |
| **Acertijo** | Girar espejos para llevar el rayo hasta una celda. Miri gira uno mientras Rook corre |
| **Espejista** | Devuelve los disparos. Se le golpea por el lado opaco |
| **Polilla solar** | Vuela hacia la luz: se la guía hasta un rayo |
| **Heliógrafo** | Torre que apunta una línea fina antes de disparar. El Impulso la atraviesa |
| **Subjefe: el Espejista Mayor** | Se multiplica en reflejos. Solo el verdadero proyecta sombra |
| **Habilidad: Disparo cargado** | Mantener C. Rompe vidrio grueso y enciende celdas a distancia |

### Área 3. La Zanja *(7 salas)*

**Se ve:** túneles bajo el vidrio, luz verde que se filtra, literas, casi silencio.

| | |
| --- | --- |
| **Peligro propio** | Oscuridad y suelos que se quiebran al segundo paso |
| **Acertijo** | Usar el Recuerdo: puentes y escaleras que existieron vuelven por unos segundos |
| **Zapador** | Sale del suelo donde Rook estuvo hace un momento |
| **Centinela de saco** | Dispara desde cobertura. Se flanquea o se quiebra con la picada |
| **Eco Roto** | Dron como Eco, dañado: repite el último ataque que recibió |
| **Subjefe: la Última Orden** | Puesto de mando que protege una puerta vacía. Cambia de patrón cuando repite «mantener posición» |
| **Poder de Eco: Recuerdo** | Mantener V. Muestra lo que hubo, y permite pisarlo |

## 6. Jefe final: el Rompecaravanas

Máquina excavadora con cuerpo de gusano, que Rook oye pasar bajo el suelo desde la primera sala. Se le ve de lejos dos veces antes de pelear.

| Fase | Qué hace | Qué exige |
| --- | --- | --- |
| 1. El Yermo | Emerge, rompe el suelo y lanza olas de vidrio | Planear con el **Manto** entre islas |
| 2. El cañón | Abre la boca y apunta. Su blindaje no cede | **Disparo cargado** al núcleo justo antes de que dispare |
| 3. La orden | Destruye la arena y sigue peleando sobre nada | **Recuerdo**, para volver a pisar el suelo que hubo |

**Premio:** su núcleo mejora el Disparo cargado a nivel 2, que abre la puerta de Crisol.

## 7. Qué se encuentra

| Coleccionable | Cantidad | Reparto |
| --- | --- | --- |
| Engranajes Corazón | 8 | Dos por área, uno en el Parador, uno en el Pozo |
| Reliquias | 4 | Una por área y la orden del Rompecaravanas |
| Grabaciones | 3 | Una por área |
| Técnicas de la llave | 1 | **Contragolpe:** golpear justo cuando atacan |
| Técnicas del guantelete | 1 | **Rebote:** el disparo rebota en vidrio |

### Lo que se abre al volver

| Habilidad | Lugares antiguos |
| --- | --- |
| Manto | Repisas del Abismo, tejados lejanos, corriente de aire de las Esclusas |
| Disparo cargado | Muros agrietados del Andén, del Canal negro y de la Bodega |
| Recuerdo | La **Estación de reparto** con la fila entera. La **Capilla**, con la puerta abierta. Los dos agregan escenas |

## 8. Misiones

### Principales

| Misión | Empieza | Objetivos intermedios | Termina |
| --- | --- | --- | --- |
| **El camino a Crisol** | La Linterna | Parador, las tres áreas | Puerta de Crisol |
| **Huellas en el muro** | Mar de Vidrio | Siluetas, central solar, túneles | La Linterna |

### Secundarias

| Misión | La da | Empieza | Objetivos | Termina |
| --- | --- | --- | --- | --- |
| **Los de Dunia** | Dunia | Parador | Tres insignias de su caravana, una por área | Parador |
| **La que se cubre** | Sera | Mar de Vidrio | Mirar la silueta con el Recuerdo | Parador |
| **Sombra para diez** | Obreros | Parador | Reunir lonas en el Mar de Vidrio | Parador |
| **Un espejo para Tula** | Tula | Campamento de la fila | Un espejo intacto del Campo de Espejos | Campamento de la fila |
| **Lo que dijo el otro** | Eco | La Zanja | Reparar al Eco Roto en lugar de vencerlo | La Zanja |
| **Pan para la casa 40** | Pip | La Linterna | Entregas entre el Parador y Cogsend | La Linterna |
| **Cacería: colas de vidrio** | Dunia | Parador | Diez escorpiones | Parador |

## 9. Plan de desarrollo

Cada etapa termina en algo que se puede jugar y probar.

| Etapa | Qué incluye | Lista cuando |
| --- | --- | --- |
| **1. Llegada y Parador** | Bioma, arte, calor, vecinos, radio de Miri, 4 salas | Se llega desde la Linterna y se puede volver |
| **2. Mar de Vidrio** | 7 salas, 3 enemigos, Caravana, Manto | El Manto abre el paso a las otras dos áreas |
| **3. Campo de Espejos** | 7 salas, espejos, 3 enemigos, Espejista Mayor, Disparo cargado, Miri | Los acertijos se resuelven con y sin fallar |
| **4. La Zanja** | 7 salas, Recuerdo, 3 enemigos, la Última Orden | Las áreas 2 y 3 se completan en cualquier orden |
| **5. Pozo y Rompecaravanas** | 3 salas, tres fases, escenas de cierre | Cada fase se puede ganar sin recibir daño |
| **6. Secundarias y regreso** | 7 misiones, secretos, escenas en salas antiguas | Cada secreto se alcanza con su habilidad y no antes |
| **7. Revisión** | Ritmo, dificultad, inglés, documentos y pruebas | Prólogo a capítulo 2 completo, sin errores |

Se entrega una versión jugable al cerrar las etapas 2, 4 y 7.

## 10. Qué cambia respecto de lo ya escrito

- El **Disparo cargado** ya no es premio del jefe: llega antes, para usarlo en el capítulo. El jefe lo mejora.
- La **Caravana** y el **Espejista Mayor** se mantienen. Se suma **la Última Orden** como tercer subjefe.
- **Manto** y **Recuerdo** son nuevos. Ninguno repite lo que dan los complejos: el Manto planea; las Botas de Crisol dan un segundo salto.
- La escena de la peregrina, la del Rompecaravanas y la pregunta de Miri a Barnaby siguen como estaban, con más espacio alrededor.

## 11. Para validar

1. **¿Dónde termina el capítulo?** La propuesta lo cierra en la puerta de Crisol, y la fábrica es el capítulo 3 con su supervisor y su gerente.
2. **¿Te convence el Recuerdo** como segundo poder de Eco, aunque no sea elemental?
3. **¿Miri acompaña solo en el área 2,** o la quieres en más tramos?
4. **¿El calor quita vida,** o prefieres que solo vuelva más lento a Rook?
