# DUSTY

## 1. Descripción del proyecto y participantes

**Mine Cart Adventure** es un videojuego 2D de desplazamiento lateral (*endless runner*) desarrollado con JavaScript y Phaser 3. Está ambientado en una mina abandonada del viejo oeste, donde el jugador controla a un minero que viaja en un carrito y debe superar distintos peligros durante su recorrido.

El objetivo es sobrevivir el mayor tiempo posible, esquivar obstáculos y disparar a las aves que aparecen en el camino para conseguir la mayor puntuación.

El juego incorpora un sistema de puntuación y un ranking con persistencia en una base de datos remota.

**Participantes:**
- José Alberto Luque López – Programación.
- Fredy Omar Román Salas – Backend y alojamiento.
- Edgar Estiel Heraldez León – Dirección y diseño de juego.

## 2. Tecnologías, versiones y requisitos previos

### Tecnologías utilizadas

| Tecnología | Versión | Uso |
|---|---|---|
| JavaScript | ES Modules | Lógica del videojuego |
| Phaser | 3.x | Motor de videojuegos 2D |
| Vite | Servidor de desarrollo y compilación |
| Java Springboot | Backend de persistencia |
| MySQL | Base de datos del ranking |
| Git | Control de versiones |

La comunicación entre el videojuego y el backend se realiza mediante una API REST, utilizando Fetch API y solicitudes HTTPS.

### Requisitos previos

- Node.js y npm instalados.
- Git instalado.
- Conexión a Internet para consultar y registrar puntuaciones en el servidor.
- Backend Java desplegado y accesible.
- Base de datos MySQL configurada en el servidor.

## 3. Pasos para descargar, configurar y ejecutar

### 3.1 Clonar el repositorio

```bash
git clone URL_DEL_REPOSITORIO
```

Entrar al directorio del proyecto:

```bash
cd juego-videojuegos-2d
```

### 3.2 Instalar dependencias

Ejecutar:

```bash
npm install
```

Esto instalará las dependencias definidas en `package.json`.

### 3.3 Configurar la conexión con el backend

Crear el archivo de configuración local necesario para indicar la URL de la API.

Si se utiliza una variable de entorno de Vite, crear un archivo `.env.local` con la siguiente estructura:

```env
VITE_API_URL=https://URL_DE_LA_API
```

Sustituir el valor por la dirección real del backend.

### 3.4 Ejecutar el videojuego

Iniciar el servidor de desarrollo:

```bash
npm run dev
```

Abrir en el navegador la dirección proporcionada por Vite. Normalmente:

```text
http://localhost:5173/
```

## 4. Controles del juego

| Acción | Control |
|---|---|
| Saltar | Espacio |
| Disparar | Click izquierdo, X |

El videojuego también contempla controles táctiles para dispositivos compatibles.

### Objetivo

- Evitar caer en los agujeros del recorrido.
- Disparar a las aves que aparecen durante la partida.
- Evitar recibir tres ataques.
- Sobrevivir el mayor tiempo posible y conseguir la puntuación más alta.

La partida termina al chocar con un obstáculo o recibir tres ataques de las aves.

## 5. Configuración de la nube y protección de secretos

El sistema utiliza una API REST desarrollada en Java para gestionar las puntuaciones y comunicarse con una base de datos MySQL remota.

### Configuración del backend

1. Desplegar el backend en un servidor accesible mediante HTTPS.
2. Configurar las credenciales de conexión a MySQL en las variables de entorno del servidor.
3. Configurar la dirección de la base de datos y los parámetros de conexión.
4. Crear o importar la estructura de la base de datos necesaria para almacenar las puntuaciones.
5. Verificar que los endpoints de registro y consulta del ranking respondan correctamente.

### Configuración del frontend

El videojuego debe conocer únicamente la URL pública de la API.

La dirección puede configurarse mediante variables de entorno de Vite, por ejemplo:

```env
VITE_API_URL=https://URL_DE_LA_API
```

### Protección de información sensible

- No incluir contraseñas de MySQL en el código JavaScript.
- No publicar credenciales de acceso al servidor.
- No subir archivos `.env` con información sensible a GitHub.
- Mantener las credenciales exclusivamente en la configuración privada del backend.
- Utilizar HTTPS para la comunicación entre el videojuego y la API.

Se recomienda mantener un archivo `.env.example` con nombres de variables y valores de ejemplo, sin credenciales reales.

## 6. Ejecución de pruebas y verificación del ranking

### 6.1 Pruebas funcionales

Comprobar los siguientes elementos:

- Inicio correcto desde el menú principal.
- Funcionamiento del salto y los disparos.
- Detección de colisiones con obstáculos.
- Registro de ataques recibidos por las aves.
- Finalización de la partida al cumplir una condición de derrota.
- Cálculo correcto de la puntuación.
- Visualización de la pantalla Game Over.
- Funcionamiento del flujo de registro y consulta de puntuaciones.

### 6.2 Verificación de la persistencia

1. Iniciar una partida y conseguir una puntuación.
2. Finalizar la partida.
3. Comprobar que la puntuación se envíe correctamente a la API.
4. Consultar el ranking desde el videojuego.
5. Verificar que la puntuación registrada aparezca en la clasificación.
6. Reiniciar el videojuego y comprobar que los resultados anteriores continúen disponibles.

También se puede verificar la persistencia consultando directamente la base de datos MySQL o utilizando una herramienta como Postman para probar los endpoints de la API.

## 7. Limitaciones conocidas y créditos

### Limitaciones conocidas

- El registro y consulta del ranking dependen de la disponibilidad del backend y de la conexión a Internet.
- La puntuación en la nube no podrá actualizarse si el servidor no está disponible.
- El rendimiento puede variar dependiendo del dispositivo y del navegador utilizado.

### Créditos

Los recursos gráficos, efectos de sonido y demás materiales externos utilizados en el proyecto pertenecen a sus respectivos autores.

- Recursos gráficos: Generados mediante código en tiempo real.
- Efectos de sonido y música: Extraidos de librerias libres como Pixabay, Artiist.io y Epidemic Sound.
  
---

Link del juego: https://josealbertoll.github.io/juego_mina_2d/

**Proyecto académico de desarrollo de videojuegos 2D.**
