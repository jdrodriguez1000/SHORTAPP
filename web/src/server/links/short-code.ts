export function generateShortCode(): string {
  return "";
}

export async function generateUniqueShortCode(deps: {
  generate: () => string;
  exists: (code: string) => Promise<boolean>;
  maxAttempts?: number;
}): Promise<string> {
  return deps.generate();
}
