const qrInput = document.getElementById('qrInput');
const qrSize = document.getElementById('qrSize');
const intervalInput = document.getElementById('interval');
const generateBtn = document.getElementById('generateBtn');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const fullscreenBtn = document.getElementById('fullscreenBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const counter = document.getElementById('counter');
const status = document.getElementById('status');
const singleViewer = document.getElementById('singleViewer');
const gallery = document.getElementById('gallery');
const qrCardTemplate = document.getElementById('qrCardTemplate');
const downloadListBtn = document.getElementById('downloadListBtn');
const downloadZipBtn = document.getElementById('downloadZipBtn');

const SAMPLE_VALUES = [
  'https://example.com/product/alpha-001',
  'TEST-ORDER-2026-0001',
  'WIFI:S:ScannerLab;T:WPA;P:pass@12345;;'
];

let qrValues = [];
let currentIndex = 0;
let timerId = null;

qrInput.value = SAMPLE_VALUES.join('\n');

function makeQrUrl(value, size) {
  const encoded = encodeURIComponent(value);
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encoded}`;
}

function parseInput() {
  return qrInput.value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function setStatus(message) {
  status.textContent = message;
}

function updateCounter() {
  counter.textContent = qrValues.length
    ? `${currentIndex + 1} / ${qrValues.length}`
    : '0 / 0';
}

function renderSingle() {
  if (!qrValues.length) {
    singleViewer.classList.add('empty');
    singleViewer.innerHTML = '<p>Generated QR will appear here.</p>';
    updateCounter();
    return;
  }

  const size = Number(qrSize.value) || 320;
  const current = qrValues[currentIndex];

  singleViewer.classList.remove('empty');
  singleViewer.innerHTML = `
    <img src="${makeQrUrl(current, size)}" alt="QR ${currentIndex + 1}" width="${size}" height="${size}" />
    <p class="current-value"><strong>Value:</strong> ${current}</p>
  `;
  updateCounter();
}

function renderGallery() {
  gallery.innerHTML = '';

  if (!qrValues.length) {
    return;
  }

  const size = 220;

  qrValues.forEach((value, index) => {
    const card = qrCardTemplate.content.firstElementChild.cloneNode(true);
    const img = card.querySelector('img');
    const text = card.querySelector('.qr-text');

    img.src = makeQrUrl(value, size);
    img.alt = `QR ${index + 1}`;
    text.textContent = `${index + 1}. ${value}`;

    gallery.appendChild(card);
  });
}

function stopAutoCycle() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
  startBtn.disabled = false;
  stopBtn.disabled = true;
}

function startAutoCycle() {
  if (timerId || qrValues.length < 2) {
    return;
  }

  const intervalSeconds = Math.max(1, Number(intervalInput.value) || 2);

  timerId = setInterval(() => {
    currentIndex = (currentIndex + 1) % qrValues.length;
    renderSingle();
  }, intervalSeconds * 1000);

  startBtn.disabled = true;
  stopBtn.disabled = false;
  setStatus(`Auto cycle started (${intervalSeconds}s interval).`);
}

function regenerate() {
  stopAutoCycle();
  qrValues = parseInput();
  currentIndex = 0;

  if (!qrValues.length) {
    renderSingle();
    renderGallery();
    setStatus('No valid lines found. Please add at least one value.');
    return;
  }

  renderSingle();
  renderGallery();
  setStatus(`Generated ${qrValues.length} QR code(s).`);
}

function showAt(index) {
  if (!qrValues.length) {
    return;
  }

  currentIndex = (index + qrValues.length) % qrValues.length;
  renderSingle();
}

function shuffleValues() {
  if (qrValues.length < 2) {
    return;
  }

  for (let i = qrValues.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [qrValues[i], qrValues[j]] = [qrValues[j], qrValues[i]];
  }

  currentIndex = 0;
  renderSingle();
  renderGallery();
  setStatus('Order shuffled.');
}

function toggleFullscreenViewer() {
  if (!document.fullscreenElement) {
    singleViewer.requestFullscreen();
    setStatus('Viewer entered fullscreen mode.');
    return;
  }

  document.exitFullscreen();
  setStatus('Exited fullscreen mode.');
}

function downloadInputList() {
  const values = parseInput();

  if (!values.length) {
    setStatus('Nothing to download. Please add values first.');
    return;
  }

  const blob = new Blob([values.join('\n')], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'qr-test-inputs.txt';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  setStatus('Input list downloaded.');
}

async function blobFromQr(value, size) {
  const response = await fetch(makeQrUrl(value, size));
  if (!response.ok) {
    throw new Error(`Failed to load QR for value: ${value}`);
  }

  return response.blob();
}

async function downloadDataZip() {
  const values = parseInput();

  if (!values.length) {
    setStatus('Nothing to zip. Please add values first.');
    return;
  }

  if (!window.JSZip) {
    setStatus('ZIP library failed to load. Please refresh and try again.');
    return;
  }

  const zip = new JSZip();
  const size = Number(qrSize.value) || 320;

  downloadZipBtn.disabled = true;
  setStatus('Preparing ZIP...');

  try {
    zip.file('qr-inputs.txt', values.join('\n'));

    for (let i = 0; i < values.length; i++) {
      const value = values[i];
      setStatus(`Adding QR ${i + 1} of ${values.length}...`);
      const imageBlob = await blobFromQr(value, size);
      zip.file(`qr-${String(i + 1).padStart(3, '0')}.png`, imageBlob);
    }

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'qr-test-data.zip';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatus('ZIP downloaded successfully.');
  } catch (error) {
    setStatus('ZIP create failed. Please check internet and try again.');
    console.error(error);
  } finally {
    downloadZipBtn.disabled = false;
  }
}

generateBtn.addEventListener('click', regenerate);
startBtn.addEventListener('click', startAutoCycle);
stopBtn.addEventListener('click', () => {
  stopAutoCycle();
  setStatus('Auto cycle stopped.');
});
shuffleBtn.addEventListener('click', shuffleValues);
fullscreenBtn.addEventListener('click', toggleFullscreenViewer);
prevBtn.addEventListener('click', () => showAt(currentIndex - 1));
nextBtn.addEventListener('click', () => showAt(currentIndex + 1));
downloadListBtn.addEventListener('click', downloadInputList);
downloadZipBtn.addEventListener('click', downloadDataZip);

qrSize.addEventListener('change', renderSingle);

regenerate();
