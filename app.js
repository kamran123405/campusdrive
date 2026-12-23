import { CONFIG } from './config.js';

const $ = id => document.getElementById(id);
const files = [];
const events = [];
const history = [];
const size = n => n >= 1048576 ? (n / 1048576).toFixed(2) + ' MB' : (n / 1024).toFixed(1) + ' KB';
const used = () => files.reduce((sum, file) => sum + file.versions.reduce((n, v) => n + v.blob.size, 0), 0);
const time = () => new Date().toLocaleString();
const notify = message => { $('notice').textContent = message; };
function record(action, name) {
  events.unshift({ action, name, at: time() });
  history.push({ bytes: used(), at: time() });
}
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function button(label, callback) {
  const node = element('button', label);
  node.type = 'button';
  node.addEventListener('click', callback);
  return node;
}
function render() {
  const bytes = used();
  const percent = Math.min(100, bytes / CONFIG.quotaBytes * 100);
  $('bar').style.width = percent + '%';
  $('percent').textContent = percent.toFixed(1) + '% used';
  $('storageText').textContent = size(bytes) + ' used · ' + size(CONFIG.quotaBytes - bytes) + ' remaining of ' + size(CONFIG.quotaBytes);
  $('fileCount').textContent = files.length + ' file' + (files.length === 1 ? '' : 's') + ' · Latest versions';
  $('rows').replaceChildren();
  const query = $('search').value.toLowerCase();
  const visible = files.filter(f => f.name.toLowerCase().includes(query));
  $('empty').hidden = visible.length > 0;
  $('empty').textContent = query ? 'No matching files.' : 'No files yet. Upload a document to get started.';
  for (const file of visible) {
    const current = file.versions[0];
    const row = element('tr');
    const name = element('td');
    name.append(element('span', file.name.split('.').pop().toUpperCase(), 'ext'), element('span', file.name, 'file-name'));
    const actions = element('td');
    actions.append(button('Preview', () => preview(file, current)), button('Versions', () => versions(file)), button('Delete', () => remove(file)));
    row.append(name, element('td', size(current.blob.size)), element('td', 'v' + current.number), element('td', current.at), actions);
    $('rows').append(row);
  }
  $('events').replaceChildren();
  if (!events.length) $('events').append(element('div', 'No activity yet.'));
  for (const event of events) $('events').append(element('div', event.action + ' · ' + event.name + ' · ' + event.at));
  $('chart').replaceChildren();
  if (!history.length) $('chart').append(element('p', 'Upload a file to start the history.'));
  for (const point of history.slice(-20)) {
    const row = element('div', undefined, 'chart-row');
    const bar = element('div');
    bar.style.width = Math.max(2, point.bytes / CONFIG.quotaBytes * 45) + '%';
    row.append(element('span', point.at), bar, element('span', size(point.bytes)));
    $('chart').append(row);
  }
}
function upload(list) {
  const messages = [];
  for (const blob of list) {
    const ext = blob.name.split('.').pop().toLowerCase();
    if (!CONFIG.allowedExtensions.includes(ext)) {
      messages.push(blob.name + ': unsupported file type.');
      continue;
    }
    const file = files.find(f => f.name.toLowerCase() === blob.name.toLowerCase());
    const expired = file && file.versions.length >= CONFIG.versionsKept ? file.versions.at(-1).blob.size : 0;
    const remaining = CONFIG.quotaBytes - used();
    if (blob.size > remaining + expired) {
      messages.push(blob.name + ': needs ' + blob.size + ' bytes; ' + remaining + ' bytes available.');
      continue;
    }
    const version = { blob, at: time(), number: file ? file.next++ : 1 };
    if (file) {
      file.versions.unshift(version);
      file.versions.splice(CONFIG.versionsKept);
    } else files.unshift({ name: blob.name, next: 2, versions: [version] });
    record('Uploaded', blob.name);
    messages.push(blob.name + ': uploaded.');
  }
  notify(messages.join(' '));
  render();
}
let previewUrl;
function openDialog(title) {
  $('dialogTitle').textContent = title;
  $('dialogBody').replaceChildren();
  if (!$('dialog').open) $('dialog').showModal();
}
function preview(file, version) {
  openDialog(file.name + ' · v' + version.number);
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = URL.createObjectURL(version.blob);
  const ext = file.name.split('.').pop().toLowerCase();
  if (ext === 'png' || ext === 'jpg') {
    const img = element('img', undefined, 'preview-img');
    img.src = previewUrl;
    img.alt = file.name;
    $('dialogBody').append(img);
  } else if (ext === 'pdf') {
    const frame = element('iframe');
    frame.src = previewUrl;
    frame.title = file.name;
    $('dialogBody').append(frame);
  }
  const link = element('a', 'Download file');
  link.href = previewUrl;
  link.download = file.name;
  link.addEventListener('click', () => { record('Downloaded', file.name); render(); });
  $('dialogBody').append(link);
  record('Viewed', file.name);
  render();
}
function versions(file) {
  openDialog('Versions · ' + file.name);
  for (const version of file.versions) {
    const line = element('p', 'v' + version.number + ' · ' + size(version.blob.size) + ' · ' + version.at);
    line.append(button('View', () => preview(file, version)));
    if (version !== file.versions[0]) line.append(button('Restore', () => {
      // Move the retained version to the current position without duplicating its bytes.
      file.versions = [version, ...file.versions.filter(v => v !== version)];
      record('Restored', file.name);
      $('dialog').close();
      notify('Version restored.');
      render();
    }));
    $('dialogBody').append(line);
  }
}
function remove(file) {
  openDialog('Delete file');
  $('dialogBody').append(element('p', 'Delete ' + file.name + ' and all its versions?'));
  $('dialogBody').append(button('Delete all versions', () => {
    files.splice(files.indexOf(file), 1);
    record('Deleted', file.name);
    $('dialog').close();
    notify('File deleted and storage released.');
    render();
  }), button('Cancel', () => $('dialog').close()));
}
$('dialog').addEventListener('close', () => {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = undefined;
});
$('closeDialog').onclick = () => $('dialog').close();
for (const id of ['uploadButton', 'browse']) $(id).onclick = () => $('fileInput').click();
$('fileInput').onchange = event => { upload(event.target.files); event.target.value = ''; };
$('search').oninput = render;
for (const name of ['dragover', 'dragleave', 'drop']) {
  $('dropZone').addEventListener(name, event => {
    event.preventDefault();
    $('dropZone').classList.toggle('drag', name === 'dragover');
    if (name === 'drop') upload(event.dataTransfer.files);
  });
}
for (const nav of document.querySelectorAll('.nav')) nav.onclick = () => {
  const view = nav.dataset.view;
  for (const item of document.querySelectorAll('.nav')) item.classList.toggle('active', item === nav);
  for (const id of ['files', 'activity', 'usage']) $(id + 'View').hidden = id !== view;
  const title = { files: 'My files', activity: 'Activity', usage: 'Storage usage' }[view];
  $('title').textContent = $('crumb').textContent = title;
  $('subtitle').textContent = { files: 'Organize your club’s documents in one place.', activity: 'Review file actions in this session.', usage: 'Track your workspace storage over time.' }[view];
  $('uploadButton').hidden = view !== 'files';
  notify('');
};
render();
