/**
 * What is left of the demo layer. The real backend calls live in `src/api/` (docs/INTEGRATION_ROADMAP.md).
 * Each integration phase removes these helpers from the screens it connects; Phase 12 deletes this file.
 */
export const integrationStatus = {
  message: "This screen is not connected to the EcoRide server yet. Actions here stay on this device and are not sent.",
};

export function demoOnly(label: string): string {
  return `${label} · Preview only — nothing was sent or changed on a server.`;
}
