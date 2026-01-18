# AGENTS.md - Centro de mando y protocolo de colaboracion

## Proposito
Establecer un protocolo unico para que multiples agentes colaboren sin colisiones, manteniendo trazabilidad y un estado de proyecto consistente.

## Idioma
Todo documento operativo del proyecto debe estar en **espanol** (sin mezclar ingles salvo nombres tecnicos inevitables).

## Archivos clave
- `docs/agents/state.json` -> estado estructurado (roadmap, tareas, riesgos, owners, locks).
- `docs/agents/mission-log.md` -> journal cronologico de decisiones y avances.
- `docs/agents/adr/` -> decisiones de arquitectura (ADR).
- `docs/agents/briefs/` -> briefs por feature o modulo.
- `roadmap.md` -> roadmap detallado.
- `docs/plans/` -> planes de implementacion por feature.

## Protocolo ANTIGRAVITY (coordinacion)
**Objetivo:** evitar conflictos entre agentes y asegurar trazabilidad.

### Estados de tarea
- `todo` -> no iniciada
- `claimed` -> alguien la tomo (lock activo)
- `in_progress` -> trabajo activo
- `blocked` -> bloqueo documentado
- `review` -> lista para revision
- `done` -> completada

### Locks
- Toda tarea en ejecucion debe tener un lock en `docs/agents/state.json`.
- Un lock tiene: `task_id`, `agent_id`, `started_at`, `expires_at`, `notes`.
- Si un lock expira, debe ser liberado o renovado por el agente.

### Handoff estandar
1) Actualizar `docs/agents/state.json` (estado + locks).
2) Escribir una entrada en `docs/agents/mission-log.md`.
3) Si hay decision tecnica, crear/actualizar ADR.
4) Si hay riesgos/bloqueos, agregarlos a `state.json`.

## Protocolo CODEX (toolchain y convenciones)
**Objetivo:** estandarizar ejecucion y calidad.

### Providers y privacidad
- Proveedores soportados: OpenAI, Gemini, Ollama.
- No enviar datos sensibles si no es necesario.
- Preferir Ollama para contenido sensible o PII.

### Convenciones
- Nombrado ADR: `docs/agents/adr/ADR-XXXX-tema.md`.
- Briefs: `docs/agents/briefs/brief-<tema>.md`.
- Planes: `docs/plans/YYYY-MM-DD-<tema>.md`.
- Actualizar `state.json` en cada cambio relevante.

### Registro minimo por tarea
- Objetivo
- Archivos tocados
- Resultado / estado
- Riesgos o bloqueos

## Flujo de trabajo minimo por agente
1) Leer `docs/agents/state.json`.
2) Reclamar tarea (crear lock + estado `claimed`).
3) Ejecutar trabajo.
4) Actualizar estado -> `review` o `done`.
5) Registrar en `mission-log.md`.

## Seguridad
- Toda clave o token debe quedarse local.
- Evitar datos personales en logs.
- Mantener borrado seguro cuando se solicite.

