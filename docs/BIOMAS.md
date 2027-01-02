# Ferralia — Mundo y biomas

Cómo se conecta el mundo, qué hace distinto a cada bioma y qué invita a volver. **Revela parte de la trama.**

Las misiones, con sus lugares, están en [MISIONES.md](MISIONES.md).

El prólogo y los capítulos 1 a 6 ya se pueden jugar. Lo demás es una propuesta y se ajusta al construirlo.

## 1. Reglas del mundo

1. **Un solo mapa.** Todo camino tiene regreso o atajo. Nadie queda encerrado.
2. **Cada habilidad abre algo nuevo y algo viejo.** Al obtenerla debe haber al menos dos lugares ya vistos donde sirva.
3. **Se ve antes de poder.** Los secretos y caminos cerrados se muestran antes de tener la llave.
4. **Cada bioma tiene su peligro, sus enemigos y su acertijo.** Nada se recicla cambiando el color.
5. **Todo capítulo tiene subjefes antes de su jefe final**, con arena, ataques y forma de vencerlos propias. Mínimo dos.
6. **Los jefes respiran.** Entre un jefe y el siguiente hay al menos cuatro salas, con exploración, historia o un refugio.
7. **El jefe final de cada capítulo tiene al menos dos fases** que cambian cómo se pelea.
8. **Cada enemigo pide una respuesta distinta.** Si se vence solo golpeando, sobra.
9. **El mundo reacciona.** Los lugares y vecinos cambian con lo que pasa en la historia.

## 2. Mapa actual

```text
Vertedero ─ Tragadero ─ Plaza ─ Tejados ─ Callejón ─ Mercado ─ Faro ─ Andén ───── Abismo
                          │                                             │ ▲          │
                      Pozo seco                                 Cámara ─ Pozo     Compuerta
                          │                                    Hacedora  evac.       │
 (Yermo) ─ La Linterna ─ Conducto alto                                             Canal
                          │                                                          │
                        Salón ─ Bodega ─ Válvulas ─ Capilla ─ Tuberías ─ Nido     Esclusas
                                                                          │          │
                                                                        Hilos    Campamento
                                                                          │          │
                                                          Archivo ────────┘      Colector
                                                             │                       │
                                                          Estación ─────────── Encrucijada
                                                                                     ┊
                                                                             (túnel inundado)
```

### Secretos

| Secreto | Lugar | Se alcanza con |
| --- | --- | --- |
| Engranaje | Vertedero, bóveda apagada | Chispa |
| Engranaje | Tragadero, repisa del primer diálogo | Agarre de muro |
| Engranaje | Tejados, torre | Agarre de muro |
| Engranaje | Cámara Hacedora, conducto del techo | Agarre de muro |
| Engranaje | Compuerta de servicio, columna | Agarre de muro |
| Engranaje | Canal negro, conducto del techo | Agarre de muro |
| Engranaje | Encrucijada, balcón | Golpe en picada |
| Engranaje | Conducto alto, pilar | Agarre de muro |
| Engranaje | Sala de válvulas, fondo | Vencer a la guardia |
| Engranaje | Esclusas, repisa oeste | Impulso |
| Engranaje | Túnel de hilos, repisa | Agarre de muro |
| Reliquia 3 | Archivo de turnos | Explorar |
| Reliquia 1 | Pozo seco | Saltar |
| Reliquia 2 | Tuberías mayores, boyas altas | Golpe en picada |
| Engranaje | Encrucijada, bajo el agua | Sello ácido *(capítulo 7)* |
| Engranaje | Túnel de hilos, bajo el agua | Sello ácido *(capítulo 7)* |
| Engranaje | Tuberías mayores, bajo el agua | Sello ácido *(capítulo 7)* |
| Engranaje | Mercado en fuga, altillo con reja | Impulso de fase *(capítulo 8)* |
| Tres engranajes | Vertedero, Patio de Crisol, Oído Nueve | Carrera límite *(capítulo 9)* |
| Tres núcleos | La Zanja, muralla de la Represa, Oído Nueve | Riel temblor *(capítulo 9)* |
| Un engranaje y dos núcleos | Estación de reparto, Archivo de cifras, Bomba del gremio | Grillete *(capítulo 10)* |
| Un engranaje y dos núcleos | El registro, Dormitorios de Crisol, depósito de Química Verdín | Canje *(capítulo 10)* |
| Dos engranajes y tres núcleos | Canal negro, Esclusas internas, Galería de vidrio, Canal de troncos, Rampa de pruebas | Traje de buceo *(capítulo 11)* |
| Un engranaje y dos núcleos | Portón del Aserradero, Techo bajo, Puerta de fieltro | Salto espiral *(capítulo 11)* |
| Dos núcleos y una foto | Conducto alto, Fachada de la Torre, Cámara Hacedora | Cañón Hacedor *(capítulo 11)* |
| Dos engranajes y cuatro núcleos | Los lugares donde una luz quedó encendida para nadie | Reparto *(capítulo 12)* |

Cuatro engranajes suman un punto de vida. El mapa cuenta los secretos de cada bioma y marca con una flecha las salidas sin explorar.

### Red de Faros *(desde el capítulo 3)*

Al empezar el capítulo 3, Eco contesta a la señal de los Faros. Desde entonces, en cualquier Faro se puede viajar a otro que Rook ya haya pisado: arriba se elige la región, abajo el Faro. Hay al menos uno por área, también en las antiguas (`src/ui/travel.ts`).

### Caminos que esperan una habilidad futura

| Lugar | Llave | Lleva a |
| --- | --- | --- |
| Encrucijada, túnel inundado | Equipo de buceo | Archivo Hundido, por debajo |

## 3. Subsuelo *(capítulo 1, jugable)*

**Peligro:** agua contaminada. **Acertijo:** compuertas eléctricas, boyas, balsas, vapor y plataformas de luz. **Se aprende:** Golpe en picada y Agarre de muro.

| Enemigo | Qué hace | Cómo se vence |
| --- | --- | --- |
| Lodo | Salta encima. Con la llave se parte en dos | Guantelete, que lo disuelve entero |
| Araña de tubería | Cae del techo al pasar | Provocarla y golpear mientras se recupera |
| Medidor | Blindado; se abre para disparar tres gotas | Esperar que abra, o abrirlo con la Chispa |
| Cobrador | Desvía la llave de frente y da una estocada | Esquivar la estocada y golpear después |

| Jefe | Mecánica |
| --- | --- |
| **La Estancada** *(subjefe)* | Cae y levanta olas. Suelta crías al perder vida. La Chispa la paraliza |
| **La Hilandera** *(subjefe)* | Colgada es intocable: se corta su cable a tiros, o se esquiva la caída |
| **Rattigan** *(jefe, 3 fases)* | **Máquina:** garras y saltos con olas. **Coraza:** solo la abre la Chispa; caen chorros del techo. **Sin máquina:** trepa muros, se lanza en diagonal, embiste y arroja medidores; queda agotado tras cada ataque |

### Ritmo del capítulo

| Tramo | Salas | Qué aporta |
| --- | --- | --- |
| 1 | Compuerta, Canal, Esclusas, **Campamento** | Enemigos nuevos, balsa y vapor; primer refugio y dos misiones |
| — | Colector | La Estancada |
| 2 | Encrucijada, Estación, Archivo, Hilos | La duda sobre los Hacedores; acertijo de luz; se anuncia a la Hilandera |
| — | Nido | La Hilandera |
| 3 | Tuberías, **Capilla**, Válvulas, Bodega | La picada; la escena del ascensor; emboscada por oleadas |
| — | Salón | Rattigan |
| 4 | Conducto, **La Linterna** | El Agarre, el atajo y el regreso |

## 4. Yermo de Vidrio *(capítulo 2, parte 1, jugable)*

```text
 Santuario ┄┄┄┄┄┄┄┄┄┄ (por el aire, con el Manto) ┄┄┄┄┄┄┄┄┄┄┐
     │                                                        │
   Paso ─ Caravana varada ─ Cañón ─ Muro ─ Ruta ─ Dunas ─ PARADOR ─ Llanura ─ Puerta oeste ─ La Linterna
                                                              │
                                                        Cisterna seca
```

**Identidad:** desierto de arena fundida, sol blanco y Crisol en el horizonte. En el mapa tiene su propia hoja.

**El sol.** A la intemperie el calor sube y a la sombra baja. Se llena en 7 s, quita un punto de vida y queda a la mitad. Todo lo que está sobre Rook da sombra: roca, toldos, carros. Lo que se ve oscuro es lo que protege. Los valores están en `SUN`, en `src/config/physics.ts`.

| Enemigo | Ataque | Respuesta |
| --- | --- | --- |
| Escorpión de vidrio | Casi invisible quieto; se acerca y pica | Mirar el suelo; golpear tras el aguijón |
| Rodador | Rueda cubierto de púas | Se abre al chocar, con el Remate o con la Chispa |
| Buitre recolector | No hiere: roba experiencia y huye | Derribarlo la devuelve, y algo más. Nunca quita un nivel |

**Subjefe: la Caravana sin Conductor.** Cruza la arena de lado a lado. Se salta el frente, se viaja en el techo y se rompen dos enganches; cuenta el que brilla. Sin carros, la cabeza lanza ruedas y embiste hasta estrellarse. La Chispa le traba los frenos.

**Manto de peregrino** *(Santuario del viento)*. Mantener saltar al caer planea; el aire caliente eleva.

| Sala | Qué guarda |
| --- | --- |
| Puerta oeste, Llanura de vidrio | Enseñan el sol. El Rompecaravanas pasa bajo el suelo |
| El Parador | Faro, vecinos, dos misiones |
| Cisterna seca | Engranaje, tras una compuerta de Chispa |
| Dunas fundidas | Engranaje alto; pide el Manto |
| Ruta de caravanas | Lona |
| Muro de las huellas | Faro, Placa de advertencia |
| Cañón de los reflejos | Lona; Engranaje alto, pide Agarre |
| Caravana varada | Lona, Insignia de Teo, grabación *Dos amaneceres* |
| Paso sin conductor | La Caravana |
| Santuario del viento | Manto |

