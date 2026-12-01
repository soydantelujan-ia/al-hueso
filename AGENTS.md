# AGENTS.md — Instrucciones y Contexto Vivo del Proyecto

> **Proyecto:** **Al hueso** (*Debate sin vueltas*) — Juego social de debate para mesa / previa (inspirado en *Biri Biri*).
> **Workspace:** `/Users/dante/Juego - Viri Viri - app`
> **Última actualización:** 2026-12-01

---

## 1. Propósito del Proyecto

Construir y evolucionar **Al hueso**, una aplicación de juego social de debate con dos entregables principales:
1. **Versión Webapp (Prioridad 1):** Aplicación web moderna, rápida y mobile-first, alojada en **GitHub** y desplegada en **Vercel**, que además exponga los mazos/preguntas en formato sincronizable (JSON/API) para que otras instancias o la app móvil puedan actualizarse.
2. **Versión Android APK Offline (Prioridad 2):** Aplicación instalable en Android (`.apk`) para compartir con amigos que funcione **100% offline** (sin conexión a internet para jugar), pero que cuente con **sincronización bajo demanda o automática** contra el endpoint de Vercel cuando haya internet para descargar nuevos mazos, preguntas o actualizaciones.

---

## 2. Mapa del Repositorio y Archivos Vivos

| Archivo / Carpeta | Propósito |
| :--- | :--- |
| [`AGENTS.md`](AGENTS.md) | Reglas operativas para cualquier agente o desarrollador que trabaje en este proyecto. |
| [`TODO.md`](TODO.md) | **Lista viva de tareas.** Todo plan, requerimiento nuevo, bug o hito debe registrarse aquí y marcarse (`[x]`) al completarse. |
| [`README.md`](README.md) | Visión general del proyecto y guía rápida. |
| [`contexto/01-origen-y-chat-gemini.md`](contexto/01-origen-y-chat-gemini.md) | Historial completo y decisiones extraídas del chat original de Gemini. |
| [`contexto/02-mazos-y-preguntas.md`](contexto/02-mazos-y-preguntas.md) | Base de conocimiento con los 4 mazos oficiales y las **134 preguntas curadas**. |
| [`contexto/03-especificacion-funcional.md`](contexto/03-especificacion-funcional.md) | Especificación de UI/UX, mecánicas de juego, audio Web Audio API y personalización. |
| [`contexto/04-arquitectura-y-sync.md`](contexto/04-arquitectura-y-sync.md) | Propuesta de arquitectura técnica para Webapp (Vercel) + Sync de mazos + Android APK Offline. |
| [`deploy/webapp/README.md`](deploy/webapp/README.md) | Documentación, configuración y checklist de despliegue para la **Webapp (GitHub + Vercel)**. |
| [`deploy/android-offline/README.md`](deploy/android-offline/README.md) | Documentación, configuración y checklist de compilación/distribución para la **Android APK Offline**. |

---

## 3. Reglas Obligatorias de Trabajo (Workflow del Agente)

1. **Sincronización estricta con `TODO.md`:**
   - Antes de iniciar una tarea o cuando el usuario pregunte *"¿qué hay pendiente?"*, leer [`TODO.md`](TODO.md).
   - Cada vez que surja una nueva tarea, cambio de alcance, bug o plan aprobado, **agregarlo inmediatamente a `TODO.md`**.
   - Al completar cualquier tarea, **tachar / marcar `[x]`** en `TODO.md` y actualizar la fecha o notas breves si corresponde.
2. **Fuente de verdad de contenido:**
   - Las preguntas, nombres de mazos, tono rioplatense y reglas visuales residen en [`contexto/`](contexto/). No alterar preguntas oficiales sin aprobación del usuario.
3. **Separación de despliegues:**
   - Toda configuración, script o guía de despliegue web va en [`deploy/webapp/`](deploy/webapp/).
   - Toda configuración, script o guía de build Android APK va en [`deploy/android-offline/`](deploy/android-offline/).
4. **Enfoque por fases:**
   - **Fase actual:** Recopilación de contexto e inicialización del proyecto (completada) -> Siguiente paso: **Definición del Plan de Desarrollo**.
   - **No iniciar código de producción** hasta validar el plan técnico con el usuario.
