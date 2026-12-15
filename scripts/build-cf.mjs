import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

// Banner: expone un "require" funcional (vía createRequire) para los
// requires dinámicos residuales de dependencias CJS dentro de workerd.
const BANNER = [
  "import { createRequire as __createRequire } from 'node:module';",
  'var require = __createRequire((import.meta && import.meta.url) || \'file:///\');',
  ''
].join('\n');

const optionalImport2026Plugin = {
  name: 'optional-import-2026',
  setup(pluginBuild) {
    pluginBuild.onResolve({ filter: /data\/import-2026-projects\.js$/ }, (args) => {
      const resolved = path.resolve(args.resolveDir || process.cwd(), args.path);
      if (!fs.existsSync(resolved)) {
        return { path: 'optional-import-2026-empty', namespace: 'optional-import-2026' };
      }
      return undefined;
    });
    pluginBuild.onLoad({ filter: /.*/, namespace: 'optional-import-2026' }, () => ({
      contents: 'export const IMPORT_2026_PROJECTS = [];',
      loader: 'js'
    }));
  }
};

await build({
  entryPoints: ['src/worker.js'],
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'es2022',
  outfile: 'dist/worker.js',
  banner: { js: BANNER },
  plugins: [optionalImport2026Plugin],
  external: [
    'cloudflare:*',
    'node:*',
    'dotenv',
    'ws',
    'bufferutil',
    'utf-8-validate'
  ],
  supported: {
    // Respeta los imports con prefijo "node:" ya escritos en el código.
    'node-colon-prefix-import': true
  },
  sourcemap: false,
  logLevel: 'info'
});

console.log('✅ Worker generado en dist/worker.js');