# ADR-0001: Desktop-first macOS con Tauri + React y core Rust

**Estado:** accepted
**Fecha:** 2026-01-18

## Contexto
El producto requiere fidelidad visual, control local de datos y rendimiento consistente. Se evaluaron opciones web-first y desktop-first.

## Decision
Adoptar un enfoque **desktop-first en macOS** usando **Tauri** como runtime. La UI se implementa en **React + Vite + TypeScript** y el core de layout/export se implementa en **Rust**.

## Consecuencias
- Mayor control sobre export, almacenamiento local y seguridad.
- Requiere puente UI <-> Rust y disciplina en contratos de datos.
- Facilita empaquetado futuro y capacidades offline robustas.

