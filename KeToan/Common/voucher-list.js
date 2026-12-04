(() => {
  const { types, order, esc, formatMoney, formatDate, statusTone, prepareRecord } = window.VoucherTypes;

  const $ = (selector) => document.querySelector(selector);
  const params = new URLSearchParams(location.search);
  const typeKey = types[params.get('type')] ? params.get('type') : order[0];
  const type = types[typeKey];
  const detailPath = '/KeToan/Nhập%20liệu/Bán%20hàng/Chi%20tiết%20chứng%20từ%20bán%20hàng/';

  const openDetail = (mode, row) => {
    const query = new URLSearchParams({ type: typeKey, mode });
    if (row) query.set('id', row.id);
    location.href = `${detailPath}?${query}`;
  };

  const rows = type.records.map((record) => {
    prepareRecord(type, record);
    return {
      id: record.id,
      date: record.header[type.keys.date],
      number: record.header[type.keys.number],
      partner: record.header[type.keys.partner] ?? '',
      total: type.total(record),
      status: record.status,
      header: record.header,
    };
  });

  const columns = [
    { key: 'date', label: type.dateLabel, render: (row) => formatDate(row.date) },
    { key: 'number', label: type.numberLabel, render: (row) => `<b class="doc-number">${esc(row.number)}</b>` },
    { key: 'partner', label: type.partnerLabel, render: (row) => esc(row.partner) },
    { key: 'total', label: 'Giá trị', render: (row) => `<b>${formatMoney(row.total)}</b>` },
    { key: 'status', label: 'Trạng thái', render: (row) => `<span class="status ${statusTone(row.status)}">${esc(row.status)}</span>` },
  ];

  const grid = new window.LedgerDataGrid({
    table: '[data-grid]',
    rows,
    columns,
    onAdd: () => openDetail('add'),
    onEdit: (row) => openDetail('edit', row),
    onView: (row) => openDetail('view', row),
    onCopy: (row) => openDetail('add', row),
    onRelated: (row) => openDetail('view', row),
  });

  const unique = (values) => [...new Set(values.filter((value) => value !== undefined && value !== null && value !== ''))]
    .sort((a, b) => String(a).localeCompare(String(b), 'vi'));

  const fillSelect = (select, values) => {
    select.insertAdjacentHTML('beforeend', values.map((value) => `<option value="${esc(value)}">${esc(value)}</option>`).join(''));
  };

  const renderTypeNav = () => {
    $('#typeNav').innerHTML = order.map((key) => `<a href="?type=${key}"${key === typeKey ? ' aria-current="page"' : ''}>${esc(types[key].shortLabel ?? types[key].label)}</a>`).join('');
  };

  const selectDefinition = (key, label, options, matches) => ({
    key,
    label,
    fields: [{ key: 'value', label, type: 'select', options: options.map((value) => [value, value]) }],
    summarize: (values) => values.value,
    matches,
  });

  const partnerOptions = unique(rows.map((row) => row.partner));
  const statusOptions = unique(rows.map((row) => row.status));

  const conditionDefinitions = [
    {
      key: 'dateRange',
      label: type.dateLabel,
      fields: [
        { key: 'from', label: 'Từ ngày', type: 'date' },
        { key: 'to', label: 'Đến ngày', type: 'date' },
      ],
      summarize: (values) => [values.from && formatDate(values.from), values.to && formatDate(values.to)].filter(Boolean).join(' – '),
      matches: (row, values) => (!values.from || row.date >= values.from) && (!values.to || row.date <= values.to),
    },
    {
      key: 'amountRange',
      label: 'Giá trị',
      fields: [
        { key: 'from', label: 'Giá trị từ (₫)', type: 'number', min: '0' },
        { key: 'to', label: 'Giá trị đến (₫)', type: 'number', min: '0' },
      ],
      summarize: (values) => [values.from && formatMoney(Number(values.from)), values.to && formatMoney(Number(values.to))].filter(Boolean).join(' – '),
      matches: (row, values) => (values.from === '' || row.total >= Number(values.from)) && (values.to === '' || row.total <= Number(values.to)),
    },
    {
      key: 'number',
      label: type.numberLabel,
      fields: [{ key: 'value', label: type.numberLabel, type: 'text', placeholder: 'Nhập số chứng từ…' }],
      summarize: (values) => values.value,
      matches: (row, values) => String(row.number).toLowerCase().includes(values.value.toLowerCase()),
    },
    selectDefinition('partner', type.partnerLabel, partnerOptions, (row, values) => row.partner === values.value),
    selectDefinition('status', 'Trạng thái', statusOptions, (row, values) => row.status === values.value),
    ...type.filters.map((filter) => selectDefinition(
      `filter:${filter.key}`,
      filter.label,
      filter.options,
      (row, values) => String(row.header[filter.key] ?? '') === values.value,
    )),
  ];

  const definitionByKey = new Map(conditionDefinitions.map((definition) => [definition.key, definition]));
  const activeConditions = new Map();
  let currentCondition = null;

  const conditionPicker = $('#conditionPicker');
  const conditionEditor = $('#conditionEditor');
  const conditionChips = $('#conditionChips');
  const advancedPanel = $('#advancedFilters');
  const advancedToggle = $('#advancedToggle');

  const fieldControl = (field) => {
    const attributes = `data-condition-field="${esc(field.key)}"`;
    if (field.type === 'select') {
      const options = field.options.map(([value, label]) => `<option value="${esc(value)}">${esc(label)}</option>`).join('');
      return `<select ${attributes}><option value="">Chọn ${esc(field.label.toLowerCase())}…</option>${options}</select>`;
    }
    const min = field.min ? ` min="${field.min}"` : '';
    return `<input type="${field.type}" ${attributes} placeholder="${esc(field.placeholder ?? '')}"${min}>`;
  };

  const renderPickerOptions = () => {
    conditionPicker.innerHTML = '<option value="">Chọn điều kiện cần lọc…</option>' + conditionDefinitions
      .map((definition) => `<option value="${esc(definition.key)}"${activeConditions.has(definition.key) ? ' disabled' : ''}>${esc(definition.label)}</option>`)
      .join('');
  };

  const renderConditionEditor = (definition) => {
    if (!definition) {
      conditionEditor.innerHTML = '<span class="condition-empty">Chưa có điều kiện đang nhập.</span>';
      return;
    }
    conditionEditor.innerHTML = definition.fields
      .map((field) => `<label>${esc(field.label)}${fieldControl(field)}</label>`)
      .join('');
  };

  const readEditorValues = () => {
    if (!currentCondition) return null;
    return Object.fromEntries(
      [...conditionEditor.querySelectorAll('[data-condition-field]')].map((input) => [input.dataset.conditionField, input.value.trim()]),
    );
  };

  const hasValue = (values) => Boolean(values && Object.values(values).some(Boolean));

  const renderConditionChips = () => {
    conditionChips.replaceChildren();
    for (const [key, values] of activeConditions) {
      const definition = definitionByKey.get(key);
      const chip = document.createElement('span');
      chip.className = 'condition-chip';
      const text = document.createElement('span');
      text.textContent = `${definition.label}: ${definition.summarize(values)}`;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute('aria-label', `Xóa điều kiện ${definition.label}`);
      remove.addEventListener('click', () => {
        activeConditions.delete(key);
        renderPickerOptions();
        renderConditionChips();
        applyFilters();
      });
      chip.append(text, remove);
      conditionChips.append(chip);
    }
  };

  const commitCurrentCondition = () => {
    const values = readEditorValues();
    if (hasValue(values)) activeConditions.set(currentCondition, values);
    currentCondition = null;
    renderConditionEditor(null);
    renderPickerOptions();
    renderConditionChips();
  };

  const applyFilters = () => {
    const search = $('#voucherSearch').value.trim().toLowerCase();
    const partner = $('#partnerFilter').value;
    const status = $('#statusFilter').value;
    const conditions = [...activeConditions].map(([key, values]) => [definitionByKey.get(key), values]);

    const matched = rows.filter((row) => (!search || String(row.number).toLowerCase().includes(search))
      && (!partner || row.partner === partner)
      && (!status || row.status === status)
      && conditions.every(([definition, values]) => definition.matches(row, values)));

    grid.rows = matched;
    grid.render();
    $('#resultCount').textContent = `${matched.length} chứng từ`;
    $('#resultTotal').textContent = formatMoney(matched.reduce((sum, row) => sum + row.total, 0));
    $('#summary').textContent = `Hiển thị ${matched.length} / ${rows.length} chứng từ`;
  };

  const runSearch = () => {
    commitCurrentCondition();
    applyFilters();
  };

  const setAdvancedOpen = (open) => {
    advancedPanel.hidden = !open;
    advancedToggle.setAttribute('aria-expanded', String(open));
    advancedToggle.querySelector('.toggle-chevron').textContent = open ? '⌃' : '⌄';
  };

  advancedToggle.addEventListener('click', () => setAdvancedOpen(advancedPanel.hidden));

  document.addEventListener('keydown', (event) => {
    if (event.altKey && event.shiftKey && event.key.toLowerCase() === 'f') {
      event.preventDefault();
      setAdvancedOpen(advancedPanel.hidden);
      if (!advancedPanel.hidden) advancedPanel.querySelector('input,select')?.focus();
    }
    if (event.key === 'Escape' && !advancedPanel.hidden) setAdvancedOpen(false);
  });

  conditionPicker.addEventListener('change', () => {
    const selected = conditionPicker.value;
    if (!selected) return;
    commitCurrentCondition();
    currentCondition = selected;
    renderConditionEditor(definitionByKey.get(selected));
    conditionPicker.value = '';
    renderPickerOptions();
  });

  const filterForm = $('#voucherFilter');

  filterForm.addEventListener('submit', (event) => {
    event.preventDefault();
    runSearch();
  });

  filterForm.addEventListener('reset', () => {
    activeConditions.clear();
    currentCondition = null;
    renderConditionEditor(null);
    renderPickerOptions();
    renderConditionChips();
    window.setTimeout(runSearch, 0);
  });

  $('#applyAdvancedFilter').addEventListener('click', () => {
    runSearch();
    setAdvancedOpen(false);
  });

  $('#listTitle').textContent = type.label;
  $('#listDescription').textContent = type.description;
  $('#partnerFilterLabel').textContent = type.partnerLabel;
  document.title = `${type.label} | VietLedger`;
  renderTypeNav();
  fillSelect($('#partnerFilter'), partnerOptions);
  fillSelect($('#statusFilter'), statusOptions);
  renderPickerOptions();
  renderConditionEditor(null);
  renderConditionChips();
  applyFilters();
})();
