import { build } from 'esbuild';

await build({
    stdin: {
        contents: `
            export { encodeLinear, drawPdf, encodeMatrix } from './scripts/encoders.cjs';
            export { encodeAztec } from '@sythos/js_barcode_universal/aztec';
        `,
        resolveDir: process.cwd(),
        sourcefile: 'encoders-entry.mjs'
    },
    bundle: true,
    inject: ['./scripts/encoder-compat.mjs'],
    define: { 'Object.hasOwn': 'hasOwn' },
    minify: true,
    legalComments: 'eof',
    platform: 'browser',
    format: 'esm',
    target: 'es2017',
    outfile: 'src/common/encoders.generated.mjs'
});
