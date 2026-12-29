// Vite's `fs.deny` defaults, plus PDFs so the source résumé stays private during development.
export const DENIED_FILES: string[] = [
  '.env',
  '.env.*',
  '*.{crt,pem,key,p12,pfx,cer,der}',
  '.npmrc',
  '.yarnrc.yml',
  '**/.git/**',
  '**/*.pdf',
  '**/*:Zone.Identifier',
];
