# GUÍA COMPLETA DE SAXOLEARN — Todo lo que necesitas saber sobre el código

**Preparación para sustentación — mayo 2026**

---

## ¿QUÉ ES SAXOLEARN EN UNA ORACIÓN?

SaxoLearn es una aplicación web donde alguien puede aprender a tocar saxofón de forma autodidacta: tiene lecciones con teoría y práctica interactiva, un afinador, un metrónomo, un asistente de IA que contesta preguntas de saxofón, un módulo que graba lo que tocas y te da retroalimentación, y un banco de partituras. Todo eso con un sistema de login, progreso por lección, y un panel de administrador.

---

## GLOSARIO: TÉRMINOS QUE TE PUEDEN PREGUNTAR

Antes de entrar al código, aquí van las palabras "raras" que vas a escuchar y qué significan en lenguaje normal.

**Frontend:** La parte de la aplicación que el usuario VE y con la que INTERACTÚA. Es lo que se muestra en el navegador: los botones, los formularios, las lecciones, los colores. En SaxoLearn el frontend está hecho con React.

**Backend:** La parte de la aplicación que el usuario NO ve. Es el "cerebro" que vive en un servidor: guarda los datos de los usuarios, procesa las grabaciones de audio, habla con la IA, etc. En SaxoLearn el backend está hecho con Python y FastAPI.

**API (o API REST):** Es el "idioma" con el que el frontend y el backend se comunican. Imagina que el frontend es un mesero y el backend es la cocina. La API es el sistema de pedidos: el mesero (frontend) manda una nota con lo que el cliente quiere (por ejemplo "dame la lista de lecciones"), y la cocina (backend) le devuelve el plato (los datos). En términos técnicos, son URLs especiales (como `/auth/login` o `/lessons/`) a las que el frontend le hace peticiones usando `fetch`, y el backend responde con datos en formato JSON.

**JSON:** Un formato para enviar datos que se parece mucho a un objeto de JavaScript. Ejemplo: `{"nombre": "Juan", "edad": 20}`. Es el "idioma" universal en el que se comunican el frontend y el backend.

**REST:** Es un estilo para organizar una API. Básicamente dice: usa URLs claras (como `/lessons/` para lecciones, `/auth/login` para iniciar sesión), y usa los "verbos" de HTTP (GET para pedir datos, POST para enviar datos, PUT para actualizar, DELETE para borrar).

**React:** Una librería de JavaScript hecha por Facebook para construir interfaces de usuario. En vez de escribir HTML directamente, escribes "componentes" (pedazos de interfaz reutilizables) usando una mezcla de JavaScript y HTML llamada JSX.

**JSX:** La forma en que React mezcla JavaScript con HTML. Por ejemplo: `<div style={{color: 'red'}}>{usuario.nombre}</div>`. Parece HTML pero está dentro de JavaScript.

**Componente (en React):** Un pedazo de interfaz encapsulado que tiene su propia lógica y apariencia. Por ejemplo, el `Tuner` es un componente que muestra el afinador. El `Metronome` es otro componente. Cada archivo `.jsx` generalmente contiene un componente.

**Estado (State):** La "memoria temporal" de un componente de React. Por ejemplo, el estado del metrónomo guarda cuántos BPM tiene y si está encendido o apagado. Cuando el estado cambia, React automáticamente re-dibuja lo que el usuario ve.

**Hook:** Una función especial de React que empieza con `use`. Las más comunes: `useState` (para crear estado), `useEffect` (para hacer algo cuando el componente aparece o cambia), `useRef` (para guardar una referencia que no re-dibuja al cambiar).

**Contexto (Context):** Una forma de compartir datos entre muchos componentes sin tener que pasarlos uno por uno. En SaxoLearn, `AuthContext` comparte la información del usuario logueado con toda la aplicación.

**localStorage:** Un almacenamiento del navegador que persiste aunque cierres la pestaña. SaxoLearn guarda ahí el token de sesión y los datos del usuario.

**Token JWT:** Un "pase de seguridad" codificado que el backend le da al usuario cuando inicia sesión. Cada vez que el frontend hace una petición, envía ese token para demostrar que es un usuario válido. JWT significa "JSON Web Token".

**Vite:** La herramienta que compila y sirve el proyecto de React en desarrollo. Cuando ejecutas `npm run dev`, Vite arranca un servidor local que muestra tu aplicación y se actualiza en vivo cuando cambias el código.

**FastAPI:** Un framework de Python para crear APIs web. Es rápido, moderno, y genera documentación automática. Es el equivalente a Express.js pero en Python.

**SQLAlchemy:** Una librería de Python que permite trabajar con bases de datos usando objetos de Python en vez de escribir SQL directamente. Cada tabla de la base de datos se representa como una clase de Python.

**ORM (Object Relational Mapping):** El concepto detrás de SQLAlchemy. En vez de escribir `SELECT * FROM users WHERE id = 5`, escribes `db.query(User).filter(User.id == 5)`. Es un traductor entre objetos de Python y filas de una base de datos.

**PostgreSQL:** El sistema de base de datos que usa SaxoLearn. Es como un Excel gigante y organizado donde se guardan todos los datos: usuarios, lecciones, progreso, grabaciones, partituras, mensajes del chat.

**CORS:** Son las reglas que dicen qué páginas web pueden hablar con tu API. Sin CORS, un navegador bloquea las peticiones entre diferentes dominios (por ejemplo, de `localhost:5173` a `localhost:8000`). SaxoLearn tiene CORS configurado para permitir todo (`allow_origins=["*"]`).

**bcrypt:** El algoritmo que usa SaxoLearn para encriptar las contraseñas. Nunca se guarda la contraseña tal cual; se guarda una versión "picada" (hash) que no se puede revertir.

