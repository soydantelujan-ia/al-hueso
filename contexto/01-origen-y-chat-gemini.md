# 01 — Origen y Evolución en el Chat de Gemini

- **Fuente:** Chat compartido de Gemini (`https://share.gemini.google/ojQhuRbH5igC` / `https://gemini.google.com/share/9fe58190de83c83d05892148e2b3a130`)
- **Título original del chat:** *"Conociendo el juego Biri Biri"* (28–29 de noviembre de 2026)
- **Producto resultante:** **Al hueso** (*Debate sin vueltas*)

---

## Resumen Cronológico de Decisiones

1. **Inspiración inicial (*Biri Biri*):**
   - Juego de mesa social donde se lee una afirmación y cada jugador toma postura rápida con la mano (**pulgar arriba 👍** = a favor / **pulgar abajo 👎** = en contra) antes de argumentar.
2. **Primera versión (90 cartas):**
   - Se propuso una app web con 4 mazos combinables: *Clásico* (25), *Amor* (22), *Amigos* (21) y *Picante* (22).
   - El usuario revisó todas las preguntas y pidió hacerlas más **debatibles, profundas y polémicas**, evitando preguntas "medias tontas o muy niñas".
3. **Curaduría y expansión a 134 cartas:**
   - **Mazo Clásico (38):** Se conservaron 18 preguntas originales (números 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 20, 22, 23, 24, 25) y se sumaron **20 preguntas filosóficas / existenciales** orientadas a conocer gustos, pensamientos profundos y valores de los jugadores.
   - **Expansión Amor (32):** Se conservaron las 22 originales y se sumaron 10 más polémicas (reescribiendo las #2, #3 y #5 para que fueran claras y fáciles de votar con el pulgar).
   - **Expansión Amigos (32):** Se conservaron las 21 originales, se sumaron 10 más polémicas (suavizando la #7 para quitar vocabulario vulgar) y se agregó la #32 sobre pasar de muy buenos amigos a pareja.
   - **Expansión Picante (32):** Se conservaron las 22 originales y se sumaron 10 más polémicas.
4. **Identidad y Nombre:**
   - Se eligió tono **rioplatense** y el nombre **"Al hueso"** (*Debate sin vueltas*), ícono `🦴`.
5. **Mejoras funcionales iterativas:**
   - Optimización visual para **celular** (pantalla completa, botones grandes táctiles).
   - Registro opcional de **jugadores de la mesa**, sorteo de **Quién arranca**, botón **Abogado del Diablo** (cuando todos votan igual) y marcador **+1 punto**.
   - **Edición inline (`✏️`)** de cualquier pregunta y posibilidad de moverla de categoría.
   - **Creación de nuevas categorías (`+ Nueva categoría`)** con ícono, nombre y color, más **Restaurar cartas originales**.
   - Persistencia en `localStorage` con fallback seguro.
6. **Audio potente para celular:**
   - Se agregó un sintetizador **Web Audio API** con `DynamicsCompressorNode` para maximizar volumen y claridad en parlantes de teléfonos sin depender de archivos MP3 externos, más un botón `🔊 Sonido ON / 🔇 Silencio`.

---

## Nota Técnica sobre el Prototipo de Gemini Canvas

El prototipo original vivía como un único `index.html` dentro de Gemini Canvas (renderizado en un `blob:` iframe en modo Preview). Al ser un enlace público de solo vista, no expone la pestaña de código fuente crudo, pero se extrajeron el 100% de las preguntas, textos, reglas, flujos de pantalla, paleta visual y arquitectura de audio para reconstruirlo de forma profesional, mantenible y escalable en este proyecto.