### Campo de Espejos *(al norte del Parador, con Miri)*

`Borde ─ Campo ─ Relevo ─ Torre solar ─ Control ─ La lente ─ Condensador` y se cae de vuelta al Parador.

En el **Relevo**, Miri sostiene una palanca para que Rook cruce. Cuando pasa, la palanca se le suelta y la compuerta los separa: Rook tiene que cortar la pesa que tira del espejo para que ella pueda seguir y el camino quede abierto.

**La luz.** Un emisor lanza un rayo, los espejos lo doblan en ángulo recto y una celda iluminada abre su compuerta. Se golpea un espejo para girarlo. El rayo hiere y el Impulso lo atraviesa. Se declara con `light` en la sala; la lógica está en `src/systems/optics.ts`.

| Enemigo | Ataque | Respuesta |
| --- | --- | --- |
| Espejista | Devuelve los disparos; embiste con el escudo | Golpear por la espalda, o con un golpe pesado |
| Polilla solar | Persigue en zigzag | La luz la atrae: cruza un rayo y se quema |
| Heliógrafo | Traza una línea fina, la fija y dispara | Moverse al fijarse, o cruzar con Impulso |

**Subjefe: el Espejista Mayor.** Se reparte en reflejos; solo el verdadero proyecta sombra. Romper uno falso suelta esquirlas. La Chispa los borra a todos. **Da el Disparo cargado.**

### La Zanja *(bajo la cisterna del Parador)*

`Boca ─ Dormitorio ─ Zapadores ─ Señales ─ Galería ─ Puertas ─ Puesto de mando` y se sale al Muro de las huellas.

**Penumbra y suelo quebradizo.** Solo se ve cerca de Rook. Hay tramos que aguantan un paso.

**El Recuerdo.** Mantener V: durante 5 s vuelve lo que hubo. Los tramos se pisan; la gente solo se ve. Se declara con `echoes`, `runners` y `recalls`.

| Enemigo | Ataque | Respuesta |
| --- | --- | --- |
| Zapador | Cava hacia donde Rook estuvo hace un instante | No quedarse quieto; golpear cuando sale. La picada lo saca |
| Centinela de saco | Dispara tres balas desde cobertura | Golpear cuando se asoma, por la espalda o en picada |
| Eco Roto | Repite el último ataque que recibió | Tres Chispas lo calman |

**Subjefe: la Última Orden.** No se mueve. Con cada consigna cambia de ataque: balas altas y bajas, morteros, ondas. Se la hiere cuando abre la rejilla. **Enseña el Contragolpe.**

### El Pozo Guardado

`Cisterna (vidrio grueso) ─ Bajo el pozo ─ Pozo ─ Puerta de Crisol`, con escotilla a la Puerta oeste.

**Rompecaravanas, tres fases.** 1: persigue bajo el suelo y emerge. 2: solo cede ante un Disparo cargado en la boca abierta. 3: destruye el suelo; el Recuerdo lo devuelve y deja a la máquina confundida. **Mejora el Disparo cargado.**

| Secretos | Dónde |
| --- | --- |
| Engranajes | Campo de Espejos y Torre (Manto, Agarre), Dormitorio (Recuerdo), Galería (Disparo cargado), Bajo el pozo (Manto) |
| Reliquias | Sala de control, Puertas de adentro, Puerta de Crisol |
| Insignias | Zapadores (Marisol), Campo de Espejos (Anso) |
| Espejo de Tula | Pie de la Torre solar |

## 5. Los ocho complejos

Cada uno se divide en dos mitades. La primera termina con el **supervisor**, que da una habilidad; la segunda la exige y termina con el **gerente**, que da un arma o mejora y una pista. En medio hay además una **bestia del bioma**. Son entonces dos subjefes y un jefe por complejo.

### 5.1 Fundición Crisol

*Jugable. Capítulo 2, parte 2.* Hoja propia en el mapa, a la que se llega por la Puerta de Crisol.

```text
                     Fachada ─ Archivo ─ Alarmas ─ Antesala ─ Oficina de Ossia ─ (escape) ─ Entrada
                        │ Botas
Entrada ─ Patio ─ Dormitorios ─ Primer horno ─ Válvulas ─ Fuelles ─ Canal ─ Foso ─ Cenicero
                        │ escotilla                                                     │
                     Puente del capataz ─ Montacargas ─ Prensas ─ Cadena doble ─ Ganchos
```

**Hornos. El metal fundido** sube y baja en su foso; burbujea casi un segundo antes de subir. Una válvula azul lo enfría seis segundos **a la altura en que estaba**: conviene elegir el momento. Se declara con `molten`; la lógica está en `src/systems/molten.ts`.

**Las Cadenas.** Bandejas que viajan sobre el vacío. Una palanca invierte el sentido. Las prensas tiemblan antes de caer. Se declaran con `chains`, `levers` y `presses` (`src/story/machinery.ts`).

**Torre de Dirección.** Se sube por fuera, con Botas y Manto. Adentro, las alarmas cierran las puertas hasta que no queda nadie.

| Enemigo | Ataque | Respuesta |
| --- | --- | --- |
| Escoria | Avanza y deja fuego por donde pasa | Atacar de frente, no perseguirla |
| Fuellero | Casi no hiere: empuja hacia los fosos y devuelve los disparos mientras sopla | Esperar a que pare, cruzar con Impulso o usar un Disparo cargado |
| Yunque | Cae sobre quien pasa por debajo | Hacerlo caer y usarlo de escalón |
| Soldador | Cierra la salida y ataca con soplete. La careta aguanta los disparos | Golpear después de la llamarada, o por la espalda |

**Subjefe: la Colada.** Al rojo no hay quien la hiera. Sale debajo de Rook: hay que esperarla bajo un enfriador y dispararle al enfriador. Fría, se golpea.

**Subjefe: Brakk.** Martillo, embestida y salto. Contra el muro queda aturdido. No ataca a quien le da la espalda. A media vida pide que suelten la carga. **Da las Botas propulsoras:** otro salto en el aire.

**Jefa: Ossia Flint, tres fases.** 1: esquiva el primer golpe, aparece a la espalda y manda cerrar compuertas. 2: cae el piso y se pelea sobre el horno; las válvulas de las paredes lo enfrían. 3: sin agua, el fuego cierra los lados. **Da la Lanza de fuego:** atraviesa todo en línea.

**El derrumbe.** El fuego avanza detrás de Rook y hay tres jaulas en el camino.

**Después.** Se puede volver. El metal queda frío y las cadenas siguen andando. Los obreros están en el Parador.

| Secretos | Dónde |
| --- | --- |
| Engranajes | Patio de carga (Botas), Sala de válvulas (enfriar el último foso cuando está abajo), Canal de colada (Brasa), Montacargas, Fachada (Disparo cargado) |
| Reliquia | Archivo de cifras |
| Placas | Los Fuelles, Las Prensas, Fachada |
| Informes | Archivo de cifras, Pasillo de alarmas, Antesala |

**Abre atrás.** Cuatro **Núcleos Hacedores**, que dan experiencia a las dos armas: cumbre del Vertedero y tejado del Mercado (Botas), Encrucijada y Zapadores (Brasa).

### 5.2 Bombas Anegadas

*Jugable. Capítulo 3.* Dos hojas en el mapa: **El río** y **La represa**. La historia de cada jefe y las decisiones están en [CAPITULO_3.md](CAPITULO_3.md).

```text
El Cauce       Esclusas ─ Esclusa mayor ─ El bajo ─ Barcos (└ Remolcador) ─ Redes ─ Cruces ─ Fangal ─ La Draga ─ Muelle
Puerto Salvia  Muelle ─ Plaza (└ Bomba del gremio) ─ Escaleras ─ Tejados ─ Azotea
Galerías       Plaza ─ La toma ─ Galería ─ Niveles ─ Guardia ─ Conductos ─ Decantadores ─ Desagüe ─ Cámara fría
Pueblo         Cámara fría, abajo ─ Campana ─ Calle (└ Escuela) ─ Plaza hundida ─ Mesas puestas ─ Casa de la rueda ─ Marcas
Compuertas     Cámara fría, arriba ─ Cascadas ─ Marcas ─ Ruedas ─ Esclusas internas ─ Hielo y brasa ─ Cuenca ─ Conductos de Gully
Represa alta   Conductos de Gully ─ Escalera ─ Paseo ─ Registro ─ Salón del lago ─ El muro
```

**El Cauce. El barro y la crecida.** El barro frena y hunde a quien se queda quieto. Suena una sirena, pasan más de tres segundos y baja el agua: hay que estar en alto. Siempre hay un refugio a la vista. Se declara con `mud` y `flood` (`src/systems/river.ts`).

**Puerto Salvia** *(refugio).* Ciudad en terrazas, a oscuras. Los baldes de Celia se suben caminando. Si se arregla la bomba del gremio, se encienden los faroles de todas sus salas.

**Galerías. Cambiar el nivel.** Rook flota en el agua limpia y no se sumerge. Las ruedas suben o bajan el agua de una sala, y las compuertas la aguantan: están cerradas mientras hay agua y se abren cuando baja. Se declara con `water` (`src/systems/basin.ts`).

**Pueblo hundido. Recordar y oír.** Penumbra, vidrio que cede y puertas que solo existen en el Recuerdo. Aquí el Recuerdo gana sonido.

**Compuertas. Hielo.** Las cascadas empujan hacia abajo; congeladas, se trepan. Cangilones que viajan sobre el vacío.

**Represa alta. Viento.** Las ráfagas frenan los saltos. Al final, una subida con el agua pisando los talones.

