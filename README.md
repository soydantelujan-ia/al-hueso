# Al hueso — Debate sin vueltas

Aplicación de juego social de debate para mesa, juntadas y previas (inspirada en *Biri Biri*), diseñada en español rioplatense con mecánicas rápidas de votación con pulgares (`👍` / `👎`), sorteo de oradores, *Abogado del Diablo*, edición y creación de mazos, y efectos de sonido optimizados para parlantes de celular.

## Estructura del Proyecto

- [`AGENTS.md`](AGENTS.md) — Reglas del proyecto y guía de trabajo.
- [`TODO.md`](TODO.md) — Checklist vivo de tareas pendientes y completadas.
- [`contexto/`](contexto/) — Documentación completa extraída del diseño original (chat, 134 preguntas, especificación funcional y arquitectura).
- [`deploy/`](deploy/) — Guías y configuraciones de despliegue separadas para:
  - [`deploy/webapp/`](deploy/webapp/) — Versión Web (GitHub + Vercel + endpoint de mazos).
  - [`deploy/android-offline/`](deploy/android-offline/) — Versión Android APK (uso 100% offline + sincronización de mazos desde Vercel).
