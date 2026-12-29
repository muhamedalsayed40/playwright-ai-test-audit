export const env = {
  baseURL: process.env['BASE_URL'] ?? 'http://localhost:3000',
  isCI: Boolean(process.env['CI']),
  /** The release the suite is written against. It must match docker-compose.yml. */
  shopVersion: '20.5.0',
} as const;
