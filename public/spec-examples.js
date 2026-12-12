// Isolated fast-entry rules. No app state, storage or network.
(() => {
  // Header synonyms → field keys. A header row maps columns by name, in any order.
  var SYN = [[/^(code|ref|reference #|spec code|tag)$/, 'ref'], [/^(item|name|product|item name)$/, 'name'], [/^(category|type)$/, 'category'],
    [/^(supplier|vendor|manufacturer|mfr|brand)$/, 'supplier'], [/^(model|model #|model no\.?|sku|product code)$/, 'model'],
    [/^(dimensions|dims|size)$/, 'dims'], [/^(finish|color|colour|material)$/, 'finish'], [/^(qty|quantity|count)$/, 'qty'],
    [/^(unit price|price|cost|unit cost|price ea)$/, 'price'], [/^(area|area name|room|location|space)$/, 'alloc'],
    [/^(lead|lead time|leadtime)$/, 'lead'], [/^status$/, 'status'], [/^(total|ext\. price|extended)$/, 'total']];
  function headerKeys(row) {
    var keys = row.map(function (h) {
      var t = h.trim().toLowerCase(), hit = SYN.find(function (s) { return s[0].test(t); });
      return hit ? hit[1] : null;
    });
    return keys.filter(Boolean).length >= 2 && row.every(function (h, i) { return keys[i] || !h.trim(); }) ? keys : null;
  }
  function parseQty(raw) {
    var s = String(raw == null ? '' : raw).trim().toLowerCase();
    if (!s) return null;
    var m = s.match(/^[x×]?\s*(\d+)\s*(x|×|pcs?|ea|units?)?$/);
    return m ? parseInt(m[1], 10) : NaN;
  }

  // Keep the grid's TSV reader and header match. Expose just three columns.
  function readRows(text) {
    var data = text.replace(/\r/g, '').replace(/\n+$/, '').split('\n').map(function (l) { return l.split('\t'); });
    var head = data.length > 1 ? headerKeys(data[0]) : null;
    if (head) data.shift();

    const keys = ['name','supplier','qty'];
    if (!head || head.length !== 3 || !keys.every(k => head.includes(k)) ||
        !data.length || data.length > 20 || data.some(row => row.length !== 3)) return null;
    return data.map(row => keys.map(key => row[head.indexOf(key)].trim()));
  }

  // Portfolio view. Render user input only as text and native field values.
  class EntryGrid extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const root = this.attachShadow({mode:'open'});
      root.innerHTML = `<style>
        :host{display:block;min-width:0;margin:24px 0 36px;color:#242132;background:white;border:1px solid #d6d3df;border-radius:10px;overflow:hidden;font:15px/1.45 Arial,sans-serif;letter-spacing:normal}
        *{box-sizing:border-box}
        header,footer{display:flex;gap:12px;align-items:center;flex-wrap:wrap;justify-content:space-between;padding:12px 16px}
        header{background:#f2effb}
        footer{border-top:1px solid #e5e2ed;color:#544d66;font-size:14px}
        footer span{flex:1 1 160px}
        div{padding:16px}
        button,input,textarea{color:inherit;font:inherit;font-size:16px;border:1px solid #bdb9ca;border-radius:6px;padding:8px;background:white}
        textarea,input{display:block;width:100%;min-width:0}
        textarea{margin-top:8px;white-space:pre;tab-size:8;overflow:auto;resize:vertical;line-height:1.6;font-family:monospace}
        button{cursor:pointer;font-size:14px;font-weight:600;padding:10px 12px}
        button:hover{border-color:#6845b5}
        footer button{background:#6243b2;color:#fff;border-color:#6243b2}
        footer button:hover{background:#49298e}
        :focus-visible{outline:3px solid #8866c8;outline-offset:2px}
        table{width:100%;border-collapse:collapse;table-layout:fixed;text-align:left;font-size:14px}
        th,td{padding:9px 5px;border-bottom:1px solid #e9e6ef;overflow-wrap:anywhere}
        th{color:#534d65;font-weight:500;background:#f8f7fb}
        input[aria-invalid=true]{background:#fff3ef;border-color:#a52b24}
        small:not(:empty){display:block;margin-top:7px;color:#9c2c24;font-size:13px}
        [hidden]{display:none}
      </style>
      <header><strong>Spreadsheet import</strong><button type="button" id="reset">Reset sample</button></header>
      <div>
        <label>Use these rows or paste up to 20 tab-separated rows with item, supplier and quantity headers in any order.
          <textarea rows="4" wrap="off" maxlength="12000" spellcheck="false" aria-label="Spreadsheet rows"></textarea>
        </label>
        <table hidden aria-label="Imported specifications"><thead><tr><th>Item</th><th>Supplier</th><th>Qty</th></tr></thead><tbody></tbody></table>
      </div>
      <footer><span role="status"></span><button type="button" id="action">Import rows</button></footer>`;
      const find = selector => root.querySelector(selector);
      const table = find('table'), area = find('textarea'), action = find('#action');
      const status = find('[role=status]');
      function source(reset) {
        if (reset) area.value = 'Vendor\tCount\tProduct\nFlos\t8 pcs\tPendant\nKnoll\tsix\tChair';
        find('label').hidden = false;
        table.hidden = true;
        find('tbody').replaceChildren();
        action.textContent = 'Import rows';
        status.textContent = reset ? 'Look for the quantity that needs a correction.' : 'Import undone. Your source rows are unchanged.';
      }
      function check() {
        let errors = 0, blanks = 0;
        for (const input of table.querySelectorAll('input')) {
          const qty = parseQty(input.value);
          const bad = Number.isNaN(qty);
          input.setAttribute('aria-invalid', String(bad));
          input.nextElementSibling.textContent = bad ? 'Whole number, e.g. 4' : '';
          if (bad) errors++;
          if (qty === null) blanks++;
        }
        status.textContent = 'Headers matched. ' + (errors ? errors+' to fix.' : blanks ? blanks+' left blank.' : 'All quantities valid.');
      }
      function show() {
        const rows = readRows(area.value);
        if (!rows) {
          status.textContent = 'Check the three headers and include 1–20 complete tab-separated rows.';
          area.focus();
          return;
        }
        find('label').hidden = true;
        table.hidden = false;
        action.textContent = 'Undo import';
        for (const [name,supplier,raw] of rows) {
          const tr = find('tbody').insertRow();
          tr.insertCell().textContent = name;
          tr.insertCell().textContent = supplier;
          const cell = tr.insertCell(), input = document.createElement('input');
          const error = document.createElement('small');
          error.id = 'error-'+tr.rowIndex;
          input.setAttribute('aria-label',(name || 'Row '+tr.rowIndex)+' quantity');
          input.setAttribute('aria-describedby',error.id);
          function normalize() {
            const value = parseQty(input.value);
            if (Number.isFinite(value)) input.value = String(value);
          }
          input.value = raw;
          normalize();
          input.oninput = check;
          input.onchange = normalize;
          cell.append(input,error);
        }
        check();
        table.querySelector('[aria-invalid=true]')?.focus({preventScroll:true});
      }
      find('#reset').onclick = () => source(true);
      action.onclick = () => table.hidden ? show() : source(false);
      source(true);
    }
  }
  customElements.define('spec-entry',EntryGrid);
})();

// The site's auto-preview observer handles visibility and motion preferences.
document.querySelectorAll('.spec-recording').forEach(player => {
  const video = player.querySelector('video');
  const button = player.querySelector('.spec-play');
  // Pick one edit on load to keep playback continuous through rotation.
  if (matchMedia('(max-width: 640px)').matches) {
    player.classList.add('spec-closeup');
    video.poster = video.dataset.still;
    video.src = video.dataset.closeup;
  }
  const syncButton = () => {
    const action = video.paused ? (video.currentTime ? 'Resume' : 'Play') : 'Pause';
    button.textContent = action;
    button.setAttribute('aria-label', action + ' Spec board video');
  };
  video.controls = false;
  button.hidden = false;
  syncButton();
  video.addEventListener('play', syncButton);
  video.addEventListener('pause', syncButton);
  button.addEventListener('click', () => {
    if (!video.paused) video.pause();
    else video.play().catch(() => { video.controls = true; });
  });
});
