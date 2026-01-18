# Mission Log

## 2026-01-18
- Se definio la arquitectura global: desktop-first macOS con Tauri, UI React/Vite/TS y core en Rust.
- Se decidio persistencia local con SQLite + SQLCipher y keys en Keychain.
- Se eligio editor Canvas/WebGL + export Skia, con layout unico compartido.
- Se aprobo IA agnostica (OpenAI/Gemini/Ollama) con traduccion, diff y scoring en MVP.
- Se definio sistema de plugins hibrido (WASM + Rust) y instalacion local de terceros.
- Se definio un centro de mando local separado (CLI `cvnator-hq`) con UI para estado y acciones.

- Se implemento el servidor local HQ (CLI + UI estatica) con endpoints para estado y log.
