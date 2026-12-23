import { mkdir, copyFile } from 'node:fs/promises';
const output = new URL('../public/', import.meta.url);
await mkdir(output, { recursive: true });
for (const file of ['index.html', 'style.css', 'app.js', 'config.js']) {
  await copyFile(new URL('../' + file, import.meta.url), new URL(file, output));
}
console.log('Static frontend built in public/');
