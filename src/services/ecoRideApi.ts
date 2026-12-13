/**
 * What is left of the demo layer. The real backend calls live in `src/api/` (docs/INTEGRATION_ROADMAP.md).
 * Each integration phase removes these helpers from the screens it connects; Phase 12 deletes this file.
 */
export function demoOnly(label: string): string {
  return `${label} · Preview only — nothing was sent or changed on a server.`;
}
