
/**
 * Generates a random, human-readable checkpoint code.
 * Format: XXX-XXX, where X is an uppercase letter or a number.
 * Excludes ambiguous characters like I, L, 1, O, 0.
 */
export const generateCheckpointCode = (): string => {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${result.slice(0, 3)}-${result.slice(3)}`;
};
