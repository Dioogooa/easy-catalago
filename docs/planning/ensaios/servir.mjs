import { context } from 'esbuild'
import { copyFile, mkdir } from 'node:fs/promises'

const root = '../../../'
const outdir = root + 'out/ensaios'
await mkdir(outdir, { recursive: true })
for (const file of ['index.html', ...['easy-catalogo.png','atelie-bolsa.webp','atelie-camiseta.webp'].map(f => root+'public/'+f),
  ...['dm-sans.woff2','instrument-serif.woff2'].map(f => root+'src/app/fonts/'+f)]) {
  await copyFile(file, outdir+'/'+file.split('/').pop())
}
const app = await context({
  entryPoints: ['cena.js'], outdir, bundle: true, minify: true, format: 'esm',
  define: { 'process.env.NODE_ENV': '"production"' },
  splitting: true, jsx:'automatic', loader:{'.png':'file'},
  alias:{'next/image':'./imagem.js','next/link':'react'},
  external: ['/*.woff2']
})
const { port } = await app.serve({ servedir: outdir, host: '127.0.0.1', port: 3137 })
console.log('http://127.0.0.1:'+port)