**Web Audio API:** Una API nativa del navegador que permite trabajar con audio en tiempo real. SaxoLearn la usa para el afinador (detectar frecuencias), el metrónomo (generar clics), y la grabación de audio.

**Pitch Detection (Detección de tono):** El proceso de escuchar un sonido y determinar qué nota musical es. El afinador del frontend usa autocorrelación (un algoritmo matemático), y el backend usa la librería `librosa` con el algoritmo `pyin`.

**Librosa:** Una librería de Python especializada en análisis de audio musical. SaxoLearn la usa en el backend para analizar las grabaciones: detectar notas, medir afinación, estimar tempo.

**Groq / Ollama:** Los dos "motores" de IA que SaxoLearn puede usar para el asistente y la retroalimentación. Groq es un servicio en la nube (gratis con API key), y Ollama es para correr modelos de IA en tu propia computadora.

**LLM (Modelo de Lenguaje):** La tecnología detrás del asistente "Saxi". Es un programa de inteligencia artificial que entiende y genera texto en español. SaxoLearn usa LLaMA 3.2 a través de Groq o Ollama.

**Endpoint:** Cada URL de la API que hace algo específico. Por ejemplo, `/auth/login` es un endpoint para iniciar sesión, `/lessons/` es otro para obtener las lecciones.

**Middleware:** Código que se ejecuta antes de procesar cada petición. En SaxoLearn, el middleware de CORS se ejecuta antes de cada petición para permitir las conexiones entre frontend y backend.

**Seed (Sembrar):** Llenar la base de datos con datos iniciales. El archivo `seed.py` crea las 11 lecciones y las partituras de ejemplo cuando arrancas el proyecto por primera vez.

**Slug:** Una versión "amigable para URL" del título. Por ejemplo, la lección "Anatomía del Saxofón" tiene el slug `anatomia-del-saxofon`. Se usa en las URLs para que sean legibles.

**Variable de entorno:** Un valor de configuración que vive fuera del código (en un archivo `.env` o en la configuración del servidor). Cosas como la URL de la base de datos, la clave secreta, o la API key de Groq. Así nunca aparecen en el código fuente.

---

## LA ARQUITECTURA GENERAL — CÓMO ESTÁN CONECTADAS LAS PIEZAS

```
┌─────────────────────────┐         ┌──────────────────────────┐
│     FRONTEND (React)    │  HTTP   │      BACKEND (FastAPI)   │
│   puerto 5173 (dev)     │ ──────> │     puerto 8000          │
│                         │ <────── │                          │
│  - Vite + React 18      │  JSON   │  - Python 3              │
│  - Web Audio API         │         │  - SQLAlchemy + Postgres │
│  - Estilos inline (JS)  │         │  - Librosa (audio)       │
│                         │         │  - Groq/Ollama (IA)      │
└─────────────────────────┘         └──────────┬───────────────┘
                                               │
                                    ┌──────────▼───────────────┐
                                    │    PostgreSQL (datos)     │
                                    │  - users                 │
                                    │  - lessons               │
                                    │  - progress              │
                                    │  - chat_messages         │
                                    │  - recordings            │
                                    │  - sheets                │
                                    └──────────────────────────┘
                                               │
                                    ┌──────────▼───────────────┐
                                    │   IA (Groq o Ollama)     │
                                    │  - Asistente "Saxi"      │
                                    │  - Retroalimentación     │
                                    └──────────────────────────┘
```

El flujo básico es: el usuario abre la app en su navegador (frontend), hace cosas (login, ver lecciones, grabar audio), y para cada acción el frontend le pide datos al backend por medio de la API. El backend consulta la base de datos, y si es necesario le pregunta a la IA, y le devuelve la respuesta al frontend.

---

## EL FRONTEND — ARCHIVO POR ARCHIVO

### Punto de entrada: `main.jsx` y `App.jsx`

`main.jsx` es el archivo que arranca todo. Solo hace una cosa: toma el componente `App` y lo monta en el HTML. Piensa en él como el "encendido" de la aplicación.

`App.jsx` es el componente principal. Controla QUÉ pantalla se muestra. Tiene:

1. **ErrorBoundary**: Un componente especial de React que atrapa errores. Si algún componente hijo se rompe (crash), en vez de dejar la pantalla en blanco, muestra un mensaje bonito que dice "Algo salió mal" con botones para recargar o reintentar. Esto se implementa como una clase de React (no un hook) porque React solo soporta error boundaries como clases.

2. **AuthProvider**: Envuelve toda la app para que cualquier componente pueda saber quién está logueado, sin tener que pasar esa información manualmente componente por componente.

3. **AppInner**: La lógica real. Usa un `estado` llamado `view` para saber qué pantalla mostrar:
   - Si no hay usuario logueado → muestra `AuthPages` (login/registro)
   - Si `view === 'dashboard'` → muestra el `Dashboard`
   - Si `view === 'lesson'` → muestra la `LessonView`
   - Si `view === 'sheets'` → muestra el `SheetBank`
   - Si `view === 'profile'` → muestra el `ProfilePage`
   - El `AIChat` (el botoncito flotante de Saxi) siempre está visible.

No hay un sistema de rutas (como React Router). La navegación se maneja con estado local: `setView('lesson')` cambia la pantalla. Esto simplifica el proyecto porque no necesitas una librería extra.

### Sistema de autenticación: `AuthContext.jsx` y `AuthPages.jsx`

**AuthContext.jsx** es el "cerebro" de la autenticación. Crea un contexto de React que guarda al usuario actual y ofrece tres funciones: `login`, `register`, y `logout`.

