# gemini.md - Toolchains de IA (OpenAI, Gemini, Ollama)

## Objetivo
Definir como se integran los proveedores IA de forma agnostica, con privacidad primero y diffs aprobables.

## Proveedores soportados
- **OpenAI**: alta calidad general, buen balance de costo/latencia.
- **Gemini**: buen rendimiento multilenguaje y traduccion contextual.
- **Ollama (local)**: max privacidad, costo cero, rendimiento dependiente del hardware.

## Seleccion de proveedor (recomendacion)
1) **Ollama** para contenido sensible o cuando se prioriza privacidad.
2) **OpenAI** como default en cloud si el usuario habilita.
3) **Gemini** como alternativa o preferencia regional.

> Nota: el usuario siempre puede escoger el proveedor manualmente.

## Configuracion (referencia)
Variables sugeridas:
- `OPENAI_API_KEY`
- `GEMINI_API_KEY`
- `OLLAMA_HOST`

Las claves deben almacenarse en Keychain macOS si el usuario lo permite.

## Politicas de privacidad
- Enviar solo el contenido necesario para la tarea.
- No persistir contenido en servidores (zero retention).
- Guardar localmente solo metadatos minimos en `ai_jobs`.
- Solicitar confirmacion para enviar datos sensibles.

## Capacidades estandar
- `translate` (con glosarios por locale)
- `rewrite`
- `scoreAgainstJob`
- `keywordOptimize`
- `diffPreview`

## Registro y auditoria
- Cada llamada crea un registro local con proveedor, latencia, costo estimado y resultado resumido.
- Los diffs siempre requieren aprobacion del usuario antes de aplicarse.

## Sinergia ANTIGRAVITY + CODEX
- El agente debe registrar en `mission-log.md` cualquier uso de IA que afecte contenido.
- Si se cambia el proveedor default, actualizar `state.json`.

