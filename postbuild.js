const fs = require('fs');
const path = require('path');

const rootDir = __dirname;
const browserDir = path.join(rootDir, 'dist', 'apps', 'aliens-verse-app', 'browser');

if (!fs.existsSync(browserDir)) {
  console.error('✘ Browser dist folder not found:', browserDir);
  process.exit(1);
}

// 1. Copy index.csr.html -> index.html (CSR build output)
const csrPath = path.join(browserDir, 'index.csr.html');
const htmlPath = path.join(browserDir, 'index.html');
if (fs.existsSync(csrPath)) {
  fs.copyFileSync(csrPath, htmlPath);
  console.log('✔ Copied index.csr.html -> index.html');
} else if (!fs.existsSync(htmlPath)) {
  console.error('✘ Neither index.csr.html nor index.html found in browser dist!');
  process.exit(1);
} else {
  console.log('✔ index.html already exists, skipping copy');
}

// 2. Write vercel.json inside browser dist (SPA fallback routing, no outputDirectory)
const vercelConfig = {
  version: 2,
  cleanUrls: true,
  rewrites: [
    { source: '/(.*)', destination: '/index.html' }
  ]
};
fs.writeFileSync(
  path.join(browserDir, 'vercel.json'),
  JSON.stringify(vercelConfig, null, 2) + '\n'
);
console.log('✔ Written vercel.json to build output (SPA rewrites)');

// 3. Copy .vercel/project.json from root into browser dist/.vercel/
//    This ensures "vercel deploy dist/.../browser" links to aliens-verse-ang, not "browser"
const rootVercelDir = path.join(rootDir, '.vercel');
const rootProjectJson = path.join(rootVercelDir, 'project.json');
const destVercelDir = path.join(browserDir, '.vercel');
const destProjectJson = path.join(destVercelDir, 'project.json');

if (fs.existsSync(rootProjectJson)) {
  if (!fs.existsSync(destVercelDir)) {
    fs.mkdirSync(destVercelDir, { recursive: true });
  }
  fs.copyFileSync(rootProjectJson, destProjectJson);
  console.log('✔ Copied .vercel/project.json (aliens-verse-ang) to build output');
} else {
  console.warn('⚠ Root .vercel/project.json not found — skipping project linkage copy');
}

// 4. Write _redirects (Netlify/Cloudflare Pages fallback, kept for compatibility)
fs.writeFileSync(path.join(browserDir, '_redirects'), '/* /index.html 200\n');
console.log('✔ Created _redirects file');

console.log('\n✅ Postbuild complete. Ready to deploy: vercel deploy dist/apps/aliens-verse-app/browser --prod --yes');
