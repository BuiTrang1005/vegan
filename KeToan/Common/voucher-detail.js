(() => {
  const {
    types, order, AUTOFILL, ACCOUNT_NAMES, PAYMENT_METHODS, esc, formatNumber, formatMoney, formatFx,
    formatDate, todayIso, statusTone, prepareRecord, blankLine, nextNumber, toNumber,
  } = window.VoucherTypes;

  const $ = (selector) => document.querySelector(selector);
  const params = new URLSearchParams(location.search);
  const typeKey = types[params.get('type')] ? params.get('type') : order[0];
  const type = types[typeKey];
  const source = type.records.find((item) => item.id === params.get('id')) || null;
  const requestedMode = params.get('mode');
  const mode = source && (requestedMode === 'view' || requestedMode === 'edit') ? requestedMode : 'add';
  const isView = mode === 'view';
  const listPath = '/KeToan/Nhập%20liệu/Bán%20hàng/Chứng%20từ%20bán%20hàng/';

  const record = structuredClone(source || type.records[0]);
  if (mode === 'add') {
    record.id = '';
    record.status = 'Nháp';
    record.attachments = [];
    record.header[type.keys.number] = nextNumber(type);
    record.header[type.keys.date] = todayIso();
  }
  record.payments ??= [];
  record.related ??= [];
  record.attachments ??= [];
  prepareRecord(type, record);

  const form = $('#recordForm');
  const lineHead = $('#lineHead');
  const lineBody = $('#lineBody');
  const lineFoot = $('#lineFoot');
  const sumList = $('#sumList');
  const tabList = $('#tabList');
  const tabPanels = $('#tabPanels');
  const paymentBody = $('#paymentBody');
  const disabledAttr = isView ? ' disabled' : '';

  const notify = (message, tone = 'info') => {
    const notice = $('#detailNotice');
    notice.textContent = message;
    notice.dataset.tone = tone;
    notice.hidden = false;
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => { notice.hidden = true; }, 4200);
  };

  const normalizeOptions = (options) => options.map((option) => (Array.isArray(option) ? option : [option, option]));

  const selectHtml = (attrs, options, current) => {
    const choices = [['', 'Chọn…'], ...normalizeOptions(options)];
    return `<select ${attrs}>${choices.map(([value, label]) => `<option value="${esc(value)}"${String(value) === String(current ?? '') ? ' selected' : ''}>${esc(label)}</option>`).join('')}</select>`;
  };

  const controlHtml = (item, value, attrs) => {
    if (item.type === 'select') return selectHtml(`${attrs}${item.numeric ? ' data-numeric' : ''}${disabledAttr}`, item.options, value);
    if (item.type === 'check') return `<input type="checkbox" ${attrs}${value ? ' checked' : ''}${disabledAttr}>`;
    if (item.type === 'readonly') return `<input type="text" value="${esc(value)}" ${attrs} readonly tabindex="-1">`;
    const inputType = item.type === 'number' ? 'number' : item.type === 'date' ? 'date' : 'text';
    return `<input type="${inputType}" value="${esc(value)}" ${attrs}${inputType === 'number' ? ' step="any"' : ''}${disabledAttr}>`;
  };

  const radioHtml = (item, value) => `<fieldset class="field span-2 radio-field"><legend class="field-caption">${esc(item.label)}</legend><div class="radio-cards">${item.options.map((option) => `<label class="radio-card" data-tone="${option.tone}"><input type="radio" name="h-${item.key}" value="${esc(option.value)}" data-h="${item.key}"${String(option.value) === String(value ?? '') ? ' checked' : ''}${disabledAttr}><span class="radio-card-title">${esc(option.label)}</span><span class="radio-card-hint">${esc(option.hint)}</span></label>`).join('')}</div></fieldset>`;

  const fieldHtml = (item, value) => {
    if (item.type === 'radio') return radioHtml(item, value);
    const id = `f-${item.key}`;
    const wrapper = item.span === 2 ? 'field span-2' : 'field';
    const required = item.required ? ' <span class="req" aria-hidden="true">*</span>' : '';
    return `<div class="${wrapper}"><label for="${id}">${esc(item.label)}${required}</label>${controlHtml(item, value, `id="${id}" data-h="${item.key}"`)}</div>`;
  };

  const fieldGrid = (fields) => `<div class="inv-grid inv-grid--4">${fields.map((item) => fieldHtml(item, record.header[item.key])).join('')}</div>`;

  const renderBanner = () => {
    const banner = $('#headerBanner');
    const text = type.banner ? type.banner(record) : '';
    banner.textContent = text;
    banner.hidden = !text;
  };

  const renderHeader = () => {
    $('#headerFields').innerHTML = type.header.map((item) => fieldHtml(item, record.header[item.key])).join('');
    renderBanner();
  };

  const documentsHtml = (tab) => {
    const rows = record.related.map((doc) => `<tr><th scope="row">${esc(doc.type)}</th><td>${esc(doc.number)}</td><td>${formatDate(doc.date)}</td><td class="num">${formatMoney(doc.amount)}</td><td><span class="doc-status${statusTone(doc.status) === 'success' ? '' : ' is-pending'}">${esc(doc.status)}</span></td></tr>`).join('');
    const table = record.related.length
      ? `<table class="doc-table"><thead><tr><th scope="col">Loại chứng từ</th><th scope="col">Số</th><th scope="col">Ngày</th><th scope="col" class="num">Số tiền</th><th scope="col">Trạng thái</th></tr></thead><tbody>${rows}</tbody></table>`
      : '<p class="inv-hint">Chưa có chứng từ liên quan.</p>';
    const attachments = tab.attachments
      ? `<div class="attachment-box"><h4 class="inv-subhead">Chứng từ gốc đính kèm</h4>${record.attachments.length ? `<ul class="attachment-list">${record.attachments.map((name) => `<li>${esc(name)}</li>`).join('')}</ul>` : '<p class="inv-hint">Chưa đính kèm chứng từ gốc.</p>'}${isView ? '' : '<div class="field"><label for="attachmentFile">Đính kèm chứng từ gốc (PDF, ảnh)</label><input id="attachmentFile" type="file" accept=".pdf,image/*" multiple></div>'}</div>`
      : '';
    return `<h4 class="inv-subhead">Chứng từ liên quan</h4>${table}${attachments}`;
  };

  const panelHtml = (tab) => {
    const parts = [];
    if (tab.fields) parts.push(fieldGrid(tab.fields));
    if (tab.accounting) parts.push(`<p class="inv-hint">Định khoản tự động theo số liệu chứng từ${tab.fields ? ', đổi tài khoản ở trên để cập nhật' : ''}.</p><div class="t-chart" data-accounting-chart></div>`);
    if (tab.documents) parts.push(documentsHtml(tab));
    return parts.join('');
  };

  const renderTabs = () => {
    tabList.innerHTML = type.tabs.map((tab, index) => `<button type="button" class="inv-tab" role="tab" id="tab-${tab.id}" data-tab="${tab.id}" aria-controls="panel-${tab.id}" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}">${esc(tab.label)}</button>`).join('');
    tabPanels.innerHTML = type.tabs.map((tab, index) => `<div class="inv-tabpanel" role="tabpanel" id="panel-${tab.id}" aria-labelledby="tab-${tab.id}"${index ? ' hidden' : ''}>${panelHtml(tab)}</div>`).join('');
  };

  const renderLineHead = () => {
    const groups = [];
    type.lineColumns.forEach((column) => {
      const name = column.group ?? '';
      const last = groups.at(-1);
      if (last && last.name === name) last.span += 1;
      else groups.push({ name, span: 1 });
    });
    const groupCells = groups.map((group) => `<th scope="colgroup" colspan="${group.span}" class="group-cell">${esc(group.name)}</th>`).join('');
    const columnCells = type.lineColumns.map((column) => `<th scope="col"${column.cls ? ` class="${column.cls}"` : ''}>${esc(column.label)}</th>`).join('');
    lineHead.innerHTML = `<tr class="group-row">${groupCells}<th class="col-remove" scope="col"></th></tr><tr>${columnCells}<th class="col-remove" scope="col"><span class="sr-only">Thao tác</span></th></tr>`;
  };

  const calcText = (column, value) => (column.format === 'fx' ? formatFx(value) : formatMoney(value));

  const cellHtml = (column, line, index) => {
    const cls = column.cls ? ` class="${column.cls}"` : '';
    if (column.type === 'calc') return `<td${cls}><span data-calc="${column.key}" data-line="${index}">${calcText(column, line[column.key])}</span></td>`;
    const attrs = `data-l="${index}" data-k="${column.key}" aria-label="${esc(column.label)} dòng ${index + 1}"`;
    return `<td${cls}>${controlHtml(column, line[column.key], attrs)}</td>`;
  };

  const lineRowHtml = (line, index) => `<tr>${type.lineColumns.map((column) => cellHtml(column, line, index)).join('')}<td class="col-remove">${isView ? '' : `<button type="button" class="remove-item" data-remove="${index}" aria-label="Xóa dòng ${index + 1}">×</button>`}</td></tr>`;

  const renderLines = () => {
    renderLineHead();
    lineBody.innerHTML = record.lines.length
      ? record.lines.map(lineRowHtml).join('')
      : `<tr><td class="line-empty" colspan="${type.lineColumns.length + 1}">Chưa có dòng nào. Nhấn “Thêm dòng” để nhập.</td></tr>`;
  };

  const renderFoot = () => {
    lineFoot.innerHTML = type.footTotals(record).map((item) => `<span class="${item.strong ? 'inv-table-grand' : ''}">${esc(item.label)}<b>${item.plain ? formatNumber(item.value) : formatMoney(item.value)}</b></span>`).join('');
  };

  const renderSummary = () => {
    sumList.innerHTML = type.summaryLines(record).map((item) => {
      const classes = `sum-line${item.strong ? ' sum-line--total' : ''}${item.tone === 'due' ? ' sum-line--due' : ''}`;
      const value = item.text !== undefined ? esc(item.text) : item.plain ? formatNumber(item.value) : formatMoney(item.value);
      return `<div class="${classes}"><span>${esc(item.label)}</span><b>${value}</b></div>`;
    }).join('');
  };

  const paymentRowHtml = (payment, index) => `<tr><td>${selectHtml(`data-p="${index}" data-pk="method" aria-label="Hình thức thanh toán dòng ${index + 1}"${disabledAttr}`, PAYMENT_METHODS, payment.method)}</td><td class="num"><input type="number" step="any" value="${esc(payment.amount)}" data-p="${index}" data-pk="amount" aria-label="Số tiền dòng ${index + 1}"${disabledAttr}></td><td><input type="text" value="${esc(payment.reference)}" data-p="${index}" data-pk="reference" aria-label="Số chứng từ thanh toán dòng ${index + 1}"${disabledAttr}></td><td class="col-remove">${isView ? '' : `<button type="button" class="remove-item" data-premove="${index}" aria-label="Xóa hình thức ${index + 1}">×</button>`}</td></tr>`;

  const renderPayments = () => {
    if (!type.payments) return;
    paymentBody.innerHTML = record.payments.length
      ? record.payments.map(paymentRowHtml).join('')
      : '<tr><td class="line-empty" colspan="4">Chưa có hình thức thanh toán.</td></tr>';
  };

  const chartSide = (title, side, entries = []) => {
    const total = entries.reduce((sum, entry) => sum + toNumber(entry.amount), 0);
    const rows = entries.map((entry) => `<li><span>${esc(entry.account)} · ${esc(entry.label ?? ACCOUNT_NAMES[entry.account] ?? '')}</span><b>${formatMoney(entry.amount)}</b></li>`).join('');
    return `<section class="t-side t-side--${side}" aria-labelledby="t-${side}"><header class="t-side-title"><h3 id="t-${side}">${title}</h3></header><ul class="t-lines">${rows}</ul><p class="t-total"><span>Tổng ${title}</span><b>${formatMoney(total)}</b></p></section>`;
  };

  const refreshAccounting = () => {
    const chart = $('[data-accounting-chart]');
    if (!chart || !type.accounting) return;
    const { debit, credit } = type.accounting(record);
    chart.innerHTML = chartSide('Nợ', 'debit', debit) + chartSide('Có', 'credit', credit);
  };

  const recalc = () => {
    prepareRecord(type, record);
    lineBody.querySelectorAll('[data-calc]').forEach((node) => {
      const column = type.lineColumns.find((item) => item.key === node.dataset.calc);
      node.textContent = calcText(column, record.lines[Number(node.dataset.line)][column.key]);
    });
    renderFoot();
    renderSummary();
    refreshAccounting();
    renderBanner();
  };

  const applyAutofill = (key, value) => {
    const rule = AUTOFILL[key];
    if (!rule) return;
    const partner = rule.list.find((item) => item.name === value);
    Object.entries(rule.map).forEach(([target, sourceKey]) => {
      if (!type.header.some((item) => item.key === target)) return;
      record.header[target] = partner ? partner[sourceKey] : '';
      const input = $(`#f-${target}`);
      if (input) input.value = record.header[target];
    });
  };

  const toValue = (element) => {
    if (element.type === 'checkbox') return element.checked;
    if (element.type === 'number' || element.dataset.numeric !== undefined) return toNumber(element.value);
    return element.value;
  };

  const handleChange = (element) => {
    if (element.dataset.h) {
      record.header[element.dataset.h] = element.type === 'radio' ? element.value : toValue(element);
      applyAutofill(element.dataset.h, element.value);
    } else if (element.dataset.k) {
      record.lines[Number(element.dataset.l)][element.dataset.k] = toValue(element);
    } else if (element.dataset.pk) {
      const payment = record.payments[Number(element.dataset.p)];
      payment[element.dataset.pk] = element.dataset.pk === 'amount' ? toNumber(element.value) : element.value;
    } else {
      return;
    }
    recalc();
  };

  const remainingDue = () => {
    const due = type.summaryLines(record).find((item) => item.tone === 'due');
    return due ? Math.max(0, due.value) : 0;
  };

  const parseCsv = (text) => {
    const rows = [];
    let row = [];
    let cell = '';
    let quoted = false;
    for (let index = 0; index < text.length; index += 1) {
      const char = text[index];
      if (quoted) {
        if (char === '"' && text[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else if (char === '"') {
          quoted = false;
        } else {
          cell += char;
        }
      } else if (char === '"') {
        quoted = true;
      } else if (char === ',' || char === ';') {
        row.push(cell);
        cell = '';
      } else if (char === '\n') {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = '';
      } else if (char !== '\r') {
        cell += char;
      }
    }
    row.push(cell);
    rows.push(row);
    return rows.filter((items) => items.some((item) => item.trim()));
  };

  const downloadCsv = (filename, headers, rows) => {
    const escapeCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const body = [headers, ...rows].map((row) => row.map(escapeCell).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([`\uFEFF${body}`], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const importColumns = type.lineColumns.filter((column) => column.type !== 'calc');

  const applyMode = () => {
    document.title = `${type.label} | VietLedger`;
    const number = record.header[type.keys.number];
    $('#typeCrumb').textContent = `NHẬP LIỆU • BÁN HÀNG • ${type.label.toUpperCase()}`;
    $('#pageTitle').textContent = isView
      ? `${type.label} ${number}`
      : mode === 'add'
        ? `Thêm ${type.label.toLowerCase()}`
        : `Sửa ${type.label.toLowerCase()} ${number}`;
    $('#modeBadge').textContent = { add: 'Thêm mới', edit: 'Đang sửa', view: 'Xem' }[mode];
    $('#typeDescription').textContent = type.description;
    $('#editRecord').hidden = !isView;
    $('#saveRecord').hidden = isView;
    $('#deleteRecord').hidden = mode !== 'edit';
    $('#addLine').hidden = isView;
    $('#importLines').hidden = isView || !type.importable;
    $('#downloadTemplate').hidden = isView || !type.importable;
    $('#paymentCard').hidden = !type.payments;
    $('#addPayment').hidden = isView;
  };

  const activateTab = (tabId) => {
    tabList.querySelectorAll('[data-tab]').forEach((tab) => {
      const active = tab.dataset.tab === tabId;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    tabPanels.querySelectorAll('[role="tabpanel"]').forEach((panel) => {
      panel.hidden = panel.id !== `panel-${tabId}`;
    });
  };

  tabList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-tab]');
    if (button) activateTab(button.dataset.tab);
  });

  form.addEventListener('input', (event) => handleChange(event.target));
  form.addEventListener('change', (event) => {
    if (event.target.type === 'radio') handleChange(event.target);
  });

  $('#addLine').addEventListener('click', () => {
    record.lines.push(blankLine(type));
    renderLines();
    recalc();
  });

  lineBody.addEventListener('click', (event) => {
    const button = event.target.closest('[data-remove]');
    if (!button) return;
    record.lines.splice(Number(button.dataset.remove), 1);
    renderLines();
    recalc();
  });

  $('#addPayment').addEventListener('click', () => {
    record.payments.push({ method: 'CK', amount: remainingDue(), reference: '' });
    renderPayments();
    recalc();
  });

  paymentBody.addEventListener('click', (event) => {
    const button = event.target.closest('[data-premove]');
    if (!button) return;
    record.payments.splice(Number(button.dataset.premove), 1);
    renderPayments();
    recalc();
  });

  $('#importLines').addEventListener('click', () => $('#lineFile').click());

  $('#lineFile').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    const text = (await file.text()).replace(/^\uFEFF/, '');
    const [headers = [], ...dataRows] = parseCsv(text);
    const positions = importColumns.map((column) => headers.findIndex((header) => header.trim().toLowerCase() === column.label.toLowerCase()));
    if (positions.every((position) => position < 0)) {
      notify('Không nhận diện được cột nào. Hãy tải file mẫu để nhập đúng tên cột.', 'error');
      return;
    }
    const keyColumn = importColumns[0].key;
    const imported = dataRows
      .map((cells) => importColumns.reduce((line, column, index) => {
        const position = positions[index];
        if (position < 0) return line;
        const raw = (cells[position] ?? '').trim();
        line[column.key] = column.type === 'number' || column.numeric ? toNumber(raw.replace(/[^\d-]/g, '')) : raw;
        return line;
      }, blankLine(type)))
      .filter((line) => String(line[keyColumn] ?? '').trim());
    if (!imported.length) {
      notify('File không có dòng hàng hợp lệ.', 'error');
      return;
    }
    record.lines.push(...imported);
    renderLines();
    recalc();
    notify(`Đã nhập ${imported.length} dòng từ ${file.name}.`);
  });

  $('#downloadTemplate').addEventListener('click', () => {
    downloadCsv(`${type.numberPrefix}-mau-chi-tiet.csv`, importColumns.map((column) => column.label), []);
  });

  $('#exportLines').addEventListener('click', () => {
    const headers = type.lineColumns.map((column) => column.label);
    const rows = record.lines.map((line) => type.lineColumns.map((column) => line[column.key]));
    downloadCsv(`${record.header[type.keys.number] || 'chi-tiet'}.csv`, headers, rows);
  });

  $('#printReport').addEventListener('click', () => {
    const opened = window.VoucherReport.open(type, record);
    if (!opened) notify('Trình duyệt đang chặn cửa sổ in. Hãy cho phép pop-up rồi thử lại.', 'error');
  });

  $('#saveRecord').addEventListener('click', () => {
    const partnerKey = type.keys.partner;
    if (!String(record.header[partnerKey] ?? '').trim()) {
      notify(`Chưa chọn ${type.partnerLabel.toLowerCase()}.`, 'error');
      return;
    }
    const keyColumn = type.lineColumns[0].key;
    if (!record.lines.some((line) => String(line[keyColumn] ?? '').trim())) {
      notify(`Cần ít nhất một dòng có ${type.lineColumns[0].label.toLowerCase()}.`, 'error');
      return;
    }
    notify(`Đã lưu ${type.label.toLowerCase()} ${record.header[type.keys.number]} (dữ liệu demo, chưa ghi vào máy chủ).`);
  });

  $('#deleteRecord').addEventListener('click', () => {
    if (!window.confirm(`Xóa ${type.label.toLowerCase()} ${record.header[type.keys.number]}?`)) return;
    location.href = `${listPath}?type=${typeKey}`;
  });

  $('#editRecord').addEventListener('click', () => {
    location.href = `${location.pathname}?${new URLSearchParams({ type: typeKey, mode: 'edit', id: source.id })}`;
  });

  $('#exitRecord').addEventListener('click', () => {
    location.href = `${listPath}?type=${typeKey}`;
  });

  renderHeader();
  renderTabs();
  renderLines();
  renderPayments();
  recalc();
  applyMode();
})();