| Enemigo | Ataque | Respuesta |
| --- | --- | --- |
| Lamprea de barro | Asoma bajo quien se queda quieto en el barro | Moverse; se la golpea cuando descansa afuera |
| Red errante | Dron que lanza una red. Atrapa | Impulso, sacudirse golpeando, o quemarla con Brasa |
| Soldado de la llave | Linterna y vara. Si ve a Rook, avanza cubierto | Entrar por la espalda o fuera de la luz |
| Anguila de cobre | Electrifica el agua que la rodea | Salir del agua, o congelarla |
| Medusa de presión | Al caer deja una burbuja | La burbuja sube a Rook |
| Tortuga válvula | Gira dentro del caparazón | Darla vuelta con la Alzada |
| Buzo sin aire | Abraza y no suelta | Sacudirse; con el Recuerdo activo se detiene |

**Subjefe: la Draga.** Embiste con la rueda de palas. Contra el muro se le traban y se la puede herir. Cuando suena la sirena, el único refugio es su cubierta. **Da la Alzada:** arriba + X sostenido, rompe techos agrietados.

**Subjefa: Inés, la Tasadora.** Escribe cinco marcas de tiza y estallan en el orden de la cuenta. A media vida, las marcas se borran y hay que acordarse. Escapa.

**Subjefe: el Desagüe.** Un remolino tira hacia el centro. Los barriles que caen se empujan hasta atascarlo. **Da el Chip de Escarcha.**

**Subjefa: Gully.** Nada bajo la superficie y salta donde no se la espera. Congelar el agua por donde va a salir la deja aturdida. Con sus cuatro fugas abiertas, se rinde a media vida. **Da la Rodada:** abajo + Impulso, pasa por huecos de una baldosa.

**Jefa: Dama Corwen Marea, tres fases.** 1: avisa cada estocada y castiga a quien ataca mientras está en guardia. 2: el lago entra al salón; ella camina sobre el agua y Rook necesita hielo para tener piso. 3: ya no ataca a Rook, corre a cerrar las tres ruedas. **Da las Minas de marea:** abajo + C, abren muros agrietados.

| Secretos | Dónde |
| --- | --- |
| Engranajes *(13)* | Esclusa mayor, Barcos, Fangal, Muelle, Bomba del gremio (Alzada), Tejados, Galería, Conductos, Decantadores, Mesas puestas, Ruedas, Hielo y brasa, Paseo |
| Núcleos | Remolcador y Tejados (Alzada), Sala de niveles, Escuela (Rodada), Cascadas, Conductos de Gully |
| Reliquias | Escuela, Los conductos, Mesas puestas, Casa de la rueda |
| Mediciones de Elia | Las cruces, Muelle, Galería, Cascadas, Esclusas internas, Registro |

**Abre atrás.** Llanura de vidrio (Rodada), Capilla del Ascensor y Ganchos de Crisol (Alzada), Puesto de señales (minas). El Recuerdo con sonido agrega escenas en la Estación, el Muro de las huellas y la Zanja.

**Después.** El río corre por todo el Cauce y las crecidas terminan. La Draga flota. El Canal negro se aclara y deja de hacer daño, la fuente de Cogsend tiene agua y el Muelle se llena. En el horizonte, la represa queda partida; las galerías se pueden seguir recorriendo. Estos cambios se declaran en `src/core/world.ts`.

### 5.3 Aserradero Caída Verde

*Jugable. Capítulo 4.* Dos hojas en el mapa: **Los Tocones** y **El bosque**. La historia de cada jefe y las decisiones están en [CAPITULO_4.md](CAPITULO_4.md).

```text
Los Tocones   Muelle de Salvia ─ (la Draga) ─ Embarcadero ─ Campo de tocones ─ La ladera ─ Los anillos ─ Canal ─ Campamento ─ Tronco hueco
Nudo          Tronco hueco ─ Plaza (└ Casas altas ─ Garfio ─ La orilla verde) ─ Portón
Aserradero    Portón ─ Las cintas ─ Los contrapesos ─ Sala de sierras ─ Libro de entregas ─ Caída de troncos ─ Plataforma de corte
Bosque        Plataforma ─ La orilla verde ─ Entre las copas ─ Tronco viejo ─ Las chapas ─ Claro de esporas ─ La cabaña ─ Donde terminan las cintas
Bajo tierra   La cabaña, abajo ─ Bajo las raíces ─ La sembradora
Secaderos     La sembradora ─ Boca ─ Los hornos ─ Las bandejas ─ Las aspas ─ Cenicero ─ Azotea
Casa Cardo    Azotea ─ Vestíbulo ─ Sala de maderas ─ Escalera de caoba ─ El invernadero ─ La cúpula ─ (la última corta) ─ Nudo
```

**Los Tocones. Troncos que ruedan.** Tiemblan casi un segundo antes de caer y se astillan contra los tocones grandes: detrás de uno se está a salvo. Un tronco que cae en un hueco de su medida hace de puente, y otro rompe la empalizada. Se declaran con `logs`, `slots` y `barricades` (`src/story/timber.ts`).

**Nudo** *(refugio).* Un pueblo de taladores con un tablero que cuenta los días que quedan.

**Aserradero. Cintas, sierras y contrapesos.** Las cintas arrastran, las sierras recorren su riel sin mirar y la Chispa las frena un momento. En los contrapesos, la plataforma que carga a Rook baja y la otra sube. Se declaran con `belts`, `blades` y `weights`.

**Bosque con Nombres. De rama en rama.** Argollas para el Garfio, hongos que lanzan hacia arriba y esporas que cambian izquierda por derecha. Se declaran con `rings` y `caps`.

**Secaderos. Humo.** Tapa la vista y ahoga de a poco; el Viento lo abre unos segundos. El soplido también lleva las bandejas colgadas a la otra orilla y hace girar las aspas, que abren compuertas. Se declaran con `smoke`, `hangers` y `turbines` (`src/systems/air.ts` y `src/story/airworks.ts`).

**Casa Cardo. Lámparas.** Se sube colgándose de ellas, y las Podadoras cortan la soga.

| Enemigo | Ataque | Respuesta |
| --- | --- | --- |
| Sierra errante | Recorre suelo, muro y techo sin parar | La Chispa la detiene; quieta, se golpea |
| Talador | Lanza el hacha, que vuelve. De cerca, un hachazo que se clava | Golpear mientras el hacha está clavada |
| Ciempiés tronco | Avanza en fila | Cada golpe le quita un segmento; la cabeza sola huye |
| Espora | Flota. Al romperse deja una nube que invierte los controles | Dispararle de lejos, o soplarla |
| Zarza | Escondida en el follaje, lanza espinas en arco | La Brasa la quema; de cerca se cierra |
| Hollín | Se deshace en humo cuando la golpean | El Viento o el Impulso dejan el núcleo a la vista |
| Podadora | Baja del techo cuando Rook se columpia y corta la soga | Dispararle antes de engancharse |

**Subjefa: la Carcoma.** Recorre suelo, paredes y techo, y salta por el piso. Se rompe por eslabones: cada uno cae rodando, y mientras más corta queda, más rápida. La cabeza solo se puede herir al final.

**Subjefe: Hackett.** Pelea sobre tres plataformas colgadas y corta la que pisa Rook. De frente se cubre; cuando el hacha se le clava, queda indefenso. **Da el Garfio:** arriba + Impulso, sostener.

**Subjefa: la Raíz Madre.** No se mueve. Dos capullos que cuelgan arriba la mantienen cerrada: se llega con el Garfio, y rotos los dos queda abierta unos segundos. **Da el Chip de Viento.**

**Subjefa: Inés, otra vez.** Cuenta hacia atrás y las marcas estallan al revés. El Viento borra la tiza.

**Jefe: Barón Cardo, tres fases.** 1: embiste, pero frena en seco antes de tocar el vidrio. 2: lanza discos que rebotan; un golpe a tiempo se los devuelve. En Difícil salen de a tres: unos ruedan por el suelo y otros se clavan en la pared y vuelven a apuntar. 3: con la cúpula rota ya no se lo vence a golpes: hay que hacer soplar a Eco junto al árbol tres veces. **Da el Disco sierra:** C durante el Impulso.

**La última corta.** Río abajo sobre un tronco, con una avalancha detrás. Se saltan las sierras, se pasa sobre los muros con el Garfio y al final el Disco corta la soga del acopio.

| Secretos | Dónde |
| --- | --- |
| Engranajes *(9)* | Campo de tocones, Casas altas, Entre las copas y Escalera de caoba (Garfio), Los contrapesos, Bajo las raíces, Las bandejas, Las aspas, Sala de maderas (Disco) |
| Reliquias | Entre las copas (Garfio), Bajo las raíces, El invernadero |
| Cartas de Elia | Tronco hueco, Canal de troncos, Claro de esporas, Vestíbulo, Donde terminan las cintas |

**Abre atrás.** Con el Garfio, los Tejados de Cogsend, los de Puerto Salvia y el Paseo de la represa. Con el Viento, la Llanura de vidrio y los Fuelles. Con el Disco, el Mercado y Las redes. Son tres engranajes y cuatro núcleos; `tests/heights.mjs` comprueba que cada uno pida su poder.

**Después.** El Aserradero queda bajo su propia cosecha, el horizonte de los Tocones reverdece y Nudo borra el número del tablero.

### 5.4 Refinería Pozo Negro

*Jugable. Capítulo 5.* La historia de cada jefe y las decisiones están en [CAPITULO_5.md](CAPITULO_5.md).