Cuando la app se carga por primera vez, revisa si hay un token guardado en localStorage. Si lo hay, le pregunta al backend `/auth/me` para verificar que el token sigue siendo válido y recuperar los datos del usuario. Si el token ya no sirve, lo borra.

Las funciones `login` y `register` llaman a la API, y si todo sale bien, guardan el token en localStorage y actualizan el estado del usuario. `logout` simplemente borra todo de localStorage y pone el usuario en `null`, lo que hace que la app muestre la pantalla de login.

**AuthPages.jsx** es la pantalla de inicio de sesión y registro. Tiene:
- Dos pestañas: "Iniciar Sesión" y "Registrarse"
- Validación básica (campos vacíos, formato de email)
- Un botón "Entrar como Demo" que crea o usa un usuario de prueba (`demo@saxo.edu` / `demo123`)
- Mensajes de error y toasts de éxito con animaciones

### El Dashboard: `Dashboard.jsx`

Es la pantalla principal después del login. Muestra:
- Un saludo personalizado con el nombre del usuario
- Una barra de progreso general (X de Y lecciones completadas)
- Las lecciones organizadas por nivel (Principiante, Intermedio, Avanzado)
- Cada tarjeta de lección muestra un icono, título, subtítulo, y un check verde si ya está completada
- Al hacer clic en una lección, la abre y si es la primera vez, marca su progreso como "en progreso"
- Un acceso al Banco de Partituras al final

Las lecciones se cargan del backend con `fetch` a `/lessons/`. Se agrupan por nivel (`beginner`, `intermediate`, `advanced`) y se muestran en tarjetas ordenadas por `order_index`.

### Vista de Lección: `LessonView.jsx`

Este es el componente más complejo de toda la aplicación. Cuando abres una lección, pide al backend su contenido completo por slug (ejemplo: `/lessons/anatomia-del-saxofon`) y muestra 5 pestañas:

**Pestaña Teoría**: Renderiza el contenido teórico. El contenido viene del backend como un array JSON de "bloques", y cada bloque tiene un tipo `t`:
- `h1` → título grande
- `h2` → subtítulo
- `p` → párrafo de texto
- `image` → una imagen (puede ser un SVG predefinido, una imagen subida por admin, o una foto de Unsplash)
- `tip` → un recuadro destacado con un consejo
- `steps` → una lista numerada de pasos
- `parts` → tarjetas con nombre y descripción (para las partes del saxofón, errores comunes, etc.)

**Pestaña Práctica**: Muestra los pasos de práctica como elementos expandibles. Cada paso tiene un tipo:
- `theory` / `info` → solo texto con un botón "Entendido"
- `exercise` → puede tener temporizador y botón "Completado"
- `fingering` → muestra el diagrama de digitación SVG (componente `FingeringDiagram`)
- `quiz_abc` → pregunta de selección múltiple
- `scale_detect` → activa la grabación de audio para que toques las notas indicadas
- `both` → combina digitación con texto

Hay una barra de progreso que muestra cuántos pasos llevas completados.

**Pestaña Consejos**: Lista de tips con iconos dorados.

**Pestaña Repaso**: Sistema de preguntas que usa la IA. Tiene tres tipos de tarjetas:
- `open` → pregunta abierta donde escribes tu respuesta y la IA la evalúa
- `flashcard` → pregunta que al darle "Revelar" consulta a la IA para la respuesta
- `quiz_abc` → selección múltiple con respuesta correcta predefinida

**Pestaña Grabación**: El componente `AudioFeedback` que permite grabar tu interpretación.

La vista también incluye el afinador y metrónomo en modo compacto en la parte superior, y un botón de edición si eres administrador.

### El Afinador: `Tuner.jsx`

Detecta qué nota estás tocando en tiempo real usando el micrófono del navegador.

Técnicamente funciona así:
1. Pide permiso de micrófono con `navigator.mediaDevices.getUserMedia`
2. Crea un `AudioContext` y un `AnalyserNode` (parte de la Web Audio API)
3. Cada frame (60 veces por segundo), lee la forma de onda del audio con `getFloatTimeDomainData`
4. Aplica el **algoritmo de autocorrelación** para encontrar la frecuencia fundamental. Este algoritmo compara la señal consigo misma desplazada: cuando el desplazamiento coincide con un período completo de la onda, hay un pico de correlación, y la distancia entre picos da la frecuencia.
5. Convierte la frecuencia a nota musical: calcula cuántos semitonos hay desde La 440Hz usando la fórmula `12 * log2(freq/440)`, redondea al semitono más cercano, y la diferencia en centésimas es la desviación (cents).
6. Muestra la nota, la octava, y una barra de afinación que va de -50 a +50 cents.

Tiene una funcionalidad de "congelamiento": cuando dejas de tocar, en vez de mostrar "--", mantiene la última nota detectada con un indicador de copo de nieve (❄), para que puedas ver qué nota fue.

El afinador tiene dos modos: compacto (una línea, para la barra superior de la lección) y completo (con más detalles y consejos de ajuste).

### El Metrónomo: `Metronome.jsx`

Genera clics rítmicos a la velocidad indicada. Funciona con la Web Audio API:

1. Crea un `AudioContext`
2. Usa un `OscillatorNode` que genera un tono corto (1400 Hz para el primer tiempo, 880 Hz para los demás)
3. Programa los clics con anticipación usando `scheduleAhead`: en vez de crear un clic cuando toca, lo programa 100ms antes para que sea preciso
4. Un `setInterval` de 25ms revisa constantemente si hay clics por programar

