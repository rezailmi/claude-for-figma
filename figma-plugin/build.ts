import * as esbuild from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';

const isWatch = process.argv.includes('--watch');

// Ensure dist directory exists
if (!existsSync('./dist')) {
  mkdirSync('./dist');
}

// Build the main plugin code
async function buildCode() {
  const ctx = await esbuild.context({
    entryPoints: ['src/code.ts'],
    bundle: true,
    outfile: 'dist/code.js',
    format: 'iife',
    target: 'es2017',
    minify: false,
  });

  if (isWatch) {
    await ctx.watch();
    console.log('Watching code.ts...');
  } else {
    await ctx.rebuild();
    await ctx.dispose();
  }
}

// Build the UI code and inline it into HTML
async function buildUI() {
  const ctx = await esbuild.context({
    entryPoints: ['src/ui.ts'],
    bundle: true,
    outfile: 'dist/ui.js',
    format: 'iife',
    target: 'es2017',
    minify: false,
  });

  if (isWatch) {
    await ctx.watch();
    console.log('Watching ui.ts...');
  } else {
    await ctx.rebuild();
    await ctx.dispose();
  }

  // Read the built JS and inline it into HTML
  const uiJs = readFileSync('dist/ui.js', 'utf-8');
  const uiHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Claude Design Bridge</title>
  <style>
    body {
      font-family: Inter, sans-serif;
      padding: 16px;
      margin: 0;
      background: #1e1e1e;
      color: #fff;
    }
    .status {
      padding: 8px 12px;
      border-radius: 4px;
      margin-bottom: 8px;
    }
    .connected { background: #1a472a; }
    .disconnected { background: #4a1a1a; }
    .connecting { background: #4a3a1a; }
    code {
      background: #333;
      padding: 2px 6px;
      border-radius: 2px;
      font-size: 12px;
    }
    h3 { margin: 0 0 12px 0; font-size: 14px; }
    p { margin: 4px 0; font-size: 12px; color: #aaa; }
  </style>
</head>
<body>
  <h3>Claude Design Bridge</h3>
  <div id="status" class="status disconnected">Disconnected</div>
  <p>Bridge URL: <code>ws://localhost:3001</code></p>
  <p id="info"></p>
  <script>${uiJs}</script>
</body>
</html>`;

  writeFileSync('dist/ui.html', uiHtml);
  console.log('Built dist/ui.html');
}

async function build() {
  await Promise.all([buildCode(), buildUI()]);
  if (!isWatch) {
    console.log('Build complete!');
  }
}

build().catch(console.error);
