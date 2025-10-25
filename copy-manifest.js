import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Copy manifest.json to dist
fs.copyFileSync(
  path.join(__dirname, 'manifest.json'),
  path.join(__dirname, 'dist', 'manifest.json')
);

// Copy icons from public to dist (or from root if they're there)
const icons = ['icon16.png', 'icon48.png', 'icon128.png'];
icons.forEach(icon => {
  // Try public folder first
  let src = path.join(__dirname, 'public', icon);
  
  // If not in public, try root
  if (!fs.existsSync(src)) {
    src = path.join(__dirname, icon);
  }
  
  const dest = path.join(__dirname, 'dist', icon);
  
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
    console.log(`✓ Copied ${icon}`);
  } else {
    console.warn(`⚠ Warning: ${icon} not found in public/ or root`);
  }
});

console.log('✓ Manifest and icons copied to dist/');