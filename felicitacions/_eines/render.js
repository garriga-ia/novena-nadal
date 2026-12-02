// Ús: node render.js <url> <sortida.mp4> <musica.wav> [fps]
//     node render.js <url> --stills <carpeta> t1 t2 ...
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');

(async () => {
  const [url, out, ...rest] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto(url);
  await page.evaluate(async () => {
    await document.fonts.load('700 100px "Playfair Display"');
    await document.fonts.load('700 100px Lora');
    await document.fonts.load('italic 500 100px Lora');
    await document.fonts.load('500 100px Lora');
    await document.fonts.ready;
  });
  const frame = async t => {
    const d = await page.evaluate(t => { draw(t); return document.getElementById('c').toDataURL('image/jpeg', 0.93); }, t);
    return Buffer.from(d.split(',')[1], 'base64');
  };
  if (out === '--stills') {
    const dir = rest[0];
    for (const t of rest.slice(1)) fs.writeFileSync(`${dir}/still-${t}.jpg`, await frame(parseFloat(t)));
  } else {
    const wav = rest[0], fps = parseInt(rest[1] || '30');
    const dur = await page.evaluate(() => DURATION);
    const n = Math.round(dur * fps);
    const ff = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error',
      '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-i', wav,
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.1',
      '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < n; i++) {
      const buf = await frame(i / fps);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 150 === 0) console.log(`fotograma ${i}/${n}`);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
  }
  await browser.close();
})();
