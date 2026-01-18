# ADR-0002: Sistema de plugins hibrido (WASM + Rust)

**Estado:** accepted
**Fecha:** 2026-01-18

## Contexto
Se requiere extensibilidad desde el MVP para templates, bloques, exporters y proveedores IA, con seguridad y rendimiento.

## Decision
Implementar un sistema de plugins **hibrido**:
- **WASM** para templates, bloques y proveedores IA de terceros.
- **Rust nativo** para exporters criticos o IA con acceso sensible.

Los plugins se instalan localmente y se validan por manifest, permisos y compatibilidad.

## Consecuencias
- Seguridad mejorada para plugins de terceros.
- Mayor complejidad en el host y el sistema de permisos.
- Flexibilidad para crecer sin acoplar el core.

