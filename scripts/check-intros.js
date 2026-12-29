// Tells which Places named in the Collections' intros have closed, are gone or have left their Collection.
// See README.md.
import { createModuleLoader } from './_lib/moduleLoader.js';

console.log(`Asking ${process.env.HTML_API_URL ?? 'the production API'}\n`);

const loader = await createModuleLoader();
try {
  const { reportOnIntros } = await loader.ssrLoadModule('/scripts/_lib/introReport.ts');
  const { text, exitCode } = await reportOnIntros();
  console.log(text);
  process.exitCode = exitCode;
} finally {
  await loader.close();
}
