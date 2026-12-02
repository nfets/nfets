const { register } = require('node:module');
const { pathToFileURL } = require('node:url');

const source = `
import { readFileSync } from 'node:fs';

export async function load(url, context, nextLoad) {
  if (!url.endsWith('.ttf')) return nextLoad(url, context);
  const bytes = readFileSync(new URL(url)).toString('base64');
  return {
    format: 'module',
    source: 'export default new Uint8Array(Buffer.from(' + JSON.stringify(bytes) + ', "base64"));',
    shortCircuit: true,
  };
}
`;

register('data:text/javascript,' + encodeURIComponent(source), {
  parentURL: pathToFileURL(__filename),
});
