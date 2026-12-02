
# Dusty

Videojuego 2D de desplazamiento lateral desarrollado con **JavaScript y Phaser 3**, inspirado en los juegos endless runner. El jugador controla a un minero que debe atravesar una mina en un carrito, esquivando obstáculos y enfrentándose a peligros durante el recorrido para conseguir la mayor puntuación posible.

## Características

- **Desplazamiento lateral:** recorrido continuo dentro de una mina.
- **Sistema de obstáculos:** esquiva agujeros y otros peligros del camino.
- **Sistema de disparos:** utiliza proyectiles para defenderte de las aves que aparecen durante el recorrido.
- **Sistema de puntuación:** acumula puntos en función del tiempo de supervivencia y tu desempeño.
- **Sistema de vidas:** la partida termina al caer en un obstáculo o recibir demasiados ataques.
- **Interfaz de usuario:** menú principal, instrucciones y pantalla de Game Over.
- **Controles multiplataforma:** soporte para teclado y dispositivos táctiles.
- **Persistencia de puntuaciones:** almacenamiento de resultados mediante un servicio externo.

## Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| JavaScript | Lógica y programación del juego |
| Phaser 3 | Motor de desarrollo 2D |
| Vite | Servidor de desarrollo y compilación |
| HTML5 / CSS3 | Estructura y presentación |
| Git / GitHub | Control de versiones |

## Controles

| Acción | Teclado |
|---|---|
| Saltar | Espacio / Flecha arriba |
| Disparar | Tecla asignada para disparo |

También cuenta con controles táctiles para dispositivos compatibles.

## Estructura del proyecto

```text
juego-videojuegos-2d/
├── public/
│   └── assets/
├── src/
│   ├── scenes/
│   │   ├── Boot.js
│   │   ├── Preloader.js
│   │   ├── MainMenu.js
│   │   ├── Instructions.js
│   │   ├── Game.js
│   │   └── GameOver.js
│   ├── ...
│   └── main.js
├── index.html
├── package.json
└── vite.config.js
```

*La estructura puede variar dependiendo de la versión actual del proyecto.*

## Instalación y ejecución

### Requisitos

- Node.js
- npm

### Pasos

1. Clonar el repositorio:

```bash
git clone URL_DEL_REPOSITORIO
```

2. Entrar al directorio del proyecto:

```bash
cd juego-videojuegos-2d
```

3. Instalar las dependencias:

```bash
npm install
```

4. Iniciar el servidor de desarrollo:

```bash
npm run dev
```

5. Abrir en el navegador la dirección local proporcionada por Vite.

## Objetivo del juego

Sobrevive el mayor tiempo posible dentro de la mina, evita caer en los agujeros del camino y utiliza tus disparos para defenderte de las aves. ¡Consigue la puntuación más alta!

## Desarrollo

Proyecto desarrollado como parte de una actividad académica de la materia proyecto de videojuegos 2D.

---

