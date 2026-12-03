(() => {
  const {
    types,
    order,
    AUTOFILL,
    ACCOUNT_NAMES,
    esc,
    formatNumber,
    formatMoney,
    formatDate,
    todayIso,
    statusTone,
    prepareRecord,
    blankLine,
    nextNumber,
    toNumber,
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
  const detailPath = location.pathname;

  const record = structuredClone(source || type.records[0]);
  if (mode === 'add') {
    record.id = '';
    record.status = 'Nháp';
    record.attachments = [];
    record.header[type.keys.number] = nextNumber(type);
    record.header[type.keys.date] = todayIso();
  }
  prepareRecord(type, record);

  const form = $('#recordForm');
  const lineHead = $('#lineHead');
  const lineBody = $('#lineBody');
  const footEl = $('#lineFoot');
  const summaryEl = $('#sumList');
  const tabList = $('#tabList');
  const tabPanels = $('#tabPanels');
  const numberOf = () => record.header[type.keys.number];

  const notify = (message, tone = 'info') => {
    const notice = $('#detailNotice');
    notice.textContent = message;
    notice.dataset.tone = tone;
    notice.hidden = false;
    clearTimeout(notify.timer);
    notify.timer = setTimeout(() => {
      notice.hidden = true;
    }, 3600);
  };

  const normalizeOptions = (options) => options.map((option) => (Array.isArray(option) ? option : [option, option]));

  const selectHtml = (attrs, options, current) => {
    const choices = [['', 'Chọn…'], ...normalizeOptions(options)];
    const optionTags = choices
      .map(([value, label]) => `<option value="${esc(value)}"${String(value) === String(current ?? '') ? ' selected' : ''}>${esc(label)}</option>`)
      .join('');
    return `<select ${attrs}>${optionTags}</select>`;
  };

  const controlHtml = (item, value, attrs) => {
    const disabled = isView ? ' disabled' : '';
    if (item.type === 'select') {
      return selectHtml(`${attrs}${item.numeric ? ' data-numeric' : ''}${disabled}`, item.options, value);
    }
    if (item.type === 'readonly') {
      return `<input type="text" value="${esc(value)}" ${attrs} readonly tabindex="-1">`;
    }
    const inputType = item.type === 'number' ? 'number' : item.type === 'date' ? 'date' : 'text';
    const step = inputType === 'number' ? ' step="any"' : '';
    return `<input type="${inputType}" value="${esc(value)}" ${attrs}${step}${disabled}>`;
  };

  const fieldHtml = (item, value) => {
    const id = `f-${item.key}`;
    const wrapper = item.span === 2 ? 'field span-2' : 'field';
    const required = item.required ? ' <span class="req" aria-hidden="true">*</span>' : '';
    return `<div class="${wrapper}"><label for="${id}">${esc(item.label)}${required}</label>${controlHtml(item, value, `id="${id}" data-h="${item.key}"`)}</div>`;
  };

  const fieldGrid = (fields) => `<div class="inv-grid inv-grid--4">${fields.map((item) => fieldHtml(item, record.header[item.key])).join('')}</div>`;

  const documentsHtml = (tab) => {
    const related = record.related || [];
    const rows = related
      .map((doc) => `<tr><th scope="row">${esc(doc.type)}</th><td>${esc(doc.number)}</td><td>${formatDate(doc.date)}</td><td class="num">${formatMoney(doc.amount)}</td><td><span class="doc-status${statusTone(doc.status) === 'success' ? '' : ' is-pending'}">${esc(doc.status)}</span></td></tr>`)
      .join('');
    const table = related.length
      ? `<table class="doc-table"><thead><tr><th scope="col">Loại chứng từ</th><th scope="col">Số</th><th scope="col">Ngày</th><th scope="col" class="num">Số tiền</th><th scope="col">Trạng thái</th></tr></thead><tbody>${rows}</tbody></table>`
      : '<p class="inv-hint">Chưa có chứng từ liên quan.</p>';
    if (!tab.attachments) return table;
    const files = record.attachments || [];
    const fileList = files.length
      ? `<ul class="attachment-list">${files.map((name) => `<li>${esc(name)}</li>`).join('')}</ul>`
      : '<p class="inv-hint">Chưa đính kèm chứng từ gốc.</p>';
    const upload = isView
      ? ''
      : '<div class="field"><label for="attachmentFile">Đính kèm chứng từ gốc (PDF, ảnh)</label><input id="attachmentFile" type="file" accept=".pdf,image/*" multiple></div>';
    return `${table}<div class="attachment-box"><h3 class="inv-subhead">Chứng từ gốc lưu trữ</h3>${fileList}${upload}</div>`;
  };

  const panelHtml = (tab) => {
    if (tab.kind === 'accounting') {
      const fields = tab.fields ? fieldGrid(tab.fields) : '';
      return `${fields}<p class="inv-hint">Định khoản tự động theo số liệu chứng từ${tab.fields ? ', đổi tài khoản ở trên để cập nhật' : ''}.</p><div class="t-chart" data-accounting-chart></div>`;
    }
    if (tab.kind === 'documents') return documentsHtml(tab);
    return fieldGrid(tab.fields);
  };

  const renderTabs = () => {
    tabList.innerHTML = type.tabs
      .map((tab, index) => `<button type="button" class="inv-tab" role="tab" id="tab-${tab.id}" data-tab="${tab.id}" aria-controls="panel-${tab.id}" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}">${esc(tab.label)}</button>`)
      .join('');
    tabPanels.innerHTML = type.tabs
      .map((tab, index) => `<div class="inv-tabpanel" role="tabpanel" id="panel-${tab.id}" aria-labelledby="tab-${tab.id}"${index ? ' hidden' : ''}>${panelHtml(tab)}</div>`)
      .join('');
  };

  const chartSide = (title, side, entries) => {
    const total = entries.reduce((sumValue, entry) => sumValue + toNumber(entry.amount), 0);
    const items = entries
      .map((entry) => `<li><span>${esc(entry.account)} · ${esc(entry.label || ACCOUNT_NAMES[entry.account] || '')}</span><b>${formatMoney(entry.amount)}</b></li>`)
      .join('');
    return `<section class="t-side t-side--${side}" aria-labelledby="t-${side}"><header class="t-side-title"><h3 id="t-${side}">${title}</h3></header><ul class="t-lines">${items}</ul><p class="t-total"><span>Tổng ${title}</span><b>${formatMoney(total)}</b></p></section>`;
  };

  const refreshAccounting = () => {
    const chart = $('[data-accounting-chart]');
    if (!chart) return;
    const { debit, credit } = type.accounting(record.lines, record.header);
    chart.innerHTML = chartSide('Nợ', 'debit', debit) + chartSide('Có', 'credit', credit);
  };

  const lineRowHtml = (line, index) => {
    const cells = type.lineColumns
      .map((column) => {
        const cls = column.cls ? ` class="${column.cls}"` : '';
        if (column.type === 'calc') {
          return `<td${cls}><span data-calc="${column.key}" data-line="${index}">${formatMoney(line[column.key])}</span></td>`;
        }
        const attrs = `data-l="${index}" data-k="${column.key}" aria-label="${esc(column.label)} dòng ${index + 1}"`;
        return `<td${cls}>${controlHtml(column, line[column.key], attrs)}</td>`;
      })
      .join('');
    const remove = isView
      ? ''
      : `<button type="button" class="remove-item" data-remove="${index}" aria-label="Xóa dòng ${index + 1}">×</button>`;
    return `<tr>${cells}<td class="col-remove">${remove}</td></tr>`;
  };

  const renderLines = () => {
    lineHead.innerHTML = `<tr>${type.lineColumns
      .map((column) => `<th scope="col"${column.cls ? ` class="${column.cls}"` : ''}>${esc(column.label)}</th>`)
      .join('')}<th scope="col" class="col-remove"><span class="sr-only">Thao tác</span></th></tr>`;
    lineBody.innerHTML = record.lines.length
      ? record.lines.map(lineRowHtml).join('')
      : `<tr><td class="line-empty" colspan="${type.lineColumns.length + 1}">Chưa có dòng nào. Nhấn “Thêm dòng” để nhập.</td></tr>`;
  };

  const renderFoot = () => {
    footEl.innerHTML = type
      .footTotals(record.lines, record.header)
      .map((total) => `<span class="${total.strong ? 'inv-table-grand' : ''}">${esc(total.label)}<b>${total.plain ? formatNumber(total.value) : formatMoney(total.value)}</b></span>`)
      .join('');
  };

  const renderSummary = () => {
    summaryEl.innerHTML = type
      .summaryLines(record.lines, record.header)
      .map((item) => {
        const value = item.text ?? (item.plain ? formatNumber(item.value) : formatMoney(item.value));
        return `<div class="sum-line${item.strong ? ' sum-line--total' : ''}"><span>${esc(item.label)}</span><b>${esc(value)}</b></div>`;
      })
      .join('');
  };

  const recalc = () => {
    prepareRecord(type, record);
    lineBody.querySelectorAll('[data-calc]').forEach((node) => {
      node.textContent = formatMoney(record.lines[Number(node.dataset.line)][node.dataset.calc]);
    });
    renderFoot();
    renderSummary();
    refreshAccounting();
  };

  const applyAutofill = (key, value) => {
    const rule = AUTOFILL[key];
    if (!rule) return;
    const partner = rule.list.find((item) => item.name === value);
    Object.entries(rule.map).forEach(([target, source]) => {
      if (!type.header.some((item) => item.key === target)) return;
      record.header[target] = partner ? partner[source] : '';
      $(`#f-${target}`).value = record.header[target];
    });
  };

  const readValue = (element) => (element.type === 'number' || element.dataset.numeric !== undefined
    ? toNumber(element.value)
    : element.value);

  form.addEventListener('input', (event) => {
    const element = event.target;
    if (element.dataset.h) {
      record.header[element.dataset.h] = readValue(element);
      applyAutofill(element.dataset.h, element.value);
    } else if (element.dataset.k) {
      record.lines[Number(element.dataset.l)][element.dataset.k] = readValue(element);
    } else {
      return;
    }
    recalc();
  });

  tabList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-tab]');
    if (!button) return;
    tabList.querySelectorAll('[data-tab]').forEach((tab) => {
      const active = tab === button;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    tabPanels.querySelectorAll('[role="tabpanel"]').forEach((panel) => {
      panel.hidden = panel.id !== `panel-${button.dataset.tab}`;
    });
  });

  lineBody.addEventListener('click', (event) => {
    const button = event.target.closest('[data-remove]');
    if (!button) return;
    record.lines.splice(Number(button.dataset.remove), 1);
    renderLines();
    recalc();
  });

  $('#addLine').addEventListener('click', () => {
    record.lines.push(blankLine(type));
    renderLines();
    recalc();
  });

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
    const cell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const body = [headers, ...rows].map((items) => items.map(cell).join(',')).join('\r\n');
    const link = document.createElement('a');
    const url = URL.createObjectURL(new Blob([`\uFEFF${body}`], { type: 'text/csv;charset=utf-8' }));
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const importableColumns = () => type.lineColumns.filter((column) => column.type !== 'calc');

  $('#downloadTemplate').addEventListener('click', () => {
    downloadCsv(`${type.numberPrefix}-mau-nhap-chi-tiet.csv`, importableColumns().map((column) => column.label), []);
  });

  $('#exportLines').addEventListener('click', () => {
    downloadCsv(
      `${numberOf() || 'chi-tiet'}.csv`,
      type.lineColumns.map((column) => column.label),
      record.lines.map((line) => type.lineColumns.map((column) => line[column.key])),
    );
  });

  $('#importLines').addEventListener('click', () => $('#lineFile').click());

  $('#lineFile').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    const [headers = [], ...dataRows] = parseCsv((await file.text()).replace(/^\uFEFF/, ''));
    const columns = importableColumns();
    const positions = columns.map((column) => headers.findIndex((header) => header.trim().toLowerCase() === column.label.toLowerCase()));
    if (positions.every((position) => position < 0)) {
      notify('Không nhận diện được cột nào. Hãy tải file mẫu để nhập đúng tên cột.', 'error');
      return;
    }
    const imported = dataRows
      .map((cells) => columns.reduce((line, column, index) => {
        const position = positions[index];
        if (position < 0) return line;
        const raw = (cells[position] ?? '').trim();
        line[column.key] = column.type === 'number' || column.numeric ? toNumber(raw.replace(/[^\d-]/g, '')) : raw;
        return line;
      }, blankLine(type)))
      .filter((line) => String(line[columns[0].key] ?? '').trim());
    if (!imported.length) {
      notify('File không có dòng hàng hợp lệ.', 'error');
      return;
    }
    record.lines.push(...imported);
    renderLines();
    recalc();
    notify(`Đã nhập ${imported.length} dòng từ ${file.name}.`);
  });

  $('#exitRecord').addEventListener('click', () => {
    location.href = `${listPath}?type=${typeKey}`;
  });

  $('#editRecord').addEventListener('click', () => {
    location.href = `${detailPath}?${new URLSearchParams({ type: typeKey, mode: 'edit', id: source.id })}`;
  });

  $('#saveRecord').addEventListener('click', () => {
    if (!String(record.header[type.keys.partner] ?? '').trim()) {
      notify(`Chưa chọn ${type.partnerLabel.toLowerCase()}.`, 'error');
      return;
    }
    const itemColumn = type.lineColumns[0];
    if (!record.lines.some((line) => String(line[itemColumn.key] ?? '').trim())) {
      notify(`Cần ít nhất một dòng có ${itemColumn.label.toLowerCase()}.`, 'error');
      return;
    }
    notify(`Đã lưu ${type.label.toLowerCase()} ${numberOf()} (dữ liệu demo, chưa ghi vào máy chủ).`);
  });

  $('#deleteRecord').addEventListener('click', () => {
    if (!window.confirm(`Xóa ${type.label.toLowerCase()} ${numberOf()}?`)) return;
    location.href = `${listPath}?type=${typeKey}`;
  });

  const renderPage = () => {
    const label = type.label.toLowerCase();
    document.title = `${type.label} | VietLedger`;
    $('#typeCrumb').textContent = `NHẬP LIỆU • BÁN HÀNG • ${type.label.toUpperCase()}`;
    $('#pageTitle').textContent = isView
      ? `${type.label} ${numberOf()}`
      : mode === 'add'
        ? `Thêm ${label}`
        : `Sửa ${label} ${numberOf()}`;
    $('#modeBadge').textContent = { add: 'Thêm mới', edit: 'Đang sửa', view: 'Xem' }[mode];
    $('#typeDescription').textContent = type.description;
    $('#editRecord').hidden = !isView;
    $('#saveRecord').hidden = isView;
    $('#deleteRecord').hidden = mode !== 'edit';
    $('#addLine').hidden = isView;
    $('#importLines').hidden = isView || !type.importable;
    $('#downloadTemplate').hidden = isView || !type.importable;
  };

  $('#headerFields').innerHTML = type.header.map((item) => fieldHtml(item, record.header[item.key])).join('');
  renderTabs();
  renderLines();
  recalc();
  renderPage();
})();