```text
La Mancha        Andén de Cogsend ─ (el tren del turno) ─ Apeadero ─ La orilla negra ─ Las que cabecean ─ El derrame ─ Aire que arde ─ El octavo vagón ─ Base vacía
Candil           Base vacía ─ Candil (└ Casas sin noche) ─ Entrada del Patio
Patio            Entrada ─ Hileras de tanques ─ Tuberías ─ Válvula nueve ─ Hollín ─ El Faro que no contesta ─ (de vuelta a la Entrada)
Ala Cerrada      Entrada ─ La puerta ─ Casilleros ─ Pasillo de lámparas ─ Duchas ─ Cuarto encendido ─ Comedor ─ Cuarto de máquinas ─ La puerta de atrás ─ El fondo ─ Entrada
Torres de quema  Entrada ─ Pie de las torres ─ Escalera de servicio ─ Pasarelas ─ De torre en torre ─ Aire de quema ─ Oficina de seguridad
El Pozo          Oficina ─ Boca del Pozo ─ Oficinas enterradas ─ Capas ─ La roca ─ Sala de juntas ─ La salida ─ Candil
```

**La Mancha. Alquitrán y bombas que cabecean.** Quedarse quieto en el alquitrán hunde. Las cabezas de las bombas suben y bajan: son plataformas con ritmo. Se declaran con `mud`, `tar` y `pumps`.

**Candil** *(refugio).* Un pueblo sobre pilotes alrededor de una llama que nunca se apaga. Nadie ahí vio una noche.

**Patio de tanques. Gas.** Un disparo, una chispa o una llama encienden la nube. Los tablones de Caída Verde solo ceden con una explosión, y la Bomba andante se puede llevar hasta ellos. Se declaran con `gas` y `boards` (`src/systems/gas.ts`).

**Torres de quema. Llamaradas por turnos.** Avisan tres cuartos de segundo antes. Se declaran con `flares`: columna, suelo, tope, período y desfase.

**El Pozo. Suelos que ceden.** Con el Taladro se elige por dónde bajar. Oficinas nuevas arriba, oficinas viejas abajo, y al final, roca. Se declaran con `floors`, sobre un hueco hecho con `carve`.

