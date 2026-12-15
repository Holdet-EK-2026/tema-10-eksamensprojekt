import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const source = new URL('./', import.meta.url);
const output = new URL('../css/', source);
const read = file => readFileSync(file, 'utf8');

// Kun faste værdier fra :root. Responsive regler ligger i skabelonernes media queries.
const tokens = new Map();
for (const [, name, value] of read(new URL('variables.css', output)).matchAll(/^\s*(--[\w-]+):\s*([^;]+);/gm)) {
  if (tokens.has(name)) throw new Error('Dobbelt definition af ' + name);
  tokens.set(name, value);
}

function resolve(text, chain = []) {
  const result = text.replace(/var\((--[\w-]+)\)/g, (_, name) => {
    if (!tokens.has(name)) throw new Error('Ukendt variabel ' + name);
    if (chain.includes(name)) throw new Error('Cirkulær reference til ' + name);
    return resolve(tokens.get(name), [...chain, name]);
  });
  if (result.includes('var(')) throw new Error('Kun simple variabelreferencer understøttes');
  return result;
}

for (const file of readdirSync(source).filter(name => name.endsWith('.css.in'))) {
  const target = new URL(file.slice(0, -3), output);
  const css = '/* Genereret fra styles/' + file + ' med node styles/build.mjs */\n' +
    resolve(read(new URL(file, source)));
  if (process.argv.includes('--check')) {
    if (read(target) !== css) throw new Error('Kør node styles/build.mjs for at opdatere ' + file);
  } else {
    writeFileSync(target, css);
  }
}
