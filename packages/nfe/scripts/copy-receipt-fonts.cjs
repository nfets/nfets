const { cpSync } = require('node:fs');
const { join } = require('node:path');

cpSync(
  join('src', 'application', 'printable-documents', 'nfce', 'image', 'fonts'),
  join(
    'dist',
    'application',
    'printable-documents',
    'nfce',
    'image',
    'fonts',
  ),
  { recursive: true },
);
