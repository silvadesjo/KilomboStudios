// Print orders (prints.html): shrinks the photos, gives each order a number, then sends it
// to the studio's Google Apps Script, which saves it to Drive and a Sheet and emails the studio.
(function () {
  const form = document.getElementById('print-form');
  if (!form) return;
  // Web app address from Google Apps Script (Deploy > Web app). While empty, orders are closed.
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbyWDnfwudfC-UnPQXV44H3VKqTzJuWIfSlxqo410LEn1k2FlMBfrEs8SIoV13p3sMf9/exec';

  // Prices in dollars. If you change them, also update the text in prints.html.
  const PRICE_4X6 = 1.5, MIN_ORDER = 5, HST = 0.13;   // prices are before HST
  const MAX = 5, BUDGET = 8.5 * 1024 * 1024;
  const picker = document.getElementById('p-files'), thumbs = document.getElementById('p-thumbs');
  const status = form.querySelector('.form-status'), btn = form.querySelector('button[type="submit"]');
  let photos = [];

  const say = (text, ok) => { status.hidden = !text; status.className = 'form-status ' + (ok ? 'ok' : 'err'); status.textContent = text; };

  const sizeBox = document.getElementById('p-size'), copiesBox = document.getElementById('p-copies'), totalBox = document.getElementById('p-total');
  const money = (n) => '$' + n.toFixed(2);

  // null until there is enough to price; total is 0 for sizes quoted by email
  function quote() {
    const copies = Math.floor(+copiesBox.value);
    if (!photos.length || !sizeBox.value || !(copies >= 1)) return null;
    const prints = photos.length * copies;
    if (sizeBox.value !== '4x6') return { prints, total: 0, text: "We'll email you a price before you pay.", record: 'To be quoted (' + prints + ')' };
    const sum = prints * PRICE_4X6, before = Math.max(MIN_ORDER, sum), n = prints + (prints > 1 ? ' prints' : ' print');
    const tax = Math.round(Math.round(before * 100) * HST) / 100, total = before + tax;   // rounded to the cent
    return { prints, total, text: 'Total: ' + money(total) + ' for ' + n + '. ' + (sum < MIN_ORDER ? money(before) + ' minimum' : money(before)) + ' + ' + money(tax) + ' HST.', record: money(total) + ' (' + n + ': ' + money(before) + ' + ' + money(tax) + ' HST)' };
  }
  function showTotal() { const q = quote(); totalBox.textContent = q ? q.text : 'Add photos and choose a size to see your total.'; }
  sizeBox.addEventListener('change', showTotal);
  copiesBox.addEventListener('input', showTotal);

  function draw() {
    showTotal();
    thumbs.replaceChildren(...photos.map((p, i) => {
      const box = document.createElement('div'), img = new Image(), x = document.createElement('button');
      img.src = p.url; img.alt = 'Photo ' + (i + 1);
      x.type = 'button'; x.textContent = 'Remove'; x.setAttribute('aria-label', 'Remove photo ' + (i + 1));
      x.onclick = () => { URL.revokeObjectURL(p.url); photos = photos.filter(q => q !== p); draw(); };
      box.append(img, x);
      return box;
    }));
  }

  const open = (url) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });

  picker.addEventListener('change', async () => {
    const files = [...picker.files];
    picker.value = '';
    let bad = 0, extra = 0;
    for (const file of files) {
      if (photos.length >= MAX) { extra++; continue; }
      const url = URL.createObjectURL(file);
      try { await open(url); photos.push({ file, url }); } catch (e) { URL.revokeObjectURL(url); bad++; }
    }
    draw();
    say(bad ? bad + (bad > 1 ? ' files' : ' file') + ' could not be opened. Please use JPEG or PNG.' : extra ? 'Up to 5 photos per order. Send a second order for the rest.' : '');
  });

  // Keep the original if it fits its share of the limit; otherwise save a smaller JPEG that still prints well.
  async function fit(p, limit) {
    if (p.file.size <= limit && p.file.type !== 'image/webp') return p.file;
    const img = await open(p.url);
    let side = 3600, quality = 0.92, blob;
    for (let n = 0; n < 9; n++) {
      const s = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
      const x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height);
      blob = await new Promise(r => c.toBlob(r, 'image/jpeg', quality));
      if (blob && blob.size <= limit) return blob;
      if (quality > 0.84) quality -= 0.05; else side = Math.round(side * 0.82);
    }
    throw new Error('too big');
  }

  const orderNumber = () => {
    const d = new Date(), A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(4));
    return 'KP-' + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + [...r].map(n => A[n % A.length]).join('');
  };

  const toBase64 = (blob) => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result.split(',')[1]); f.onerror = no; f.readAsDataURL(blob); });
  let order = '';   // kept after a failed try, so trying again can't create a second order

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (btn.disabled) return;
    if (!photos.length) { say('Add at least one photo first.'); picker.focus(); return; }
    if (!ENDPOINT) { say('Online orders open soon. For now, email your photos to studios@kilombostudios.ca with the size and number of copies.'); return; }
    btn.disabled = true; btn.textContent = 'Sending\u2026';
    say('Sending your photos. This can take a minute, so keep this page open.', true);
    try {
      order = order || orderNumber();
      const q = quote(), limit = BUDGET / photos.length, sent = [];
      for (const p of photos) { const blob = await fit(p, limit); sent.push({ type: blob.type, data: await toBase64(blob) }); }
      const fields = Object.fromEntries(new FormData(form).entries()), trap = fields._honey;
      delete fields._honey;
      Object.assign(fields, { 'Order Number': order, Total: q.record });
      // Plain text keeps the browser from sending a pre-check that Apps Script can't answer.
      const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ form: 'print', trap, fields, photos: sent }) });
      if (!(await res.json()).ok) throw new Error('refused');
      location.href = 'prints-confirmed.html?order=' + order + '&total=' + q.total.toFixed(2) + '&pay=' + (fields.Payment === 'At pickup' ? 'pickup' : 'etransfer');
    } catch (err) {
      reset();
      say('That didn\u2019t go through. Try again, or email your photos to studios@kilombostudios.ca.');
    }
  });

  function reset() { btn.disabled = false; btn.textContent = 'Place order'; }
  window.addEventListener('pageshow', (e) => { if (e.persisted) { order = ''; reset(); say(''); } });
})();