Características:
- Slider de 30 a 220 BPM
- Botones de preset (50, 60, 72, 80, 96, 120)
- Compases: 2/4, 3/4, 4/4, 6/8
- Indicadores visuales de beat (circulitos que se iluminan)
- Función TAP: toca el botón varias veces y calcula el BPM según el ritmo de tus golpes
- Nombre italiano del tempo (Largo, Adagio, Moderato, Allegro, etc.)

### Grabación y Retroalimentación: `AudioFeedback.jsx`

Este componente permite grabar tu interpretación con el micrófono y enviarla al backend para análisis.

El flujo completo:
1. **IDLE**: Muestra instrucciones y un botón rojo "COMENZAR GRABACIÓN"
2. **PERMISSION**: Pide permiso de micrófono
3. **COUNTDOWN**: Cuenta 3 segundos para que te prepares
4. **RECORDING**: Graba con `MediaRecorder`. Muestra un medidor de volumen (barrita que sube y baja), indicador de "sonido detectado" o "no se detecta sonido", y barra de tiempo. Máximo 30 segundos.
5. **ANALYZING**: Envía el audio al backend como FormData (archivo + contexto de la lección)
6. **RESULT**: Muestra lo que el backend devolvió:
   - Indicador de afinación (muy centrada, estable, ligeramente alta/baja, etc.)
   - Notas detectadas (como badges dorados)
   - Si el ejercicio tenía notas esperadas, muestra cuáles acertaste (verde) y cuáles no (rojo)
   - Comentario narrativo de "Saxi" (la IA)

El audio se graba en formato WebM (Opus) y se envía como `FormData` al endpoint `/audio/analyze`.

### Diagramas de Digitación: `FingeringDiagram.jsx`

Un componente SVG que dibuja un diagrama esquemático del saxofón con todas las llaves, mostrando cuáles están presionadas para una nota específica.