| Enemigo | Ataque | Respuesta |
| --- | --- | --- |
| Alquitrán | Un charco que se levanta. Lo que escupe pega los pies | La Escarcha lo endurece y se quiebra de un golpe |
| Mechero | Se infla y explota | Dispararle cuando está cerca de otros |
| Farolero | Le tapa el ojo a Eco y huye con la luz | Perseguirlo: su bolsa brilla |
| Bomba andante | Camina hacia Rook con la mecha prendida | Un golpe la manda a volar |
| Quemador | Cuelga de las torres y sopla fuego en línea | El Viento le devuelve la llama |
| Ausentes | Ver [el Ala Cerrada](#el-ala-cerrada-área-de-terror) | Alumbrar a tiempo |

**Subjefe: el Cabeceador.** Una bomba suelta. Cada picotazo abre un escape de gas: se lo atrae hasta uno abierto y se dispara de lejos. En Difícil ese gas envenena, sigue a Rook y el Cabeceador sabe encenderlo.

**Subjefe: el Goteo.** Con tres lámparas encendidas va por la más lejana a Rook; alumbrado de cerca se encoge y muestra el núcleo. A media vida le tapa el ojo a Eco y se pelea de oído: siempre gotea del lado por el que va a salir.

**Subjefa: Mabel Crudo.** Anuncia una regla (nadie corre, nadie salta, nadie dispara) y multa con vapor a quien la rompe. Solo se abre cuando es ella quien no la cumple. **Da el Taladro:** abajo + X en el aire.

**Jefe: Varga, tres pisos.** 1: lanza latas de gas y después el encendedor; se le gana de mano disparando a la nube cuando él está dentro. De cerca se escurre. 2: suelta los cables, el gas baja y hay que romper el suelo. 3: corta la luz, dispara a lo que oye y las sombras van por los dos. Termina cuando Rook elige alumbrarlo a él. **Da la Celda mayor.**

| Secretos | Dónde |
| --- | --- |
| Engranajes *(10)* | La orilla negra, Las que cabecean, Aire que arde, Casas sin noche, Hileras de tanques, Tuberías, Pasarelas, Aire de quema, Oficinas enterradas, La roca |
| Reliquias | El octavo vagón, Escalera de servicio, Capas |
| Placas *(8)* | Casilleros, Pasillo de lámparas, Duchas, Comedor, Cuarto de máquinas, La puerta de atrás (dos), El fondo |

**Abre atrás.** Con el Taladro, un hueco a la vista en el Tragadero, en la Plaza y en la Caravana varada. Con el Foco, los vidrios Hacedores de la Cámara Hacedora y de la Sala de control, que solo sostienen alumbrados. Con la Celda mayor, la bóveda de la Puerta de Crisol. Son dos engranajes y cuatro núcleos; `tests/heights.mjs` comprueba que cada uno pida su poder.

**Después.** La llama se apaga y Candil tiene noche. El tren del turno deja de pasar, las llamaradas del Patio y las Torres se apagan, vuelve la luz al ala y los Ausentes no vuelven a aparecer.

#### El Ala Cerrada *(área de terror)*

Idea del autor: un área oscura donde Eco alumbra y las sombras que no se iluminan se vuelven enemigos.

**Por qué aquí.** Mabel presume de treinta años sin un accidente. Los hubo, y los escondió: tapió el ala entera y anotó a la gente como «ausente sin aviso». El petróleo que se filtró ahí tomó la forma de quienes tragó.

`Patio de tanques (se ve la puerta) ─ Faro muerto (Foco) ─ Ala Cerrada, 9 salas con el Goteo ─ Torres de quema`

**Antes de poder.** La puerta del ala se ve al llegar. Si Rook entra sin luz, a los pocos pasos no distingue nada, algo respira cerca y Eco pide volver. No hay daño: solo se entiende que falta algo.

**Cómo se consigue el Foco.** Es el único Faro de la red que no contesta. Está roto, pero su lente sirve, y Eco se la pone. Se aprende en esa misma sala, sin enemigos.

| Foco | Cómo funciona |
| --- | --- |
| Encender y apagar | Arriba + V |
| Hacia dónde alumbra | Un cono delante de Rook. Con arriba o abajo se inclina. La espalda queda a oscuras |
| Destello | V con el Foco encendido: aleja a todas las sombras, pero Eco queda sin luz unos 3 s |
| Lo que cuesta | Con el Foco encendido Eco no usa Chispa ni chips: es luz o poder |
| Cómo avisa | Le parpadea el ojo a Eco. No se suma ninguna barra a la pantalla |
| Con el gas | Es luz fría: no lo enciende. Los disparos sí |

| Estado de un Ausente | Qué hace | Qué puede hacer Rook |
| --- | --- | --- |
| **Sombra** *(sin luz)* | Se acerca. No hiere ni se la puede golpear | Alumbrarla: se detiene y se deshace |
| **Se está formando** *(unos 2,5 s cerca y a oscuras)* | Goteo cada vez más rápido, ojos abiertos | Última oportunidad de alumbrarla |
| **Cuerpo** | Persigue y hiere | Pelear. La luz ya no la borra, pero la frena y abre su guardia |

| Ausente | Cómo aparece | Qué obliga a hacer |
| --- | --- | --- |
| De casco | Camina por el suelo | Aprender la regla |
| Del techo | Gatea arriba y cae cuando ya tiene cuerpo | Inclinar el Foco |
| La fila | Varios juntos. Solo avanzan cuando no se los mira | Retroceder alumbrando |
| El que espera | Quieto en un rincón, de espaldas. No ataca | Decidir si acercarse. Tiene una placa |

**Reglas del miedo**

1. Primero se oye, después se ve. El sonido llega del lado en que está la sombra.
2. La música se retira: quedan gotas, metal y respiración. La radio de Miri se corta en la puerta.
3. La primera sombra solo mira y desaparece. La amenaza crece sala por sala.
4. Sin sustos tramposos: nada hiere sin haberse anunciado.
5. Un refugio con luz fija cada dos o tres salas.
6. Eco también tiene miedo. Se le nota en las caritas y en que se pega a Rook.
7. Opción «Terror suave»: penumbra más clara, sombras más lentas y sin sonidos bruscos.

**Las placas.** Leer con el Foco la placa de un Ausente le devuelve el nombre, y ese ya no ataca: se queda junto a la puerta. Los nombres van al tablero que Nadia empezó en Crisol.

**Subjefe: el Goteo.** Una sola masa hecha de todos. Hay tres lámparas y las va apagando. Alumbrado de cerca se encoge y deja ver el núcleo; a oscuras se reparte en Ausentes. En la segunda mitad le tapa el ojo a Eco, y hay que pelear guiándose por el sonido y las chispas de los golpes.

**Después.** El ala queda encendida y vacía. El Foco vuelve combinado con el sonido en la Cantera (5.5) y otra vez en el Archivo Hundido (6).

Los números son valores iniciales y se ajustan jugando. La oscuridad se dibuja en `src/systems/gloom.ts` y el Foco está en `src/systems/lamp.ts`.

### 5.5 Cantera Veta Hueca

*Jugable. Capítulo 6.* La historia de cada jefe y las decisiones están en [CAPITULO_6.md](CAPITULO_6.md).

```text
El Tajo          Campamento de la fila ─ La grieta ─ El borde ─ Vagonetas ─ Escalones ─ Las grúas ─ Puerta de fieltro
Susurro          Puerta de fieltro ─ Susurro (├ Casas calladas └ La campana) ─ Boca de galería
Galerías mudas   Boca de galería ─ Puntales ─ Costillas ─ Losas ─ Techo bajo (└ Pozo Viejo) ─ El nido
La Geoda         El nido ─ La primera nota ─ El coro ─ A oscuras ─ Ecos ─ La puerta que canta ─ Pozo de cristal ─ El puesto de Grit
Oído Nueve       El puesto ─ Oído Nueve ─ Bocinas ─ Literas ─ La pared ─ En paralelo ─ El oído
La Veta          El oído ─ La Veta ─ Cintas ─ Filones ─ Cuatro cables ─ Cabina ─ La viga ─ Cuesta arriba ─ La campana
```

**La regla: el ruido.** Lo que hace Rook suena hasta cierta distancia, y lo que tenga oídos reacciona. Donde importa se dibuja un círculo que llega hasta donde llega el sonido, así que también se juega sin sonido. Caminar, saltar y planear no suenan. Suenan los golpes que aciertan, los disparos, las caídas largas y, sobre todo, las explosiones. Se activa con `quiet` y vive en `src/systems/noise.ts`.

**El Tajo. Techo suelto y vagonetas.** El techo suelto tiembla y suelta polvo antes de caer. También les cae a los enemigos. Las vagonetas arrancan con el peso de Rook y vuelven solas. Se declaran con `loose` y `carts`.

**Susurro** *(refugio).* Un pueblo forrado en fieltro, colgado de la pared. Nadie levanta la voz.

**Galerías mudas. Puntales.** Al romper un puntal, la losa que sostenía baja y queda de suelo. A veces conviene y a veces no. Se declaran con `struts`.

**La Geoda. Luz que suena.** El ruido enciende los cristales y ellos lo repiten. Con Resonancia, el Foco también los hace cantar. Las compuertas se abren cuando cantan los suyos, juntos o en orden. Se declaran con `chimes` y `choirs`. Combina el Foco con el sonido, como pidió el autor.

**Oído Nueve. Quedarse quieto.** Unas puertas se abren solo si nadie hace ruido. Las bocinas llevan un sonido de un lado a otro. Se declaran con `hushes` y `horns`.

**La Veta. Todo junto.** Cintas, prensas, techo suelto y roca marcada.

| Enemigo | Ataque | Respuesta |
| --- | --- | --- |
| Topo ciego | Corre hacia el último ruido y muerde lo que haya ahí | Callar, o hacer ruido en otro lado |
| Gólem de veta | Lanza piedras. Los golpes livianos le rebotan | Golpe pesado, picada, Disparo cargado o Martillo |
| Murciélago eco | Devuelve los disparos | La llave, o aprovechar que después se marea |
| Prospector | Clava sonares que hacen ruido por él | Romperlos de lejos |
| Colgante | Parece una piedra más. Cae si oye algo | Hacer ruido desde lejos |
| Oyente | No se mueve. Si oye algo, dispara una onda | Pasar en silencio |

**Subjefe: el Montón.** Cada golpe le quita una piedra, y el ruido de la pelea le devuelve otras. Hay que llevarlo donde el techo ya cayó.

**Subjefe: Grit.** Va hacia el último ruido y se cubre de frente. Si un cristal canta, se da vuelta. **Da las Cargas sísmicas:** abajo + C sostenido.

**Subjefe: el Metal que Despertó.** Embiste hacia donde suena algo. Un disparo a una columna lo hace chocar. En la segunda mitad sale desde abajo.

**Jefa: Basalto, tres fases.** 1: embiste y martilla; las ondas van por el suelo. 2: siente los pies de Rook y hace estallar la roca donde pisa; en el aire o sobre una plataforma no lo encuentra. 3: todo junto, y el techo también le cae a ella. Termina con el Foco: gritarle no sirve. **Da el Martillo sísmico:** abajo + X en el suelo.

| Secretos | Dónde |
| --- | --- |
| Engranajes *(15)* | El borde, Vagonetas, Escalones, Las grúas, Casas calladas, Puntales, Losas, Pozo Viejo, El coro, A oscuras, Pozo de cristal, Bocinas, En paralelo, Cintas, Filones |
| Reliquias | La campana, Pozo Viejo, La pared |
| Señas *(4)* | Casas calladas, Puntales, Pozo Viejo, La Veta |
| Testigos *(5)* | Puntales, Costillas, Losas, Techo bajo, Pozo Viejo |
| Bisagras *(3)* | Escalones, Costillas, Literas |

**Abre atrás.** Con las Cargas, la roca marcada del Conducto alto, la Boca de la Zanja y el Pozo de evacuación, que se ve ya en el prólogo. Con el Martillo, la roca dura de la Encrucijada. Con la Resonancia, la compuerta de la Capilla del Ascensor. Son un engranaje y cuatro núcleos; `tests/heights.mjs` comprueba que cada uno pida su poder.

**Después.** La Quebrantadora se detiene y la montaña deja de temblar. Susurro queda vacío: su gente vive en Puerto Salvia. Grit se muda al campamento, con Tula y Moss.

### 5.6 Química Verdín

*Jugable. Capítulo 7.* La historia de cada jefe y las decisiones están en [CAPITULO_7.md](CAPITULO_7.md).

```text
La Linde         Muelle de Puerto Salvia (carro) ─ El camino del carro ─ El lago rosado (└ La caseta del fondo) ─ Pasto celeste ─ El alambrado
Promedio         El alambrado ─ Promedio (└ La enfermería) ─ Los tendederos
Invernaderos     Los tendederos ─ Nave uno ─ Nave dos ─ Nave tres ─ La copa ─ Bandejas ─ El Cultivo
Sala de mezclas  El Cultivo ─ Tres tuberías ─ Burbujas ─ Las llaves (└ El depósito) ─ Goteras ─ Laboratorio central
Programa Calma   Laboratorio central ─ Sala de embarque ─ Mostrador ─ La fila ─ Ventanal nueve ─ Quinta fila
La Torre         Quinta fila ─ La base ─ Primer descanso ─ Segundo descanso ─ Tercer descanso ─ Lo alto ─ La palanca
```

**La regla: lo que se acumula.** Nada mata de golpe. Un roce de ácido no hace nada; tres seguidos envenenan. El agua limpia de una ducha lo quita todo.

**Los tres líquidos.** Salen de llaves que se abren a golpes, y también de los Frascos, de las goteras y del Dr. Fango. Se mezclan sin importar quién los haya tirado. Se declaran con `brews`, `spouts` y `puddles`; las reglas viven en `src/systems/spills.ts` y `src/story/brew.ts`.

| Líquido | Solo | Con verde | Con azul |
| --- | --- | --- | --- |
| **Verde** *(burbujas en el dibujo)* | Envenena, y se come el óxido y la espuma vieja | — | — |
| **Azul** *(rayas)* | Suelta burbujas que suben y aguantan a Rook | Nube que avanza y envenena a cualquiera | — |
| **Blanco** *(puntos)* | Se endurece: queda un escalón | Se anulan | Balsa que sube y baja |

**La Linde.** Un prado precioso donde no conviene tocar nada. Las flores siguen a Rook con la mirada. En el lago, las hojas se hunden al segundo paso (`brittle`).

**Promedio** *(refugio).* Casas iguales, batas iguales, respuestas iguales. Tras el cierre del capítulo, cada quien contesta otra cosa.

**Los Invernaderos.** Maleza que se quema, espuma vieja que vuelan las minas (`foams`) y una nave donde se sube en burbuja.

**La Sala de mezclas.** Acertijos de líquidos. La tercera llave vacía la pileta, así que equivocarse no cuesta nada.

**Programa Calma.** La estación Hacedora más amable, y la que peor espina da. El aire rosado (`calms`) frena a Rook y le borra los estados.

**La Torre.** Se sube alrededor de una columna de vidrio. En el Tercer descanso el líquido sube detrás (`src/systems/tide.ts`): a quien alcanza, lo quema y lo empuja hacia arriba.

| Enemigo | Ataque | Respuesta |
| --- | --- | --- |
| Frasco | Al romperse derrama su color | Elegir dónde romperlo |
| Mutante doble | Dos mitades. Si cae una, la otra la levanta | Vencer a las dos casi a la vez |
| Fumigador | Una nube que avanza delante de él | Viento, o pasar por arriba |
| Maleza | Agarra desde el suelo y aprieta | Fuego |
| Aséptico | Rayo limpiador, solo a quien está contaminado | Lavarse, o devolvérselo |
| Reactivo | Se divide si lo golpean con lo que no es | Late entre dos estados: rayado cede a golpes; con círculos, a disparos |

**Subjefe: el Cultivo.** Se acostumbra a lo que se repite: el arma que más lo golpea deja de hacerle daño, y su dibujo flota sobre él. El fuego lo seca por un momento.

**Subjefe: Dr. Fango.** Lo que tira al suelo se queda y se mezcla. En la segunda mitad inunda la sala. Cuando prueba su propia muestra baja la guardia. **Da el Sello ácido.**

**Subjefe: Muestra Nueve.** Pelea con las armas que Rook tenga en la mano. Al cambiarlas se deshace un segundo, y ahí se le pega.

**Jefa: Lucanne, tres fases.** 1: veneno en arco, coletazos y embestidas. 2: se enrosca en la columna y mezcla; la espuma sirve de escalón y los golpes con ácido le abren las escamas. 3: la Torre se llena y la pelea sube con ella. **Da la Guardia reflectora.**

| Secretos | Dónde |
| --- | --- |
| Engranajes *(5)* | El lago rosado, Nave tres, La copa, Burbujas, Goteras |
| Núcleos *(6)* | Fondo del lago, El alambrado, Nave uno, Las llaves, La fila, Segundo descanso |
| Reliquias | La caseta del fondo, Quinta fila, Segundo descanso |
| Batas *(6)* | Pasto celeste, Los tendederos, Nave dos, Bandejas, Goteras, Mostrador |
| Acuses de recibo *(4, después del cierre)* | Sala de embarque, Mostrador, La fila, Quinta fila |

**Abre atrás.** Con el Sello ácido, tres cámaras bajo el agua sucia del capítulo 1, que se ven desde el primer día: Encrucijada, Túnel de hilos y Tuberías. Con la Guardia, dos espejos rotos del Yermo: Sala de relevo y Sala de control. Son tres engranajes y dos núcleos.

**Después.** Es la única fábrica que no cae. Se cierran dos de sus tres tuberías y queda la del remedio, ahora con etiqueta. La llevan Fango y Remedios.

### 5.7 Central Jaula de Tormentas

*Jugable. Capítulo 8.* La historia de cada jefe y las decisiones están en [CAPITULO_8.md](CAPITULO_8.md).

```text
El Tendido       Tejados (cabina) ─ Última parada ─ De torre en torre ─ La nube quieta ─ Torre nueve ─ Loma de los focos
Mediodía         Loma de los focos ─ Mediodía (└ Hospital de Mediodía └ La línea dos) ─ Patios de atrás
La Subestación   Patios de atrás ─ La Subestación ─ Contratiempo ─ Alcanza para dos ─ Pozo de tableros ─ Los cuarenta ─ Sala de cortes
Las Bobinas      Sala de cortes ─ Mismo signo ─ Cabeza abajo ─ De a dos ─ La bobina mayor ─ Bobina cuarenta y ocho
La Jaula         Patios de atrás (reja de fase) ─ La Jaula ─ Entre relámpagos ─ Tres antenas ─ Donde no llueve ─ El Trueno
La Corona        El Trueno ─ La Corona ─ Galería de los espejos (└ Lo que no se muestra) ─ Las cuentas ─ El salón encendido
```

**La regla: el ritmo.** Todo se enciende y se apaga. Antes de cambiar, parpadea.

**El Tendido.** Se viaja colgando de los cables: basta saltar cerca. El rayo avisa dónde va a caer y prefiere los pararrayos levantados, que se suben y se bajan a golpes. Uno levantado junto a un enchufe abre su compuerta.

**Mediodía** *(refugio).* Nunca oscurece y se paga por minuto. Tras el cierre del capítulo tiene noche, y cada quien habla distinto.

**La Subestación.** Peldaños que solo sostienen con corriente, otros que solo sostienen sin ella, y arcos entre bornes. En *Alcanza para dos* hay tres llaves y corriente para dos: la de más se cae sola, y eso también se aprovecha.

**Las Bobinas.** Los postes contagian su signo. Placas del mismo signo levantan a Rook, lo empujan o lo dejan caminar por el techo.

**La Jaula.** A oscuras y sin Eco: no hay Chispa, ni Foco, ni quien conteste. Se ve cuando cae un rayo, y lo eléctrico brilla por su cuenta.

**La Corona.** Sin una sola sombra. Rejas que solo se cruzan en fase, circuitos que pide el Chip de Tormenta y terminales que une la Cadena de arco.

| Enemigo | Ataque | Respuesta |
| --- | --- | --- |
| Pararrayos | Lleva una antena: el rayo cae cerca de él | Alejarse, o llevarlo junto a otros |
| Carrete | Rueda y deja un cable vivo detrás | Saltarlo; también quema a los suyos |
| Medidor | Se prende a Rook y le cobra | Sacárselo con un Impulso |
| Cortocircuito | Salta de enchufe en enchufe | Esperarlo en el siguiente |
| Guardia de fase | Solo existe con la luz encendida | Contar el pulso |
| Polaridad | De a dos: se atraen y chocan con lo que haya en medio | Apartarse a tiempo |

**Subjefe: Disyuntor 40.** Corta la corriente de una parte de la sala por vez. Solo recibe daño con el pecho encendido.

**Subjefa: Volta.** Vuela y embiste en línea. Le cambia el signo a Rook; hay que hacerla chocar contra la bobina contraria. **Da el Impulso de fase.**

**Subjefe: el Trueno.** No se le pega: se atraen los rayos hacia las cuatro trabas de su collar. **Devuelve a Eco, con el Chip de Tormenta.**

**Jefe: Ferro Kade, tres fases.** 1: arcos al ritmo de las lámparas. 2: compra la luz de la sala, y cada lámpara encendida lo cura. 3: apagón; dispara a cualquier ruido, muerto de miedo. **Da la Cadena de arco.**

| Secretos | Dónde |
| --- | --- |
| Engranajes *(7)* | De torre en torre, Torre nueve, Contratiempo, Cabeza abajo, La bobina mayor, Entre relámpagos, Galería de los espejos |
| Núcleos *(6)* | La nube quieta, Patios de atrás, Alcanza para dos, De a dos, Tres antenas, Lo que no se muestra |
| Reliquias | Torre nueve, Pozo de tableros, Lo que no se muestra |
| Cartas *(6)* | De torre en torre, Torre nueve, Patios de atrás, Contratiempo, Cabeza abajo, Donde no llueve |
| Cortinas *(3)* | Patios de atrás, Alcanza para dos, Mismo signo |
| Agujas *(2)* | Pozo de tableros, La bobina mayor |

**Abre atrás.** Con el Impulso de fase, el altillo del Mercado en fuga y la boca del conducto por donde se cae a la Cámara Hacedora. Con el Chip de Tormenta, el tablero muerto del Pasillo de alarmas, en Crisol. Con la Cadena de arco, el desván de la Estación de reparto. Son un engranaje y tres núcleos; `tests/heights.mjs` comprueba que cada uno pida su poder.

**Después.** La Central cae. El hospital sigue: su caldera se cuida a mano y por turnos. En Mediodía se duerme.

### 5.8 Astillero Coraza

*Jugable. Capítulo 9.* La historia de cada jefe y las decisiones están en [CAPITULO_9.md](CAPITULO_9.md).

```text
El Varadero      Muelle seco (la Draga) ─ Donde termina el río ─ Costillas ─ Barco acostado ─ El Casco Vacío ─ La bodega
La Grada         La bodega ─ La Grada (└ El comedor de los doscientos └ Taller de banderas └ Tanque de pruebas)
El Dique         La Grada ─ El Dique ─ Dos cargas ─ Contenedores ─ Debajo de la lona (└ Torre de carga ─ Taller de banderas)
Las Naves        Debajo de la lona ─ Las Naves ─ Los ventiladores ─ Lo que cuelga ─ Andamios ─ Nave ocho
Los Cascos       Debajo de la lona (mamparo) ─ Rampa de pruebas ─ Los Cuatro cascos (└ uno └ dos └ tres └ cuatro) ─ Pasillo de entrega
La Capitana      Pasillo de entrega ─ Del lado que no se ve ─ Bodega ─ Puente de mando ─ El camarote del Almirante ─ La Capitana
```

**La regla: el peso.** Todo es más grande que Rook. Lo que pesa se mueve con grúas, empuja, cae y aplasta. Al final Rook también pesa: corriendo no lo para una pared.

**El Varadero.** La marejada entra y sale cada ocho segundos: empuja al entrar y ayuda a saltar al irse. Las torretas disparan por la línea que dibujan; un golpe en la base las da vuelta y su bala rompe mamparos oxidados.

**La Grada** *(refugio).* Un pueblo sentado en una tribuna, frente al mar. Es el primer pueblo contento del viaje. Cambia tres veces: la tarde de la fiesta, la víspera y la mañana en que nadie sabe qué mirar.

**El Dique.** Una palanca avisa y mueve un pedazo de barco: tapa, destapa, sirve de escalón, de ascensor y de peso para una placa. Los contenedores se hamacan, y quien salta en el momento justo se lleva el envión.

**Las Naves.** Ventiladores que empujan a quien pesa poco. Los remaches enemigos pesan: tres encima dan **Lastre**, y con Lastre el viento no puede. Del techo cuelgan chapas que se sueltan a golpes y quedan de suelo.

**Los Cuatro cascos.** El mismo barco cuatro veces. En el segundo falta la escalera, en el tercero sobra una torreta y en el cuarto hay alguien que espera órdenes.

**La Capitana.** Rectas para la Carrera límite, suelos podridos y mamparos. Después del jefe se hunde y no se vuelve a entrar: por eso no guarda secretos.

| Enemigo | Ataque | Respuesta |
| --- | --- | --- |
| Percebe | Se cierra, y al abrirse escupe | Golpear cuando se abre |
| Remachador | Remaches que pegan y pesan | Cubrirse, o juntar tres a propósito |
| Escuadra | Un capitán con escudo y tres marinos detrás | Vencer al capitán: el resto se pierde |
| Pinza | Baja, agarra y lleva a Rook de paseo | Soltarse a golpes, o aprovechar el viaje |
| Coracero | Pierde placas y se vuelve más rápido | Embestirlo |
| Torreta naval | Una bala por la línea que dibuja | Darla vuelta |

**Subjefe: el Casco Vacío.** El barco es la sala. Primero, ponerse entre dos torretas para que se tiren entre ellas. Después levanta la proa y todo rueda hacia un lado: hay que llegar al puente cuando abre el ojo.

**Subjefe: Remache.** Corta los tirantes del techo donde está Rook, sin fijarse dónde está él. Cuando se queda sin remaches se agacha a juntar. **Da la Carrera límite.**

**Subjefes: los cuatro compradores.** Cuatro barras chicas y una grande. Sus tiros también se lastiman entre ellos: al segundo, el herido cambia de enemigo.

**Jefe: Almirante Harrow, tres fases.** 1: señala, y los barcos disparan ahí, también si él está al lado. 2: la Capitana baja por la rampa, los barriles ruedan y solo una embestida lo levanta del suelo. 3: a flote; el cañón mayor barre la cubierta, y el retroceso inclina el barco hacia él. **Da el Riel temblor.**

| Secretos | Dónde |
| --- | --- |
| Engranajes *(5)* | Costillas, Dos cargas, Contenedores, Los ventiladores, Andamios |
| Núcleos *(5)* | Barco acostado, El Dique, Contenedores, Rampa de pruebas, Lo que cuelga |
| Reliquias | Barco acostado, Torre de carga, Casco dos |
| Botellas *(6)* | Donde termina el río, Costillas, La bodega, Contenedores, Los Cuatro cascos, Casco cuatro |
| Dibujos *(8)* | Costillas, Barco acostado, La Grada, Dos cargas, Debajo de la lona, Los ventiladores, Los Cuatro cascos, Casco tres |
| Rayas de tiza *(3)* | Torre de carga, Las Naves, Casco cuatro |

**Abre atrás.** Con la Carrera límite, un hueco tapado a un paso de donde Rook despierta, en el Vertedero; el altillo del Patio, en Crisol; y el de la sala de bocinas, en Oído Nueve. Con el Riel temblor, puertas blindadas en la Zanja, en la muralla de la Represa y en Oído Nueve. Son tres engranajes y tres núcleos; `tests/heights.mjs` comprueba que cada uno pida su poder.

**Después.** No hay botadura. La Capitana tapa la salida y los otros cuatro cascos se quedan: puestos para arriba son aljibes, y para abajo, techos.

### 5.9 El Saldo

*Jugable. Capítulo 10.* El barco de los Tasadores. La historia de cada jefe y las decisiones están en [CAPITULO_10.md](CAPITULO_10.md).

```text
Los postes       La Linterna ─ Veintidós postes ─ La cuesta ─ El puente de tablas ─ El último tramo ─ (Cogsend)
La Sentina       A cuenta ─ La fila ─ Agua negra ─ Detrás del vidrio ─ Estante uno ─ El tanque
El Entrepuente   El tanque ─ Una cortina ─ El Entrepuente (└ La cocina)
El Depósito      El Entrepuente ─ Las puertas de una calle ─ Un pozo, una campana ─ Prohibido correr… ─ Estante dos ─ Dos años de pan ─ La sala de pesaje ─ Para cuando falte ─ Uno por uno
Los Libros       Uno por uno ─ Todos para el mismo lado ─ Escalera de papel ─ Tinteros ─ La escribana mayor ─ Lo que no se debe leer ─ Ventanas abiertas
La Cubierta      Ventanas abiertas ─ Afuera (└ El camarote └ atajo al Entrepuente) ─ Diez pueblos ─ Dos botes ─ La proa ─ Abajo ─ La esclusa
```

**La regla: restar.** Rook empieza sin nada y recupera por partes. Cada zona pide justo lo que se recuperó en la anterior. La tiza apaga poderes y tapia puertas; el agua la borra. Las balanzas se abren cuando los dos platos pesan igual, y Rook pesa uno.

**El camino de los postes.** Noche despejada y neblina baja. Los faroles se encienden al pasar. A mitad de camino, los de atrás se apagan solos. El último tramo es una emboscada que no se gana.

**La Sentina.** Lo más bajo del barco. Agua negra de un lado y, detrás de un vidrio, toda el agua limpia que faltaba. Se avanza sin botas ni guantes: tirando de argollas y arrastrando bultos. Cuando Agua suelta su sello, el agua negra se aclara.

**El Entrepuente** *(refugio).* Cuarenta y una personas viven «a cuenta». De una viga cuelgan cuerdas con nudos: una por persona.

**El Depósito.** Las puertas de una calle, un pozo entero, campanas. Todo con etiqueta. Un sello en la pared prohíbe correr y saltar dos veces hasta que se rompe.

**Los Libros.** Escritorios hasta donde llega la vista. Suelos de papel que aguantan un paso, estanques de tinta y prensas de sellar. Las rejas no tienen argolla: se cruzan con el Canje.

**La Cubierta.** Llueve, y la tiza no dura. En la vela mayor hay una cuenta de diez pueblos.

| Enemigo | Ataque | Respuesta |
| --- | --- | --- |
| Marcador | Un palo largo con tiza: apaga un poder de lejos | Arrancarle la máscara con la cadena: deja de pelear |
| Cobrador | Corre, se lleva un poder en la bolsa y huye | Alcanzarlo |
| Ábaco | Dispara sus cuentas por filas | Saltar entre filas |
| Sellador | Una prensa que camina a saltos | Pasar por debajo cuando sube |
| Gorgojo | Nada en el grano y sale debajo de los pies | No quedarse quieto |
| Pajarita | Un formulario doblado que vuela y corta | Fuego |

**Subjefe: Agua.** Un caimán del que solo se ve la máscara. Salta a morder y, si falla, queda en seco. La cadena también lo saca. A media vida vacía el tanque y pelea en el fondo.

**Subjefe: Grano.** Dispara trigo y se cambia de lugar con los sacos que marcó. Si el saco marcado está roto, llega mal parada. **Da el Canje.**

**Subjefe: Aire.** No baja nunca. Con el Canje, Rook queda arriba y él, en el suelo.

**Jefe: el Auditor, tres fases.** 1: traza rayas que estallan en el orden en que las hizo, y cada toque apaga un poder. 2: parte la cubierta en Debe y Haber y cobra de un lado por vez. 3: usa lo que le quitó a Rook.

| Secretos | Dónde |
| --- | --- |
| Engranajes *(6)* | Agua negra, Detrás del vidrio, La cocina, Un pozo una campana, Dos años de pan, Diez pueblos |
| Núcleos *(6)* | La cuesta, La fila, El Entrepuente, Prohibido correr…, Todos para el mismo lado, Lo que no se debe leer |
| Reliquias | Detrás del vidrio, La sala de pesaje, Tinteros |
| Objetos con nombre *(3)* | La fila, Prohibido correr…, La sala de pesaje |
| Cartas *(6)* | El puente de tablas, Agua negra, Un pozo una campana, Escalera de papel, Lo que no se debe leer, El camarote |
| Cosas con etiqueta *(6)* | Las puertas de una calle, Un pozo una campana, Dos años de pan, Escalera de papel, Tinteros, Diez pueblos |

**Abre atrás.** Seis jaulas en salas viejas, a la vista desde la primera vez que se pasa por ahí. Con el Grillete, las que tienen la argolla del lado de adentro: la Estación de reparto, el Archivo de cifras de Crisol y la Bomba del gremio de Puerto Salvia. Con el Canje, las que no tienen argolla pero sí un bulto: el registro de las Compuertas, los Dormitorios de Crisol y el depósito de Química Verdín. Son dos engranajes y cuatro núcleos; `tests/heights.mjs` comprueba que cada uno pida su poder.

**Después.** Rook cae al mar. Mientras no exista el capítulo 11, el Faro de la esclusa deja volver a cualquier lugar, como si fuera la víspera: así ninguna misión del barco se pierde.

### 5.10 El Archivo Hundido

*Jugable. Capítulo 11.* Una ciudad humana entera bajo el mar. La historia y las decisiones están en [CAPITULO_11.md](CAPITULO_11.md).

```text
La Escuela       La esclusa ─ En fila y sin correr ─ Treinta cunas ─ Recreo ─ Salida de emergencia
La Avenida       Salida de emergencia ─ Avenida Central (└ Piso catorce) ─ Liquidación total (└ Próximo tren: demorado) ─ Puente del Sur (└ Una luz por cada uno)
El Refugio       Puente del Sur ─ Nueve vueltas a la manzana ─ Enfermería ─ Cupos 001 a 212 ─ Lo que pintó una mamá ─ Ventanilla única
La Plaza         Ventanilla única ─ Escuche las instrucciones ─ La fuente ─ Cinco altavoces
La Estación      Cinco altavoces ─ Puerta A ─ Doscientas doce butacas ─ Las nueve y diez (└ Objetos perdidos) ─ El andén de los que faltan
El Reparto       El andén ─ Presión normal ─ Cuarenta litros por día ─ Un vaso por persona (└ atajo al subterráneo) ─ La última llave
El Silo          La última llave ─ Personal autorizado ─ Inventario ─ Dos llaves
El Archivo       Dos llaves ─ Una lista ─ SIBYL ─ Cuatro minutos ─ (La Linterna)
```

**La regla: encender.** Todo está bajo el agua, salvo donde hay luz. En el agua se nada hacia cualquier lado; en la luz hay suelo, peso y salto. Lo que Rook enciende y abre una puerta no se vuelve a apagar, y `tests/airpockets.mjs` comprueba que con todo encendido se pueda pasar igual.

| Farola | Qué hace |
| --- | --- |
| Común | Un golpe la enciende. Si un mamparo pide su luz, queda encendida |
| Se cansa | Dura unos segundos. A veces abre una puerta mientras dura |
| Por turnos | Se enciende una y se apaga la otra |
| Boya | Se corre de un golpe. De pie arriba, Rook rema con X: el aire va con ella y la corriente no entra |

**Lo que cambia sin agua.** Un tambor hueco flota hasta el techo; en la luz cae con todo su peso, aprieta placas y rompe trampillas. Lo que nada, cae y casi no se mueve. Con el **Foco de fondo**, Eco lleva esa luz a donde haga falta.

**La Escuela.** Seca, a oscuras y sin enemigos. Rook lleva a Eco en brazos y enciende las lámparas a mano. No da miedo: `calm` hace que ahí no se acumule.

**La Avenida.** Tiendas, semáforos y autos. Enseña a nadar, a encender y a caerse. En las Galerías, un tambor rompe la trampilla del subterráneo.

**El Refugio.** La fila sigue pintada en el piso. En una pared está el mural del Vertedero, sin borrar: la luz de arriba es una lámpara.

**La Plaza de las sirenas.** Torres de altavoces que empujan con cada onda. En la burbuja de una farola no llegan.

**La Estación Ascenso.** De aquí salieron los que «ascendieron». Las butacas están usadas y los cinturones, abrochados.

**El Reparto.** Tuberías del tamaño de una calle y prensas. Un vaso por persona, y uno que nadie vino a buscar.

**El Silo.** Un pozo con cohetes en las paredes y un lugar vacío. Las redes de arriba las rompe el Salto espiral.

**El Archivo.** Un pasillo con nombres y una sala redonda con miles de luces apagadas. No hay enemigos.

**La subida.** Una torre hacia la superficie. El agua sube detrás; alcanza, golpea y tira hacia arriba. Adelante, las ventanas se encienden solas y Eco las cuenta. No hay reloj.

| Enemigo | Ataque | Respuesta |
| --- | --- | --- |
| Cable con hambre | Se lanza y da corriente | Encender: en el suelo solo colea |
| Traje vacío | Camina por el fondo y golpea con lo que lleva | En la luz se le va el agua y se desarma |
| Rape | Trae su propia luz, se pone encima de Rook y le saca el agua | Un golpe lo apaga por un rato |
| Celador | En la luz empuja con el escudo | Llevarlo al agua: ahí no alcanza a nadie |
| Señal | Sube, baja y descarga alrededor | En la luz no queda nada de ella |
| Cargador | Camina por el techo y suelta bultos | En el agua bajan despacio; en la luz pesan |

**Subjefe: Centinela de Ración.** Apaga las farolas para quedarse con el agua. En seco casi no se mueve: hay que volver a encenderlas. **Da las Aletas de rescate.**

**Subjefe: Coro de Alarmas.** Cinco torres y cinco órdenes. Se callan de a una. La del medio no ataca nunca: lee una lista, y la dejan terminar. **Da el Foco de fondo.**

**Subjefe: Buzo Sin Nombre.** El traje de Tomás, que sigue rescatando solo. No se le hace daño. Agarra a Rook y lo saca a donde está el peligro; se escapa forcejeando con X. Le faltan cinco nombres: se buscan las chapas en el fondo y se le entregan.

**Jefe: Cancerbero-1, dos fases.** 1: una cabeza mira lo que se mueve, otra busca luz y otra oye. Cada una que esté atenta le quita fuerza al golpe. 2: se parte el caño que cuidó toda su vida, y nadie le enseñó a nadar. **Da el Salto espiral.**

**Jefe: El Último Argumento, tres fases.** 1: donde pega, el suelo se hace vidrio; al segundo golpe, o si Rook se queda parado, se rompe. 2: hay tanta luz que no queda agua, y quema: se rompe una farola y uno se esconde en el agua. 3: dos llaves, una en cada punta. Rook va a una y Eco a la otra, tres veces. **Da el Cañón Hacedor.**

| Secretos | Dónde |
| --- | --- |
| Engranajes *(5)* | Recreo, Cupos 001 a 212, Una luz por cada uno, Objetos perdidos, Personal autorizado |
| Núcleos *(4)* | Puente del Sur, Piso catorce, Escuche las instrucciones, Cuarenta litros por día |
| Reliquias | Recreo, Próximo tren: demorado, Objetos perdidos |
| Antenas *(12)* | Una por noche, de la dos a la trece. Ver [MISIONES.md](MISIONES.md) |
| Chapas *(30)* | Todas las salas con agua, y algunas secas |
| Partes de rescate *(5)* | Salida de emergencia, Cupos 001 a 212, La fuente, Objetos perdidos, Inventario |

**Abre atrás.** Once lugares del mundo de arriba, a la vista desde la primera vez.

| Con qué | Dónde |
| --- | --- |
| Traje | El fondo del Canal negro, de las Esclusas internas, de la Galería de vidrio, del Canal de troncos y de la Rampa de pruebas |
| Salto espiral | Una red en el Portón del Aserradero, en Techo bajo y en la Puerta de fieltro |
| Cañón Hacedor | Un mamparo en el Conducto alto, en la Fachada de la Torre y en la Cámara Hacedora, que es el secreto más viejo del juego |

**Después.** El túnel inundado de la Encrucijada une el Subsuelo con el subterráneo. Mientras Rook está abajo, los Faros solo llevan a otros Faros de abajo: nadie sabe todavía que está con vida.

## 6. Cumbres Aurelia

*Jugable. Capítulo 12.* La casa que vivía de las ocho fábricas. Cada ala junta las mecánicas de dos de ellas. La historia y las decisiones están en [CAPITULO_12.md](CAPITULO_12.md).

```text
El Funicular     (Plaza de Cogsend) ─ El funicular ─ El resto es a pie ─ El Vestíbulo
Los Jardines     El Vestíbulo ─ Diecinueve veces más ─ El estanque de los cisnes ─ Tres cargas, cuatro cosas ─ La glorieta ─ El Seto ─ (El Vestíbulo)
La Biblioteca    El Vestíbulo ─ Todo lo que mandaron ─ Silencio, por favor ─ Una mesa con dos lados ─ Estantería alta ─ El Índice ─ (El Vestíbulo)
Las Cocinas      El Vestíbulo ─ La puerta de servicio ─ Doscientos platos ─ La despensa ─ El fregadero ─ La Vajilla ─ (El Vestíbulo)
El Salón         El Vestíbulo ─ La puerta de los carruajes ─ Un baile para trescientos ─ El guardarropa ─ El barco de hielo ─ El Directorio ─ (El Vestíbulo)
Con Miri         El cuarto de Miri ─ El conducto de la ropa ─ Entre las paredes ─ El correo de la casa
Arriba           El Vestíbulo ─ El ala del Senescal ─ Cuatro mapas ─ El que lleva la cuenta ─ No hay escalera ─ El Núcleo ─ Treinta habitaciones ─ El cuarto de Miri ─ El Despacho
```

**La regla: repartir.** Cada sala tiene una cantidad fija de cargas, y todas están ocupadas en algo. Con E se saca una de donde está y se pone en otro lado. Rook lleva una por vez, y arriba se ve la fila: cuántas hay y cuál va en la mano.

| Toma | Con carga |
| --- | --- |
| Lámpara | Alumbra, y a veces sostiene un puente de luz |
| Fuente | Tira un chorro que no se cruza. **Sin carga, deja pasar** |
| Ventilador | Levanta a quien se pare encima |
| Horno | Calienta. Con La Vajilla, la ablanda |
| Nicho junto a una puerta | Abre esa puerta mientras la tenga. Los portones del final de cada sala se abren para siempre |

**Una carga nunca se pierde.** Está en una toma o en la mano de Rook, y no sirve para atacar. Un cable en el suelo muestra qué mueve cada toma. En ninguna sala se puede quedar sin salida.

| Enemigo | Ataque | Respuesta |
| --- | --- | --- |
| Lacayo | Su bandeja devuelve disparos | Un golpe fuerte, o pegar por detrás |
| Plumero | Barre minas, discos y marcas de Rook | Golpearlo primero |
| Cisne de fuente | Se desliza y corta el paso con agua | Golpearlo cuando se detiene |
| Retrato | Sale del marco y agarra a quien le da la espalda | Mirarlo de frente |
| Olla de presión | Corre silbando y estalla | Alejarse, o llevarla contra otro |
| Guardia dorado | Escudo que va y viene | Contar el pulso |

**Guardián: El Seto.** Toma agua de dos fuentes y se cura. Hay que llevar esas cargas a las lámparas. Cada tanto manda una raíz a abrir una otra vez. **Último nivel de la Llave.**

**Guardián: El Índice.** Anota cada ruido. Al tercero salen los cajones de las paredes y dejan una sola altura libre. **Último nivel de la Lanza.**

**Guardián: La Vajilla.** Un carruaje, una mano y un perro. Primero el horno y después el frío: recién ahí se quiebra. Hay una sola carga para las dos cosas. **Último nivel del Martillo.**

**Guardián: El Directorio.** Ocho sillas y cinco cargas. MERIDIAN proyecta a los ocho gerentes, cada uno con un ataque. Una flecha marca quién sigue: se le saca la carga a su silla, o a la de quien habla. **Último nivel de la Sierra.**

**Con Miri.** Se empieza al abrir la segunda ala. No pelea ni recibe daño, y tiene una sola carga por sala.

**Jefe: Senescal Varro, tres fases.** 1: raya cada golpe con la misma arma; al quinto le entra la mitad y lo devuelve. 2: le pone una etiqueta a un poder de Rook y lo usa él, hasta que se rompe la etiqueta. 3: suma en voz alta y se equivoca; ahí queda abierto.

**Jefe final: MERIDIAN, tres fases.** 1: cinco cargas para ocho tramos de suelo, y las mueve. Las tres que faltan las lleva puestas: a golpes las suelta, y se levantan del suelo. 2: donde aparece una silueta, va a caer la luz. 3: Eco pasa lista. Cada pueblo que contesta es una carga, y hay ocho puertas.

**Treinta habitaciones.** Sin Foco y sin enemigos. Rook golpea jarrones, armaduras y tapas, y desde el fondo contestan.

| Secretos | Dónde |
| --- | --- |
| Engranajes *(8)* | El resto es a pie, El Vestíbulo, El estanque, Todo lo que mandaron, La despensa, Un baile para trescientos, El barco de hielo, No hay escalera |
| Núcleos *(6)* | Tres cargas, La glorieta, Silencio, Doscientos platos, El barco de hielo, Cuatro mapas |
| Reliquias | La glorieta, Estantería alta, El ala del Senescal |
| Sobres *(4)* | Uno por ala. Ver [MISIONES.md](MISIONES.md) |

**Abre atrás.** Con el Reparto se ven las cargas que alumbraban un rincón vacío: Plaza de Cogsend, El Parador, Puerto Salvia, Mediodía, La Grada y Susurro. Son dos engranajes y cuatro núcleos.

**Después.** Los dos finales se caminan en lugares conocidos, un año más tarde. Tras los créditos vuelve la víspera, con todo lo juntado y la decisión sin tomar.

## 7. Cómo sumar un bioma al código

1. Salas en `src/data/rooms/<bioma>.ts` y una línea en `src/data/biomes.ts`. El mapa y el conteo de secretos salen solos.
2. Enemigos en `src/entities/enemies/<bioma>.ts` y una línea en `enemies/index.ts`.
3. Jefes en `src/entities/bosses/`, a partir de `Boss`. La pelea usa `bossFight`.
4. Sucesos en `src/story/<bioma>.ts`; diálogos y textos en `dialogues/` e `i18n/`.
5. Habilidad nueva: tipo `Ability`, su ficha en `src/data/abilities.ts` y su movimiento junto a Rook.
6. Secretos, compuertas de Chispa y boyas se escriben como datos de la sala.
7. Una ruta en `tests/bot.mjs` y un caso por secreto en `tests/secrets.mjs`.
