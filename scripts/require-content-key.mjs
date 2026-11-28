// Build gate: the private content key lives only in the owner's environment
// (GitHub Actions secret / hosting dashboard), never in this repository.
const key = process.env.CONTENT_KEY;
if (!key || key.length < 16) {
  console.error('CONTENT_KEY is required to build (min 16 characters). Set it in the environment or GitHub repo secrets.');
  process.exit(1);
}
console.log('content key present');
