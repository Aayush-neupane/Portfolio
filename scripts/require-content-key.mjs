// Build gate: the private content key lives only in the owner's environment
// (GitHub Actions secret / local .env), never in this repository.
if (!process.env.CONTENT_KEY && typeof process.loadEnvFile === 'function') {
  try { process.loadEnvFile('.env'); } catch { /* no local env file */ }
}
const key = process.env.CONTENT_KEY;
if (!key || key.length < 16) {
  console.error('CONTENT_KEY is required to build (min 16 characters). Set it in the environment or GitHub repo secrets.');
  process.exit(1);
}
console.log('content key present');