Tiene un diccionario completo de digitaciones desde Sib3 (la nota más grave) hasta Do6 (agudo), incluyendo nombres enarmónicos (por ejemplo, Do# y Reb son la misma nota). Cada nota se define como un objeto con booleanos para cada llave: `oct`, `l1`, `l2`, `l3`, `r1`, `r2`, `r3`, `bis`, `g_sh`, etc.

El diagrama SVG muestra:
- El cuerpo del saxofón como un rectángulo
- Perlas grandes para las llaves principales (L1, L2, L3, R1, R2, R3)
- Perlas pequeñas para las llaves auxiliares (Sol#, Si grave, etc.)
- Pastillas ("pills") para las llaves laterales
- Las llaves presionadas se iluminan en dorado; las levantadas se ven oscuras
- Una leyenda al pie

### Imágenes de Lección: `LessonImage.jsx`

Un componente inteligente que decide cómo mostrar una imagen según su ID:

1. **Imagen subida por admin**: Si el ID parece un UUID con extensión (como `a3f4b1c2d5e6...jpg`), la carga desde el backend con autenticación
2. **SVG predefinido**: Si el ID coincide con un nombre conocido (como `sax_diagram`, `breathing_diagram`, `embouchure_diagram`), renderiza un componente SVG hecho a mano que está definido en el mismo archivo
3. **Fallback a Unsplash**: Si no es ninguno de los anteriores, busca una imagen en Unsplash usando el ID como query de búsqueda

Los SVGs predefinidos incluyen: diagrama del saxofón, pentagrama con notas, diagrama de respiración diafragmática, diagrama de embocadura, árbol de valores rítmicos, y display del afinador.

### Chat con IA: `AIChat.jsx`

Un botoncito flotante en la esquina inferior derecha que, al hacer clic, abre una ventanita de chat con "Saxi".

Funciona así:
- Envía el mensaje del usuario a `/assistant/chat` con un `session_id` para mantener el contexto de la conversación
- El backend guarda los últimos 8 mensajes de la sesión y los envía todos al modelo de IA, para que "recuerde" la conversación
- También envía el `lesson_context` (si el usuario tiene una lección abierta) para que Saxi pueda responder en contexto

### Banco de Partituras: `SheetBank.jsx`

Una galería de partituras filtrable por género (Jazz, Blues, Clásico, Bossa Nova, etc.). Cada partitura muestra: título, compositor, año, tonalidad, duración, descripción y un badge de género con color.

Al hacer clic en una partitura, se abre una vista detallada con:
- Descripción completa
- Tips de interpretación
- Acordes
- El archivo de la partitura (PDF o imagen) cargado desde el backend con autenticación

Si eres administrador, puedes:
- Agregar nuevas partituras con archivo adjunto (PDF/imagen)
- Editar partituras existentes
- Eliminar partituras

### Perfil del usuario: `ProfilePage.jsx`

Muestra estadísticas del usuario:
- Avatar con la inicial del nombre
- Nombre, email, nivel, fecha de registro
- 3 tarjetas: lecciones completadas, en progreso, por empezar
- Barra de progreso total
- Tiempo total de práctica
- Lista de todas las lecciones con su estado (completada, en progreso, no iniciada)

### Estilos: `theme.js` y `animations.css`

No se usa CSS tradicional ni frameworks como Tailwind. Los estilos están directamente en el JSX como objetos de JavaScript (`style={{ color: 'red' }}`).

`theme.js` define los "tokens de diseño":
- Colores: fondo oscuro (#070712), dorado (#c8922a), verde, rojo, etc.
- Fuentes: Playfair Display (serif elegante), Georgia (cuerpo), Courier New (monoespaciado)

`animations.css` define las animaciones CSS: aparición con fade, flotación del saxofón, brillos ambientales, etc.

### Servicio API: `api.js`

Este archivo centraliza TODAS las llamadas al backend. Define una función `request()` que:
1. Agrega el token de autenticación automáticamente a cada petición
2. Agrega `Content-Type: application/json`
3. Si la respuesta no es OK, extrae el mensaje de error del backend y lo lanza como excepción
4. Si no puede conectar al servidor, muestra un mensaje claro

Luego exporta servicios organizados por recurso:
- `authService`: login, register, getMe
- `lessonsService`: getAll, getBySlug
- `progressService`: getAll, getSummary, update
- `assistantService`: chat
- `audioService`: analyze (este usa FormData en vez de JSON porque envía un archivo de audio)
- `sheetsService`: getAll, create, update, delete

### Hook de Progreso: `useProgress.js`

Un hook personalizado que centraliza la lógica de progreso del usuario. Carga el progreso de todas las lecciones y el resumen al montar el componente, y ofrece funciones para obtener el estado de una lección (`getStatus`) o actualizarlo (`update`).

---

## EL BACKEND — ARCHIVO POR ARCHIVO

### Punto de entrada: `main.py`

Crea la aplicación FastAPI, configura CORS para permitir conexiones desde cualquier origen, y registra todos los routers (módulos de la API). También crea las tablas en la base de datos si no existen (`Base.metadata.create_all`).

Tiene dos endpoints básicos:
- `GET /` → responde con el nombre y versión de la API
- `GET /health` → responde `{"status": "ok"}` (para verificar que el servidor está vivo)

### Configuración: `config.py`

Lee variables de entorno de un archivo `.env`. Los valores configurables son:
- `DATABASE_URL`: URL de conexión a PostgreSQL
- `SECRET_KEY`: clave para firmar los tokens JWT
- `ALGORITHM`: algoritmo de JWT (HS256)
- `ACCESS_TOKEN_EXPIRE_MINUTES`: cuánto dura el token (10080 min = 7 días)
- `OLLAMA_URL`: URL del servicio de IA (puede ser Groq o Ollama local)
- `OLLAMA_MODEL`: qué modelo usar (por defecto `llama3.2:3b`)
- `GROQ_API_KEY`: la clave de API si usas Groq

### Base de datos: `database.py`

Configura SQLAlchemy:
- Crea el "motor" de conexión a PostgreSQL
- Crea la fábrica de sesiones (`SessionLocal`)
- Define `Base` (la clase madre de todos los modelos)
- Define `get_db()`: una función generadora que crea una sesión de base de datos para cada petición y la cierra al terminar

### Seguridad: `security.py`

Cuatro funciones esenciales:
- `hash_password`: toma una contraseña en texto plano y la convierte en un hash bcrypt (irreversible)
- `verify_password`: compara una contraseña en texto plano con un hash guardado
- `create_access_token`: crea un token JWT con el ID del usuario y una fecha de expiración
- `decode_token`: decodifica un token JWT y devuelve los datos (o None si es inválido)

### Los Modelos (la estructura de la base de datos)

Cada archivo en `models/` define una tabla de la base de datos:

**User (`user.py`):** La tabla `users` con: id, name, email, hashed_password, level (beginner/intermediate/advanced), role (student/admin), is_active, created_at. Tiene relaciones con progress, recordings y chat_history.

**Lesson (`lesson.py`):** La tabla `lessons` con: id, title, slug, description, subtitle, icon, ai_context, content (JSON), practice (JSON), tips (JSON), review_questions (JSON), level, category, order_index, duration_minutes, is_published. Los campos JSON guardan toda la estructura de contenido de la lección directamente en la base de datos.

**Progress (`progress.py`):** La tabla `progress` que registra el avance de cada usuario en cada lección: user_id, lesson_id, status (not_started/in_progress/completed), score, attempts, time_spent_minutes, completed_at, last_accessed.

**ChatMessage (`chat.py`):** La tabla `chat_messages` que guarda el historial de conversaciones con Saxi: user_id, role (user/assistant), content, session_id, created_at.

**Recording (`recording.py`):** La tabla `recordings` que guarda los análisis de audio: user_id, lesson_id, duration_seconds, tuning_cents, detected_tempo, analysis_result (JSON), feedback (texto).

**Sheet (`sheet.py`):** La tabla `sheets` para las partituras: title, composer, year, genre, key_written, duration, description, tips, chords, difficulty, color, file_path, file_type, file_original_name, lesson_id.

### Los Routers (los endpoints de la API)

**auth.py — Autenticación:**
- `POST /auth/register`: Recibe nombre, email, contraseña y nivel. Verifica que el email no exista, hashea la contraseña, crea el usuario, genera un token JWT y lo devuelve.
- `POST /auth/login`: Recibe email y contraseña. Busca el usuario, verifica la contraseña contra el hash guardado, genera un token y lo devuelve.
- `GET /auth/me`: Requiere token. Decodifica el token, busca el usuario en la BD y devuelve sus datos.

La función `get_current_user` es un "dependencia" de FastAPI: se inyecta automáticamente en cualquier endpoint que la necesite, extrae el token del header `Authorization: Bearer <token>`, lo decodifica, y busca al usuario.

**lessons.py — Lecciones:**
- `GET /lessons/`: Lista todas las lecciones publicadas, opcionalmente filtradas por nivel. Requiere autenticación.
- `GET /lessons/{slug}`: Devuelve una lección completa con todo su contenido JSON. Admin puede ver las no publicadas.
- `PUT /lessons/{slug}`: Actualiza una lección. Solo admin.
- `POST /lessons/upload-image`: Sube una imagen para usar en el contenido de una lección. Solo admin. Genera un nombre UUID único.
- `GET /lessons/image/{image_id}`: Sirve una imagen subida.

**progress.py — Progreso:**
- `GET /progress/`: Devuelve todo el progreso del usuario actual.
- `GET /progress/summary`: Devuelve un resumen: total de lecciones, completadas, en progreso, porcentaje, tiempo total.
- `POST /progress/update`: Actualiza el estado de una lección para el usuario actual. Si es la primera vez, crea el registro. Incrementa los intentos. Si el status es "completed" y no tenía fecha de completado, la pone.

**assistant.py — Asistente IA:**
- `POST /assistant/chat`: Recibe un mensaje, un session_id opcional y el contexto de la lección. Busca los últimos 8 mensajes de la sesión para dar contexto al modelo, llama al servicio de IA, guarda tanto el mensaje del usuario como la respuesta en la BD, y devuelve la respuesta.

**audio.py — Análisis de Audio:**
- `POST /audio/analyze`: Recibe un archivo de audio (FormData), lo guarda temporalmente, llama al servicio de análisis, luego genera retroalimentación con IA, guarda el resultado en la BD como un Recording, y devuelve tanto el análisis técnico como el feedback narrativo.

**sheets.py — Partituras:**
- `GET /sheets/`: Lista partituras publicadas.
- `POST /sheets/upload`: Crea una partitura con archivo adjunto. Solo admin.
- `PUT /sheets/{id}/upload`: Actualiza una partitura y opcionalmente reemplaza su archivo. Solo admin.
- `DELETE /sheets/{id}`: Elimina una partitura y su archivo del disco. Solo admin.
- `GET /sheets/{id}/file`: Sirve el archivo (PDF o imagen) de una partitura.

### Servicio de IA: `ai_assistant.py`

El "cerebro" de Saxi. Contiene:

1. **SYSTEM_PROMPT**: Un prompt gigante y muy detallado que le dice al modelo de IA cómo comportarse. Incluye:
   - Personalidad: cercano, motivador, tutea al estudiante, usa emojis con moderación
   - Contenido de las 11 lecciones resumido para que la IA pueda responder preguntas sin inventar
   - Tabla completa de digitaciones para que responda correctamente
   - Información de transposición (el saxofón alto suena una sexta mayor más grave)
   - Reglas estrictas: no inventar digitaciones, no mencionar libros, redirigir si preguntan cosas que no son de saxofón

2. **Dos modos de comunicación**: Si la URL de configuración contiene "groq.com", usa la API de Groq (con API key y formato OpenAI). Si no, asume que es un servidor Ollama local (diferente formato de request/response).

3. **Manejo de errores**: Si no puede conectar, devuelve un mensaje amigable en vez de un error técnico.

### Servicio de Audio: `audio_analysis.py`

El módulo más técnico. Analiza grabaciones de saxofón y genera retroalimentación.

**Análisis técnico (`analyze_audio`)**:
1. Carga el audio con librosa. Si el formato no es compatible (WebM), intenta convertirlo con ffmpeg.
2. Usa el algoritmo `pyin` de librosa para detectar la frecuencia fundamental en cada frame de audio.
3. Para cada frame con frecuencia detectada, calcula la nota musical y la desviación en cents.
4. **Consolidación**: Agrupa frames consecutivos de la misma nota y solo cuenta notas que duran más de 150ms (para filtrar ruido y transiciones).
5. Calcula: promedio de cents, calidad de afinación, tempo estimado, y si hay notas esperadas, compara cuáles acertó.

**Retroalimentación narrativa (`generate_feedback`)**:
1. Construye un "informe interno" con los datos del análisis (notas detectadas, afinación, comparación).
2. Envía este informe a la IA con un prompt específico que le dice:
   - NO mencionar números crudos (cents, porcentajes, BPM)
   - Hablar de forma humana y conversacional
   - Conectar el comentario con el tema de la lección
   - Si había notas esperadas, decir cuáles acertó y cuáles no
3. Si la IA no está disponible, usa un fallback con frases predefinidas basadas en los datos.

### Script de Seed: `seed.py`

Contiene las 11 lecciones completas con todo su contenido en formato JSON:
1. Anatomía del Saxofón
2. Postura, Respiración y Embocadura
3. El Pentagrama y las Notas
4. Primeras Notas (Sol, La, Si)
5. Escalas Mayores (Do Mayor)
6. Entrenamiento Rítmico
7. Los Tres Registros
8. Afinación y Oído
9. Sobreagudos (Intermedio)
10. Escalas Pentatónicas y Blues (Intermedio)
11. Jazz y Blues: Primeros Pasos (Intermedio)

También contiene 11 partituras de ejemplo (Autumn Leaves, All of Me, C Jam Blues, etc.).

---

## PREGUNTAS FRECUENTES QUE TE PUEDEN HACER

### Sobre la IA

**"¿Cómo implementaste la IA en el proyecto?"**

La IA se implementó como un servicio externo al que el backend se conecta por HTTP. Usamos un modelo de lenguaje (LLaMA 3.2 de 3 mil millones de parámetros) a través de Groq, que es un servicio en la nube con una API compatible con el formato de OpenAI. El backend envía los mensajes del usuario junto con un "system prompt" muy detallado que contiene toda la información de las lecciones y las digitaciones, y el modelo responde en base a eso. La IA se usa en tres lugares: el chat con Saxi, la evaluación de respuestas de repaso, y la retroalimentación de audio.

**"¿La IA se entrena con datos de tu aplicación?"**

No. No hay entrenamiento. El modelo ya viene pre-entrenado. Lo que hacemos es darle un "prompt de sistema" muy largo que le dice quién es (Saxi), cómo debe comportarse, y qué sabe sobre saxofón. Es como darle un guion antes de actuar. Cada vez que alguien le habla, el modelo recibe ese guion más los últimos 8 mensajes de la conversación, y genera una respuesta.

**"¿Qué pasa si la IA no está disponible?"**

El sistema tiene un fallback (respaldo). Si no puede conectarse al servicio de IA, el módulo de audio genera retroalimentación con frases predefinidas basadas en los datos del análisis (cuántas notas detectó, si la afinación estaba alta o baja, etc.). No es tan personalizado como la IA, pero funciona.

**"¿Por qué Groq y no OpenAI o ChatGPT?"**

Groq ofrece un tier gratuito suficiente para un proyecto académico, tiene latencia muy baja (responde rápido), y permite usar modelos open-source como LLaMA. También se puede cambiar a Ollama para correr el modelo localmente sin internet.

### Sobre la detección de audio

**"¿Cómo detecta la aplicación qué nota está tocando el usuario?"**

Hay dos niveles de detección. En el frontend (el afinador en tiempo real), usamos el algoritmo de autocorrelación sobre los datos crudos del micrófono captados con la Web Audio API. Este algoritmo compara la señal de audio consigo misma desplazada para encontrar el período de la onda, y de ahí saca la frecuencia. En el backend (cuando grabas y envías audio), usamos la librería librosa con el algoritmo pyin, que es más preciso porque analiza todo el audio de una vez, no en tiempo real.

**"¿Cómo convierte una frecuencia en una nota musical?"**

Usa una fórmula matemática basada en que La4 = 440Hz. Calcula cuántos semitonos hay entre la frecuencia detectada y 440Hz usando un logaritmo base 2, y luego mapea ese número a una nota de la escala cromática. La diferencia entre el semitono redondeado y el valor exacto da los cents de desviación.

**"¿Y la grabación? ¿Cómo se envía al servidor?"**

El navegador graba con la API `MediaRecorder` en formato WebM. Los datos se acumulan en chunks. Cuando el usuario detiene la grabación, se crea un `Blob` con esos chunks, se empaqueta en un `FormData` junto con metadatos (ID de lección, contexto del ejercicio, notas esperadas), y se envía con `fetch` al endpoint `/audio/analyze` del backend.

### Sobre la arquitectura

**"¿Por qué separaste frontend y backend?"**

Porque son tecnologías diferentes (JavaScript vs Python) con responsabilidades diferentes. El frontend se encarga solo de mostrar la interfaz y capturar las acciones del usuario. El backend se encarga del procesamiento pesado (análisis de audio, IA, base de datos). Esta separación permite que cada parte escale independientemente y que el frontend pueda ser reemplazado (por ejemplo, por una app móvil) sin tocar el backend.

**"¿Cómo se comunican?"**

A través de una API REST sobre HTTP. El frontend hace peticiones `fetch` a URLs como `http://localhost:8000/lessons/` y el backend responde con datos en formato JSON. Para la autenticación, cada petición lleva un token JWT en el header `Authorization`.

**"¿Por qué PostgreSQL y no MySQL o MongoDB?"**

PostgreSQL es más robusto para datos estructurados con relaciones (usuarios → progreso → lecciones), tiene mejor soporte para campos JSON nativos (que usamos para el contenido de las lecciones), y es el estándar en aplicaciones Python con SQLAlchemy.

**"¿Qué es Vite y por qué lo usas?"**

Vite es el "empaquetador" del frontend. En desarrollo, sirve los archivos con recarga en vivo (cambias el código y la página se actualiza sola). En producción, compila todo en archivos estáticos optimizados. Es mucho más rápido que alternativas como Webpack.

### Sobre la seguridad

**"¿Las contraseñas están seguras?"**

Sí. Las contraseñas nunca se guardan en texto plano. Se hashean con bcrypt antes de guardarse en la base de datos. Bcrypt es un algoritmo específicamente diseñado para contraseñas: es lento a propósito (para dificultar ataques de fuerza bruta) e incluye un "salt" aleatorio que hace que dos usuarios con la misma contraseña tengan hashes diferentes.

**"¿Cómo funciona la autenticación?"**

Cuando el usuario inicia sesión, el backend verifica sus credenciales y le devuelve un token JWT firmado con una clave secreta. Este token contiene el ID del usuario y una fecha de expiración (7 días). El frontend guarda este token en localStorage y lo envía en cada petición. El backend lo decodifica para saber quién es el usuario. Si el token expira o es manipulado, la petición se rechaza con error 401.

**"¿Qué es CORS y por qué es necesario?"**

CORS es una política de seguridad de los navegadores que impide que una página web haga peticiones a un dominio diferente al suyo. Como el frontend corre en el puerto 5173 y el backend en el 8000, son dominios diferentes. Sin CORS, el navegador bloquearía las peticiones. La configuración `allow_origins=["*"]` permite conexiones desde cualquier origen, lo cual es apropiado para desarrollo pero debería restringirse en producción.

### Sobre el panel de administrador

**"¿Cómo funciona el sistema de roles?"**

Hay dos roles: `student` y `admin`. Los endpoints que solo el admin puede usar tienen una función `_require_admin` que verifica el rol del usuario actual. Si no es admin, devuelve error 403 (Prohibido). El admin puede editar lecciones, subir imágenes, gestionar partituras, y ver todas las lecciones (incluso las no publicadas).

**"¿Cómo edita el admin el contenido de las lecciones?"**

El componente `LessonEditor` (solo visible para admins) permite editar los campos JSON de cada lección directamente. El admin puede modificar el contenido teórico, los pasos de práctica, los consejos y las preguntas de repaso. Los cambios se envían al backend con `PUT /lessons/{slug}` y se guardan en la base de datos.

### Sobre el progreso

**"¿Cómo se guarda el progreso del usuario?"**

Cada vez que un usuario abre una lección por primera vez, se crea un registro de progreso con estado "in_progress". Dentro de la lección, cada paso de práctica completado actualiza un estado local (que no se envía al servidor individualmente). Cuando el usuario completa todos los pasos, aparece un botón "Completar" que envía una actualización al backend cambiando el estado a "completed" con score de 100. El backend registra la fecha de completado, los intentos, y el tiempo.

### Sobre el proyecto en general

**"¿Cuántas lecciones tiene y cómo están organizadas?"**

11 lecciones: 8 de nivel principiante y 3 de nivel intermedio. Van en orden cronológico sin etiquetas de dificultad visibles al usuario. Cubren desde la anatomía del instrumento hasta improvisación en jazz, pasando por lectura musical, digitaciones, escalas, ritmo, registros, y afinación.

**"¿Qué tecnologías usaste y por qué?"**

Frontend: React 18 con Vite (interfaz rápida y moderna), Web Audio API (audio en tiempo real), estilos inline en JS (sin dependencias CSS externas). Backend: FastAPI con Python (API rápida y documentada automáticamente), SQLAlchemy + PostgreSQL (persistencia robusta), librosa (análisis de audio musical). IA: Groq con LLaMA 3.2 (asistente conversacional gratuito y rápido).

**"¿Qué herramientas externas auxiliares tiene?"**

Afinador cromático, metrónomo con tap tempo, y banco de partituras con visor de PDF/imagen. Todos están integrados directamente en la interfaz de las lecciones.

**"¿Cómo desplegaron esto?"**

En desarrollo se corre localmente: `npm run dev` para el frontend en el puerto 5173, y `uvicorn main:app --reload` para el backend en el 8000. Para producción, el frontend se puede desplegar en Netlify o Vercel (genera archivos estáticos), y el backend en Railway o cualquier servicio que soporte Python + PostgreSQL.

---

## FLUJOS COMPLETOS: PASO A PASO

### Flujo de Login

1. Usuario escribe email y contraseña, hace clic en "ENTRAR"
2. `AuthPages` llama `login(email, password)` del contexto
3. El contexto llama `authService.login()` que hace `POST /auth/login` con los datos
4. El backend busca el usuario por email, verifica la contraseña con bcrypt
5. Si es correcto, genera un token JWT con el ID del usuario, lo devuelve junto con los datos del usuario
6. El frontend guarda el token en localStorage y actualiza el estado del contexto
7. `App.jsx` detecta que ahora hay un `user` y muestra el Dashboard en vez de la pantalla de login

### Flujo de Lección

1. Usuario hace clic en una tarjeta de lección en el Dashboard
2. `Dashboard` llama `setLesson(lesson)` y `setView('lesson')`
3. `LessonView` se monta y hace `GET /lessons/{slug}` para obtener el contenido completo
4. Renderiza las 5 pestañas con el contenido JSON

### Flujo de Grabación de Audio

1. Usuario va a la pestaña "Grabación" o a un paso "scale_detect"
2. Hace clic en "COMENZAR GRABACIÓN"
3. El navegador pide permiso de micrófono
4. Cuenta regresiva de 3 segundos
5. `MediaRecorder` empieza a grabar. Se muestra medidor de volumen y barra de tiempo.
6. Usuario toca su saxofón durante máximo 30 segundos
7. Hace clic en "DETENER Y ANALIZAR"
8. Se crea un Blob con el audio, se empaqueta en FormData con contexto
9. `POST /audio/analyze` al backend
10. Backend guarda el archivo temporal, lo carga con librosa
11. Si es WebM, lo convierte a WAV con ffmpeg primero
12. Ejecuta `pyin` para detectar frecuencias frame por frame
13. Consolida los frames en notas estables (>150ms)
14. Calcula afinación promedio, notas detectadas, comparación con esperadas
15. Envía los datos a Groq/Ollama con un prompt narrativo
16. La IA genera un comentario personalizado
17. Se guarda todo en la tabla `recordings`
18. El frontend recibe el resultado y muestra: indicador de afinación, notas detectadas, comparación, y comentario de Saxi

### Flujo del Chat con Saxi

1. Usuario abre el chat flotante, escribe "¿Cómo pongo la caña?"
2. `AIChat` envía `POST /assistant/chat` con: mensaje, session_id, lesson_context
3. Backend busca los últimos 8 mensajes de esa sesión en la BD
4. Construye el array de mensajes: [system_prompt, ...historial, mensaje_nuevo]
5. Envía todo a Groq/Ollama
6. El modelo genera una respuesta basándose en el system prompt (que contiene toda la info de las lecciones)
7. Se guardan tanto el mensaje del usuario como la respuesta en `chat_messages`
8. El frontend muestra la respuesta en la ventanita de chat

---

## DATOS IMPORTANTES PARA RECORDAR

- El proyecto tiene aproximadamente 4,500 líneas de código entre frontend y backend
- La base de datos tiene 6 tablas: users, lessons, progress, chat_messages, recordings, sheets
- La API tiene alrededor de 20 endpoints distribuidos en 6 routers
- El contenido de las lecciones se guarda como JSON dentro de la base de datos, no como archivos separados
- El system prompt de la IA tiene más de 3,000 palabras con información detallada de todas las lecciones
- El afinador usa autocorrelación en el frontend y pyin (librosa) en el backend
- Las contraseñas se hashean con bcrypt (nunca en texto plano)
- Los tokens JWT expiran a los 7 días
- El frontend no usa ninguna librería de UI ni framework CSS (todo inline en JS)
- El proyecto sigue metodología PMI/PMBOK 7ma edición para la documentación académica
