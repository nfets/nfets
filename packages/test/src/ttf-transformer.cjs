// Mirrors tsup's `binary` loader: a .ttf import is its bytes as a Uint8Array.
module.exports = {
  process(_source, filename) {
    return {
      code: `module.exports = { __esModule: true, default: new Uint8Array(require('node:fs').readFileSync(${JSON.stringify(filename)})) };`,
    };
  },
};
