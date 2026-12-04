(() => {
  const { esc, formatNumber, formatMoney, formatFx, formatDate, moneyToWords, COMPANY, toNumber, types } = window.VoucherTypes;

  const labelOf = (options, value) => {
    const normalized = options.map((option) => (Array.isArray(option) ? option : [option, option]));
    const hit = normalized.find(([optionValue]) => String(optionValue) === String(value ?? ''));
    return hit ? hit[1] : (value ?? '');
  };

  const headerDisplay = (item, value) => {
    if (item.type === 'radio') return labelOf(item.options.map((option) => [option.value, option.label]), value);
    if (item.type === 'select') return labelOf(item.options, value);
    if (item.type === 'date') return formatDate(value);
    if (item.type === 'number') return formatNumber(value);
    return value ?? '';
  };

  const cellDisplay = (column, line) => {
    const value = line[column.key];
    if (column.type === 'check') return value ? '✓' : '';
    if (column.type === 'select') return labelOf(column.options, value);
    if (column.type === 'date') return formatDate(value);
    if (column.type === 'calc') return column.format === 'fx' ? formatFx(value) : formatNumber(value);
    if (column.type === 'number') return formatNumber(value);
    return value ?? '';
  };

  const buildHtml = (type, record) => {
    const headerItems = type.header.map((item) => ({ label: item.label, value: headerDisplay(item, record.header[item.key]) }));
    const metaRows = [];
    for (let index = 0; index < headerItems.length; index += 2) metaRows.push(headerItems.slice(index, index + 2));
    const columns = type.lineColumns;
    const lineRows = record.lines.map((line, index) => `<tr><td class="num">${index + 1}</td>${columns.map((column) => `<td class="${column.type === 'number' || column.type === 'calc' ? 'num' : ''}">${esc(cellDisplay(column, line))}</td>`).join('')}</tr>`).join('');
    const summary = type.summaryLines(record).map((item) => `<tr class="${item.strong ? 'strong' : ''}"><td>${esc(item.label)}</td><td class="num">${item.text !== undefined ? esc(item.text) : item.plain ? formatNumber(item.value) : formatMoney(item.value)}</td></tr>`).join('');
    const words = moneyToWords(type.total(record));
    const signers = type.report.signers.map((name) => `<td><b>${esc(name)}</b><br><i>(Ký, ghi rõ họ tên)</i></td>`).join('');
    const numberValue = record.header[type.keys.number];
    const dateValue = formatDate(record.header[type.keys.date]);

    return `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>${esc(type.report.title)} ${esc(numberValue)}</title>
<style>
  @page { size: A4 landscape; margin: 12mm; }
  * { box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; font-size: 11px; color: #111; margin: 0; }
  .top { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
  .company { line-height: 1.5; }
  .form-no { text-align: right; font-style: italic; line-height: 1.5; }
  h1 { text-align: center; font-size: 16px; margin: 14px 0 2px; text-transform: uppercase; }
  .sub { text-align: center; margin: 0 0 12px; }
  table { width: 100%; border-collapse: collapse; }
  .meta td, .meta th { border: none; padding: 3px 6px; text-align: left; vertical-align: top; }
  .meta th { width: 16%; font-weight: 600; color: #333; }
  .meta td { width: 34%; }
  .lines { margin-top: 10px; }
  .lines th, .lines td { border: 1px solid #555; padding: 4px 5px; vertical-align: top; }
  .lines th { background: #eee; font-weight: 700; text-align: center; }
  .num { text-align: right; white-space: nowrap; }
  .totals { width: 42%; margin-left: auto; margin-top: 8px; }
  .totals td { border: 1px solid #555; padding: 4px 6px; }
  .totals tr.strong td { font-weight: 700; }
  .words { margin-top: 8px; font-style: italic; }
  .signers { margin-top: 28px; }
  .signers td { text-align: center; width: 25%; height: 80px; vertical-align: top; padding-top: 6px; }
  .footnote { margin-top: 16px; font-size: 9.5px; color: #555; }
</style>
</head>
<body>
  <div class="top">
    <div class="company"><b>${esc(COMPANY.name)}</b><br>Địa chỉ: ${esc(COMPANY.address)}<br>Mã số thuế: ${esc(COMPANY.tax)}</div>
    <div class="form-no">${esc(type.report.formNo)}<br>Ngày lập: ${esc(dateValue)}</div>
  </div>
  <h1>${esc(type.report.title)}</h1>
  <p class="sub">Số: <b>${esc(numberValue)}</b></p>
  <table class="meta">
    ${metaRows.map((row) => `<tr>${row.map((item) => `<th>${esc(item.label)}</th><td>${esc(item.value)}</td>`).join('')}${row.length === 1 ? '<th></th><td></td>' : ''}</tr>`).join('')}
  </table>
  <table class="lines">
    <thead><tr><th>STT</th>${columns.map((column) => `<th>${esc(column.label)}</th>`).join('')}</tr></thead>
    <tbody>${lineRows}</tbody>
  </table>
  <table class="totals"><tbody>${summary}</tbody></table>
  <p class="words">Tổng số tiền bằng chữ: <b>${esc(words)}</b></p>
  <table class="signers"><tr>${signers}</tr></table>
  <p class="footnote">In từ VietLedger. Đối chiếu với chứng từ gốc trước khi ký và lưu trữ theo quy định.</p>
</body>
</html>`;
  };

  const open = (type, record) => {
    const win = window.open('', '_blank');
    if (!win) return false;
    win.document.open();
    win.document.write(buildHtml(type, record));
    win.document.close();
    win.focus();
    win.setTimeout(() => win.print(), 250);
    return true;
  };

  window.VoucherReport = { open, buildHtml };
})();
