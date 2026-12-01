# 03 — Especificación Funcional y Diseño UI/UX

## 1. Identidad Visual y Estética
- **Nombre:** **Al hueso**
- **Subtítulo:** *Debate sin vueltas*
- **Ícono:** `🦴`
- **Estética:** Juego de mesa cálido / papel artesanal sobre mesa de madera o crema:
  - Fondo cálido crema/beige (`#FAF3E8` / `#F5EBD9`).
  - Acentos en verde salvia (`#5F8D6B` / `#E9F3EC`) para estados activos y controles principales.
  - Tarjetas redondeadas (`border-radius: ~16px`), texto carbón oscuro de alto contraste y botones grandes optimizados para uso táctil en celular.
- **Header persistente:**
  - Marca (`🦴 Al hueso` + *Debate sin vueltas*)
  - Badge contador de cartas activas (`Mazo: 134`)
  - Botón toggle de audio (`🔊 Sonido ON` / `🔇 Silencio`)
  - Botón de **Pantalla completa** (Fullscreen API)

---

## 2. Pantalla 1: Configuración (Setup)

### PASO 1 • Elegí los mazos (*¿Qué temas entran a la mesa?*)
- Grid/lista de tarjetas seleccionables para cada mazo (activos por defecto con indicador `ACTIVO ✓`):
  - `🧠 Mazo Clásico` (38 preguntas)
  - `❤️ Expansión Amor` (32 preguntas)
  - `🤝 Expansión Amigos` (32 preguntas)
  - `🔥 Expansión Picante` (32 preguntas)
- **Regla de seguridad:** No permitir desmarcar el último mazo activo (siempre debe haber al menos 1 mazo seleccionado).
- **Botón `+ Nueva categoría`:** Abre modal *"Crear mazo personalizado"* con:
  - Selector de ícono (`🎯`, `⚽`, `💼`, `🎬`, `🎲`, `🧉`, `🌟`, etc.)
  - Nombre (ej: *Fútbol*, *Laburo*, *Anécdotas*)
  - Selector de color (*Verde Salvia*, *Terracota Suave*, *Ámbar / Mostaza*, *Coral Suave*, *Celeste Mate*, *Lavanda*)
  - Guardar mazo (queda disponible inmediatamente en la lista y en el selector de nuevas preguntas).
- **CTA Principal:** `¡Empezar a jugar! (X cartas) 🔥`

### PASO 2 • OPCIONAL (*Jugadores de la mesa*)
- Sección colapsable que muestra contador `Jugadores de la mesa (N)`.
- Input `Nombre del amigo/a...` + botón `+ Agregar`.
- Lista de jugadores con opción de eliminar y marcador de puntos (`+1` en partida).
- Ayuda contextual: *"Agregá nombres para sortear quién arranca hablando, Abogado del Diablo o sumar puntos."*

### PASO 3 • PERSONALIZACIÓN (*Sumar pregunta propia o gestionar cartas*)
- Sección colapsable para gestión de cartas:
  - Textarea: *Nueva afirmación para debatir*
  - Select: *Elegir mazo para la nueva pregunta* (incluye los 4 mazos oficiales y cualquier categoría personalizada creada)
  - Botón `+ Guardar pregunta`
  - Botón `Restaurar cartas originales` (con confirmación para no perder cambios por accidente)

---

## 3. Pantalla 2: Juego (Gameplay)

### Barra superior de partida
- `← Mazos` (vuelve a configuración)
- Progreso: `Carta X de Y`
- `🔀 Mezclar mazo` (reordena aleatoriamente el mazo activo en curso)

### Carta Central
- Etiqueta/pill de categoría arriba (ej. `🧠 Mazo Clásico`).
- Botón rápido `✏️` en la esquina superior derecha y botón `✏️ Editar pregunta` debajo del texto.
- Texto de la afirmación centrado, grande, en negrita y entre comillas.
- **Edición inline (`✏️`):** Permite modificar el texto de la carta actual y/o cambiarla de categoría. Se guarda en almacenamiento local inmediatamente.

### Herramientas de Ronda
1. **`⏱️ Cuenta regresiva (3-2-1 ¡Pulgares!)`:**
   - Ejecuta la secuencia visual y sonora: `3... 2... 1... ¡PULGARES YA!`
   - Todos los jugadores en la mesa levantan pulgar arriba (`👍` a favor) o pulgar abajo (`👎` en contra) al mismo tiempo.
2. **`🎲 Quién arranca`:**
   - Si hay jugadores cargados, realiza un sorteo estilo ruleta (visual + sonido) y destaca al jugador elegido para empezar a argumentar. Si no hay jugadores, sugiere un criterio rápido (ej. *"El que tenga el celular con menos batería"* o invita a cargar nombres).
3. **`😈 ¡Todos votaron igual! (Abogado del Diablo)`:**
   - Cuando toda la mesa vota el mismo pulgar, sortea a un jugador para que obligatoriamente defienda la postura contraria y active el debate.
4. **Marcador `+1 punto`:**
   - Permite asignar `+1` punto al jugador que dio el mejor argumento o defendió mejor el *Abogado del Diablo*.

### Navegación Inferior
- `← Anterior`
- `Siguiente carta →`

---

## 4. Diseño de Audio (Web Audio API Potente — Parámetros Originales)
Para que se escuche fuerte y claro en parlantes de celular sin depender de archivos `.mp3` externos (ideal también para el modo **offline**):
- **Compresor dinámico (`DynamicsCompressorNode`)** (`threshold: -16`, `knee: 12`, `ratio: 10`, `attack: 0.002`, `release: 0.15`) conectado a `masterGain (0.95)` -> `audioCtx.destination`.
- **Síntesis multi-oscilador:** Capas simultáneas `['triangle', 'sawtooth', 'sine']` con ligero detune (`+6` / `-5` cents) para dar presencia en parlantes pequeños.
- **Auto-unlock:** Desbloqueo automático de `AudioContext` en el primer toque del usuario en móvil.
- **Toggle persistente:** `🔊 Sonido ON / 🔇 Silencio` guardado en `localStorage` (al activar reproduce el chime `pointAwarded`).
- **Eventos sonoros exactos:**
  - `click`: `520Hz -> 340Hz` (`triangle + sine`, `0.055s`).
  - `countdownStep` (`3`, `2`, `1` cada `780ms`): `350Hz` / `440Hz` / `550Hz` con sub-octava (`baseFreq * 0.5`).
  - `thumbsGo`: bocina doble en `[660, 880, 1100]` (`0.16s` + `0.48s` a `0.14s`).
  - `cardSwipe`: ruido blanco filtrado (`bandpass 1100Hz -> 3400Hz`, `Q: 1.6`, `0.095s`) — 1 roce al pasar carta, 3 roces al mezclar.
  - `rouletteTick` + `rouletteWinner`: ticks `480 + (step % 6) * 45` cada `85ms` (12 pasos) + remate `[587.33, 880]` -> `[783.99, 1174.66]`.
  - `pointAwarded`: doble campanita `[587.33, 1174.66]` -> `[880, 1760]`.
