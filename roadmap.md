# Roadmap CVINATOR (detallado)

## Objetivo
Construir una plataforma profesional de CVs con fidelidad visual, privacidad local-first y extensibilidad por plugins, con un MVP que incluya editor por bloques, templates, export PDF y IA (traduccion + diff + scoring).

## Principios
- Local-first, privacidad por defecto.
- Pixel-perfect entre editor y export.
- Extensible desde el dia 1 (plugins).
- Documentacion viva y trazabilidad.

---

## Fase 0: Infraestructura y centro de mando
**Meta:** habilitar colaboracion de agentes y trazabilidad.

**Entregables:**
- `AGENTS.md`, `gemini.md`, `docs/agents/state.json`, `docs/agents/mission-log.md`.
- ADRs iniciales.
- CLI `cvnator-hq` (solo esqueleto) + UI basica para leer/editar estado.

**Dependencias:** ninguna.
**Criterios de salida:** protocolo antigravity/codex operativo, estado editable, logs activos.

---

## Fase 1: Base de app desktop (Tauri + React)
**Meta:** base tecnica estable para UI + core Rust.

**Entregables:**
- App Tauri con UI React/Vite/TS.
- Puente UI <-> Rust (eventos + comandos).
- Layout de proyecto y modulos base.
- Plugin host skeleton (sin funcionalidades completas).

**Dependencias:** Fase 0.
**Criterios de salida:** UI corriendo en macOS, comandos Rust accesibles desde UI.

---

## Fase 2: Data layer y seguridad
**Meta:** persistencia local segura y versionado.

**Entregables:**
- SQLite + SQLCipher integrado.
- Keychain macOS para claves.
- Modelo de datos (master_profile, cvs, versions, blocks, assets, tags, ai_jobs).
- Snapshots automaticos + FTS5.

**Dependencias:** Fase 1.
**Criterios de salida:** CRUD completo con cifrado y snapshots estables.

---

## Fase 3: Core Engine (layout + templates base)
**Meta:** motor de layout y templates fundacional.

**Entregables:**
- Arbol de layout unificado (JS/Rust).
- Motor de calculo de medidas y overflow detection.
- Sistema de templates (>= 3 iniciales para pruebas).

**Dependencias:** Fase 2.
**Criterios de salida:** layout reproducible y consistente en canvas.

---

## Fase 4: Editor por bloques (estructural)
**Meta:** composicion de CV con bloques drag/drop.

**Entregables:**
- Biblioteca de bloques (Experience, Education, Skills, etc).
- Drag/drop con zonas contextuales.
- Reordenado magnetico.
- Sincronizacion con modelo local.

**Dependencias:** Fase 3.
**Criterios de salida:** CV completo armado solo con bloques.

---

## Fase 5: WYSIWYG directo
**Meta:** edicion in-situ sobre el lienzo final.

**Entregables:**
- Click-to-edit en todos los textos.
- Herencia exacta de estilos del template.
- Sync bidireccional con Master Profile + overrides.

**Dependencias:** Fase 4.
**Criterios de salida:** edicion directa confiable sin romper layout.

---

## Fase 6: Render y export (Skia + ATS)
**Meta:** PDF vectorial pixel-perfect y preflight.

**Entregables:**
- Export PDF via Skia (texto real + ATS).
- Preflight con reporte de issues.
- Control de overflow y fuentes faltantes.

**Dependencias:** Fase 3-5.
**Criterios de salida:** export consistente con canvas y validaciones.

---

## Fase 7: IA agnostica (MVP completo)
**Meta:** traduccion + diff + scoring funcional.

**Entregables:**
- Orquestador IA y adaptadores OpenAI/Gemini/Ollama.
- Diff semantico y visual con aprobacion.
- Scoring contra job description + keywords.

**Dependencias:** Fase 2-5.
**Criterios de salida:** flujos IA completos con control de usuario.

---

## Fase 8: Plugins (WASM + Rust) completos
**Meta:** extensibilidad real desde el MVP.

**Entregables:**
- Sistema de permisos y manifests.
- Instalador local de plugins.
- Plugins de referencia (template, bloque, exporter, IA).

**Dependencias:** Fase 1-3.
**Criterios de salida:** instalar y ejecutar plugins sin romper seguridad.

---

## Fase 9: Localizacion y QA de templates
**Meta:** soporte ES/EN/DE/CH en UI y contenido.

**Entregables:**
- i18n completo de UI.
- Formatos de fecha/moneda/numero por locale.
- Templates validados con caracteres especiales.

**Dependencias:** Fase 3-5.
**Criterios de salida:** switching instantaneo y sin romper layout.

---

## Fase 10: Estabilizacion y release macOS
**Meta:** calidad, performance y empaquetado.

**Entregables:**
- Pruebas end-to-end y perf.
- Validacion de seguridad.
- Paquete macOS listo para distribucion.

**Dependencias:** Fase 6-9.
**Criterios de salida:** release candidate estable.

---

## MVP definido
Incluye: bloques estructurales, templates funcionales, WYSIWYG, export PDF Skia, railguards base, IA (traduccion + diff + scoring), plugins basicos y persistencia cifrada.

## Riesgos y mitigaciones
- **Layout compartido JS/Rust** -> definir contrato de layout y snapshots.
- **Export Skia** -> prototipo temprano y pruebas con templates reales.
- **Scope IA** -> limitar prompts y opciones en MVP.

