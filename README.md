# Ferralia: Ecos de los Hacedores

*Ferralia: Echoes of the Makers*

Metroidvania 2D posapocalíptico. Miles de años después de la humanidad, las razas animales que heredaron el mundo están a punto de agotarlo. Rook vive de la chatarra y no quiere problemas. Entonces Miri dobla la esquina corriendo.

> **Estado:** la historia está completa: prólogo, doce capítulos y dos finales.

![Rook y Miri frente a los ocho complejos](docs/img/titulo.png)

## Jugar

Requiere [Node.js](https://nodejs.org) 22 o superior.

```bash
npm install
npm run dev      # abre el juego en modo desarrollo
npm run build    # genera dist/index.html, un solo archivo que se abre con doble clic
npm run build:itch  # genera dist-itch/index.html: la versión pública, sin las herramientas de notas
npm test         # un bot juega todo y comprueba los secretos (necesita Chrome)
npm run docs     # comprueba que la documentación coincida con el juego
npm run listen   # genera dist-listen/index.html, para escuchar la música sin jugar
npm run art      # vuelve a dibujar el arte (necesita Python con Pillow, NumPy y OpenCV)
```

| Acción | Tecla |
| --- | --- |
| Moverse | Flechas o WASD |
| Saltar | Z o Espacio |
| Golpear / disparar | X / C, con arriba para apuntar alto |
| Impulso | Shift |
| Chispa de Eco | V |
| Golpe en picada | Abajo + X en el aire |
| Trepar muros | Empujar el muro y saltar |
| Planear, Disparo cargado, Recuerdo, Lanza | Mantener Z, C, V o X |
| Alzada | Arriba + X, sostener |
| Rodada / minas de marea | Abajo + Shift / abajo + C |
| Garfio | Arriba + Shift, sostener |
| Disco sierra | C con la Sierra en la mano, o durante el Impulso |
| Cambiar de arma / de disparo | Q / R |
| Foco / Destello | Arriba + V / V con el Foco encendido |
| Taladro | Abajo + X en el aire |
| Resonancia | Foco sobre un cristal |
| Cargas sísmicas | Abajo + C, sostener, en el suelo |
| Martillo sísmico | Abajo + X en el suelo |
| Guardia reflectora | X justo cuando llega un disparo |
| Cambiar de chip | Abajo + V |
| Reparto: sacar o poner una carga | Abajo + V, junto a ella |
| Hablar o usar | Enter o E |
| Ver todas las habilidades | H |
| Cuaderno: estado, armas, colección y misiones | I |
| Seguir una misión con la brújula | Cuaderno → Misiones → Enter |
| Mapa / pausa | M / Esc |
| Nota de prueba / lista de notas | F2 / F4 |

## Documentación

| Documento | Contenido |
| --- | --- |
| [Memoria del proyecto](docs/PROYECTO.md) | Idea original, decisiones, plan, avances y cambios |
| [Guion](docs/GUION.md) | Todos los diálogos por capítulo. **Revela toda la trama** |
| [Misiones](docs/MISIONES.md) | Principales y secundarias: objetivos y lugares. **Revela parte de la trama** |
| [Mundo y biomas](docs/BIOMAS.md) | Mapa, biomas, enemigos, jefes y secretos. **Revela parte de la trama** |
| [Capítulo 3](docs/CAPITULO_3.md), [capítulo 4](docs/CAPITULO_4.md), [capítulo 5](docs/CAPITULO_5.md), [capítulo 6](docs/CAPITULO_6.md), [capítulo 7](docs/CAPITULO_7.md), [capítulo 8](docs/CAPITULO_8.md), [capítulo 9](docs/CAPITULO_9.md), [capítulo 10](docs/CAPITULO_10.md), [capítulo 11](docs/CAPITULO_11.md) y [capítulo 12](docs/CAPITULO_12.md) | Trama, jefes, poderes y decisiones. **Revelan la trama** |
| [Percepción y arte](docs/PERCEPCION_Y_ARTE.md) | Transiciones, apoyo de los objetos y fondos: la teoría, las reglas y las fuentes |
| [Diseño y técnica](docs/DISENO_TECNICO.md) | Mecánicas, arte, reglas de código, pruebas y licencias |

## Licencia

- **Código:** [PolyForm Noncommercial 1.0.0](LICENSE).
- **Historia, guion, personajes, arte y música:** [CC BY-NC-SA 4.0](LICENSE-CONTENIDO).
- **Título «Ferralia» y logotipo:** derechos reservados. Las obras derivadas deben usar otro nombre.

Puedes verlo, aprender de él, modificarlo y compartirlo sin fines comerciales y dando crédito. Para cualquier uso comercial, pide permiso al autor.

Phaser, la tipografía Jersey 10 y las notas grabadas de los instrumentos conservan sus propias licencias: ver [TERCEROS.md](TERCEROS.md).

Idea original y dirección creativa: [juanjoselopez](https://github.com/juanjoselopez).
