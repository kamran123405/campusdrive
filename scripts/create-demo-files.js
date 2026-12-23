import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../demo-files/', import.meta.url);
function pdf(lines) {
  const escape = text => text.replace(/([\\()])/g, '\\$1');
  const stream = 'BT /F1 18 Tf 50 760 Td ' +
    lines.map((line, i) => (i ? '0 -30 Td ' : '') + '(' + escape(line) + ') Tj').join(' ') + ' ET';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Length ' + Buffer.byteLength(stream) + ' >>\nstream\n' + stream + '\nendstream'
  ];
  let output = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((object, i) => {
    offsets.push(Buffer.byteLength(output));
    output += (i + 1) + ' 0 obj\n' + object + '\nendobj\n';
  });
  const xref = Buffer.byteLength(output);
  output += 'xref\n0 ' + offsets.length + '\n0000000000 65535 f \n';
  for (const offset of offsets.slice(1)) output += String(offset).padStart(10, '0') + ' 00000 n \n';
  output += 'trailer\n<< /Size ' + offsets.length + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
  return output;
}
for (let version = 1; version <= 4; version++) {
  const dir = new URL('version-' + version + '/', root);
  await mkdir(dir, { recursive: true });
  await writeFile(new URL('Club Agenda.pdf', dir), pdf([
    'ABES Robotics Club', 'Meeting agenda - revision ' + version,
    'Discuss workshop schedule and equipment.'
  ]));
}
await writeFile(new URL('Workshop Notes.pdf', root), pdf(['ABES CampusDrive', 'Workshop notes', 'Prepare materials for the club meeting.']));
console.log('Demo PDFs created in ' + fileURLToPath(root));
