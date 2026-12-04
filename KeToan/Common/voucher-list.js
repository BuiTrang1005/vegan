(() => {
  const { types, order, esc, formatMoney, formatNumber, formatDate, statusTone, prepareRecord } = window.VoucherTypes;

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

  const renderTypeFilters = () => {
    const container = $('#typeFilters');
    container.innerHTML = type.filters.map((filter) => `<label><span>${esc(filter.label)}</span><select data-tf="${esc(filter.key)}"><option value="">Tất cả</option>${filter.options.map((option) => `<option value="${esc(option)}">${esc(option)}</option>`).join('')}</select></label>`).join('');
  };

  const readTypeFilters = () => Object.fromEntries([...document.querySelectorAll('[data-tf]')].map((select) => [select.dataset.tf, select.value]));

  const applyFilters = () => {
    const search = $('#voucherSearch').value.trim().toLowerCase();
    const from = $('#dateFrom').value;
    const to = $('#dateTo').value;
    const minAmount = $('#amountFrom').value === '' ? null : Number($('#amountFrom').value);
    const maxAmount = $('#amountTo').value === '' ? null : Number($('#amountTo').value);
    const partner = $('#partnerFilter').value;
    const status = $('#statusFilter').value;
    const typeValues = readTypeFilters();

    const matched = rows.filter((row) => {
      if (search && !String(row.number).toLowerCase().includes(search)) return false;
      if (from && row.date < from) return false;
      if (to && row.date > to) return false;
      if (minAmount !== null && row.total < minAmount) return false;
      if (maxAmount !== null && row.total > maxAmount) return false;
      if (partner && row.partner !== partner) return false;
      if (status && row.status !== status) return false;
      return Object.entries(typeValues).every(([key, value]) => !value || String(row.header[key] ?? '') === value);
    });

    grid.rows = matched;
    grid.render();
    $('#resultCount').textContent = `${matched.length} chứng từ`;
    $('#resultTotal').textContent = formatMoney(matched.reduce((sum, row) => sum + row.total, 0));
    $('#summary').textContent = `Hiển thị ${matched.length} / ${rows.length} chứng từ`;
  };

  $('#listTitle').textContent = type.label;
  $('#listDescription').textContent = type.description;
  $('#partnerFilterLabel').textContent = type.partnerLabel;
  document.title = `${type.label} | VietLedger`;
  renderTypeNav();
  renderTypeFilters();
  fillSelect($('#partnerFilter'), unique(rows.map((row) => row.partner)));
  fillSelect($('#statusFilter'), unique(rows.map((row) => row.status)));

  $('#voucherFilter').addEventListener('submit', (event) => {
    event.preventDefault();
    applyFilters();
  });

  $('#voucherFilter').addEventListener('reset', () => {
    window.setTimeout(applyFilters, 0);
  });

  applyFilters();
})();
