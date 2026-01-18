# CVINATOR - Documento de diseno (Arquitectura)

> **Estado:** Validado (2026-01-18)
> **Alcance:** Desktop-first macOS con Tauri + React/Vite/TS, local-first, plugins desde el dia 1, IA agnostica.

## Resumen ejecutivo
CVINATOR es un constructor profesional de CVs con foco en fidelidad visual, control de datos y privacidad. El sistema es **desktop-first** (macOS) y **local-first**: toda la informacion vive en SQLite + SQLCipher. El editor combina **bloques estructurales** y **WYSIWYG directo**. El render y export se calculan con un **motor comun** para garantizar pixel-perfect entre canvas y PDF (export en Rust + Skia). La IA es **agnostica** y soporta OpenAI, Gemini y Ollama con diffs aprobables. El sistema incluye **plugins hibridos (WASM + Rust)** desde el MVP y un **centro de mando local** separado (`cvnator-hq`) para la coordinacion de agentes y documentacion viva.

## Decisiones clave
- Plataforma: **desktop-first macOS**.
- Runtime desktop: **Tauri**.
- UI: **React + Vite + TypeScript**.
- Persistencia: **SQLite + SQLCipher**.
- Keys: **Keychain macOS** (con fallback opcional a password).
- Render: **Canvas/WebGL en WebView** para editor + **Skia nativo** para export.
- IA MVP: **traduccion + diff + scoring**.
- Proveedores IA: **OpenAI, Gemini, Ollama**.
- Plugins: **WASM + Rust**, instalacion local de terceros.
- Master Profile: **overrides por CV** permitidos.
- Backend cloud: **desacoplado** (sin decision aun).
- Centro de mando: **servidor local CLI** separado de la app principal.
- Documentacion: **espanol**.

## Arquitectura global
Capas principales:
1) **UI Shell (React)**: interaccion, paneles, drag/drop, WYSIWYG, estado visual.
2) **Core Engine (Rust)**: layout, railguards, preflight, export, reglas criticas.
3) **Data Layer**: SQLite + SQLCipher, migraciones, snapshots, busqueda.
4) **Plugin Host**: runtime hibrido (WASM para UI/bloques/IA, Rust para export/IA sensibles).
5) **AI Orchestrator**: politicas de privacidad, diffs, scoring, traduccion.
6) **HQ Server (CLI)**: lectura/escritura de docs/agents en localhost.

La UI llama al Core Engine via puente Tauri. El Core Engine calcula un **arbol de layout** comun para editor y export. Los plugins se integran por contratos estables (schemas + tipos TS/Rust).

## Modelo de datos (local-first)
Tablas base (alto nivel):
- `master_profile`, `cvs`, `cv_versions`, `blocks`, `templates`, `assets`, `tags`, `ai_jobs`, `plugin_registry`.
- Snapshots automaticos antes de operaciones riesgosas.
- **FTS5** para busqueda global.
- Thumbnails 4K cacheados por version.

## Editor workspace
- **Bloques estructurales** con drag/drop y zonas contextuales.
- **WYSIWYG directo**: edicion in-situ con estilos exactos del template.
- **Bidirectional sync** con el modelo y el Master Profile.
- Reordenado magnetico y guias visuales.

## Railguards y preflight
- Normalizacion de fechas por locale.
- Deteccion de gaps temporales.
- Sanitizacion de texto pegado.
- Overflow detection + escalado tipografico o warnings.
- Chequeos de contraste/legibilidad.
- Preflight antes de export con panel de issues.

## IA agnostica
- Operaciones: `translate`, `rewrite`, `scoreAgainstJob`, `keywordOptimize`.
- **Diff semantico y visual** antes de aplicar cambios.
- Zero retention: solo metadatos locales, sin contenido persistente en cloud.

## Render y export
- Arbol de layout unico compartido por editor y export.
- Export PDF vectorial con texto real + capa ATS oculta.
- Bloqueo de export si fallan validaciones criticas.

## Plugins
- **WASM**: bloques, templates, UI, IA de terceros.
- **Rust**: exporters criticos o IA con acceso sensible.
- Instalacion local de terceros, validacion de manifest y permisos.
- Gestor de plugins con compatibilidad de version.

## Localizacion
- UI y contenido en ES/EN/DE/CH, con conmutacion independiente.
- Formatos de fecha/numero/moneda por locale.
- Templates compatibles con caracteres especiales (umlats/acentos).

## Seguridad y privacidad
- AES-256 en reposo via SQLCipher.
- Keys en Keychain macOS.
- Zero retention para cloud.
- Modo "digital shred" para borrar datos locales.

## Centro de mando (HQ)
- CLI `cvnator-hq` sirve UI local.
- Lee/escribe `docs/agents/*`.
- WebSocket para actualizaciones en tiempo real.
- Acciones: crear briefs, mover tareas, registrar riesgos, crear ADRs.

## Riesgos principales
- Complejidad del motor de layout y export Skia.
- Consistencia JS/Rust para layout compartido.
- Seguridad de plugins de terceros.
- Alcance del MVP con IA avanzada.

## Siguientes pasos
- Crear infraestructura documental (AGENTS.md, gemini.md, state.json).
- Especificar contratos de datos (schemas TS/Rust).
- Especificar MVP y roadmap detallado.

