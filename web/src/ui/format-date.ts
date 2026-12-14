export function formatDate(instant: Date): string {
  return instant.toISOString().slice(0, 10);
}
