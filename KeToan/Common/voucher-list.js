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
      partner: record.header[type.keys.partner],
      total: type.total(record.lines, record.header),
      status: record.status,
    };
  });

  const columns = [
    { key: 'date', label: type.dateLabel, render: (row) => formatDate(row.date) },
    { key: 'number', label: type.numberLabel, render: (row) => `<b class="doc-number">${esc(row.number)}</b>` },
    { key: 'partner', label: type.partnerLabel, render: (row) => esc(row.partner) },
    { key: 'total', label: 'Giá trị', render: (row) => `<b>${formatMoney(row.total)}</b>` },
    { key: 'status', label: 'Trạng thái', render: (row) => `<span class="status ${statusTone(row.status)}">${esc(row.status)}</span>` },
  ];

  const grid = new LedgerDataGrid({
    table: '[data-grid]',
    rows,
    columns,
    onAdd: () => openDetail('add'),
    onEdit: (row) => openDetail('edit', row),
    onView: (row) => openDetail('view', row),
    onCopy: (row) => openDetail('add', row),
    onRelated: (row) => openDetail('view', row),
  });

  const fillOptions = (select, values) => {
    const unique = [...new Set(values)].sort((a, b) => a.localeCompare(b, 'vi'));
    select.insertAdjacentHTML('beforeend', unique.map((value) => `<option value="${esc(value)}">${esc(value)}</option>`).join(''));
  };

  const applyFilters = () => {
    const query = $('#voucherSearch').value.trim().toLowerCase();
    const partner = $('#partnerFilter').value;
    const status = $('#statusFilter').value;
    grid.rows = rows.filter((row) => (
      (!query || String(row.number).toLowerCase().includes(query))
      && (!partner || row.partner === partner)
      && (!status || row.status === status)
    ));
    grid.render();
    const count = grid.rows.length;
    $('#resultCount').textContent = `${count} chứng từ`;
    $('#summary').textContent = `Hiển thị ${count} chứng từ`;
  };

  const renderPage = () => {
    document.title = `${type.label} | VietLedger`;
    $('#listTitle').textContent = type.label;
    $('#listDescription').textContent = type.description;
    $('#partnerFilterLabel').textContent = type.partnerLabel;
    $('#typeNav').innerHTML = order
      .map((key) => `<a href="?type=${key}"${key === typeKey ? ' aria-current="page"' : ''}>${esc(types[key].shortLabel)}</a>`)
      .join('');
    fillOptions($('#partnerFilter'), rows.map((row) => row.partner));
    fillOptions($('#statusFilter'), rows.map((row) => row.status));
  };

  $('#voucherFilter').addEventListener('submit', (event) => {
    event.preventDefault();
    applyFilters();
  });

  renderPage();
  applyFilters();
})();
