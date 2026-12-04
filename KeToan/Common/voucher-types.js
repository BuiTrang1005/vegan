(() => {
  const toNumber = (value) => Number(value) || 0;
  const round = (value) => Math.round(toNumber(value));
  const sum = (items, key) => items.reduce((total, item) => total + toNumber(item[key]), 0);
  const mul = (a, b) => round(toNumber(a) * toNumber(b));
  const taxOf = (amount, rate) => (toNumber(rate) > 0 ? round((toNumber(amount) * toNumber(rate)) / 100) : 0);
  const field = (key, label, type = 'text', extra = {}) => ({ key, label, type, ...extra });
  const col = (key, label, type = 'text', extra = {}) => ({ key, label, type, ...extra });

  const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => escapes[char]);
  const formatNumber = (value) => toNumber(value).toLocaleString('vi-VN');
  const formatMoney = (value) => `${formatNumber(round(value))} ₫`;
  const formatFx = (value) => toNumber(value).toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const formatDate = (iso) => {
    if (!iso) return '';
    const [year, month, day] = String(iso).split('-');
    return `${day}/${month}/${year}`;
  };
  const todayIso = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 10);
  };
  const SUCCESS_STATUSES = ['Đã ghi sổ', 'Đã phát hành', 'Đã kê khai', 'Đã nộp tờ khai', 'Đã được cấp mã', 'Đã lập'];
  const statusTone = (status) => (SUCCESS_STATUSES.includes(status) ? 'success' : 'warning');

  const COMPANY = { name: 'Công ty Cổ phần Tập đoàn Alpha', tax: '0109876543', address: '12 Nguyễn Trãi, Thanh Xuân, Hà Nội' };
  const CUSTOMERS = [
    { name: 'Tập đoàn Chế tạo Máy Mitsubishi VN', code: 'KH00012', tax: '0101234567', address: '54 Liễu Giai, Ba Đình, Hà Nội' },
    { name: 'Công ty CP Bất động sản Kinh Bắc', code: 'KH00019', tax: '2300456789', address: '12 Lý Thái Tổ, Bắc Ninh' },
    { name: 'Hóa chất & Nhựa Bình Sơn TNHH', code: 'KH00031', tax: '0309876543', address: 'KCN Vsip, Bình Dương' },
  ];
  const BRANCHES = [
    { name: 'Chi nhánh Hà Nội', tax: '0109876543-002', address: '54 Liễu Giai, Ba Đình, Hà Nội' },
    { name: 'Chi nhánh Bình Dương', tax: '0109876543-003', address: 'KCN Vsip, Bình Dương' },
    { name: 'Chi nhánh Đà Nẵng', tax: '0109876543-004', address: '30 Trần Phú, Hải Châu, Đà Nẵng' },
  ];
  const CUSTOMER_NAMES = CUSTOMERS.map((item) => item.name);
  const BRANCH_NAMES = BRANCHES.map((item) => item.name);
  const WAREHOUSES = ['Kho thành phẩm A', 'Kho chi nhánh Hà Nội', 'Kho nguyên vật liệu'];
  const SALESPEOPLE = ['Nguyễn Minh Anh', 'Trần Quốc Bảo', 'Lê Thu Hà'];
  const CONTRACTS = ['HĐ-2024-018', 'HĐ-2024-026', 'HĐ-2024-031', 'HĐ-2024-040'];
  const CURRENCIES = ['VND', 'USD', 'EUR'];
  const INVOICE_KINDS = ['Hóa đơn', 'Hóa đơn kiêm phiếu xuất', 'Hóa đơn không thu tiền', 'Hóa đơn xuất khẩu', 'Hóa đơn điều chỉnh'];
  const PAYMENT_TERMS = ['Thanh toán ngay', 'Thanh toán trong 15 ngày', 'Thanh toán trong 30 ngày', 'Thanh toán theo thỏa thuận'];
  const PAYMENT_METHODS = [['CK', 'Chuyển khoản'], ['TM', 'Tiền mặt'], ['VOUCHER', 'Voucher'], ['DIEM', 'Đổi điểm']];
  const NATURES = [['1', 'Hàng hóa, dịch vụ'], ['2', 'Khuyến mại'], ['3', 'Chiết khấu thương mại'], ['4', 'Ghi chú, diễn giải']];
  const INVOICE_TEMPLATES = ['01GTKT0/001', '02GTTT0/001', '01/BK-CN', '02/PXKVC'];
  const ISSUE_MODES = ['HSM', 'MTT'];
  const VAT_RATES = [[0, '0%'], [5, '5%'], [8, '8%'], [10, '10%']];
  const VAT_RATES_WITH_KCT = [...VAT_RATES, [-1, 'KCT']];
  const DEPARTMENTS = ['Kinh doanh', 'Kho vận', 'Kế toán'];
  const PURPOSES = ['Luân chuyển nội bộ', 'Bảo hành / sửa chữa', 'Trưng bày / hội chợ'];
  const RETURN_REASONS = ['Hàng lỗi, hỏng', 'Sai quy cách', 'Giao thừa', 'Khách hủy hợp đồng'];
  const PERIODS = ['Tháng 09/2024', 'Tháng 10/2024', 'Tháng 11/2024'];
  const CAMPAIGNS = ['Quà tặng cuối năm 2024', 'Khuyến mãi tri ân khách hàng', 'Quà hội nghị khách hàng'];
  const ACCOUNT_NAMES = {
    131: 'Phải thu khách hàng', 1361: 'Phải thu nội bộ', 156: 'Hàng hóa', 155: 'Thành phẩm',
    5111: 'Doanh thu bán hàng hóa', 5212: 'Hàng bán bị trả lại', 632: 'Giá vốn hàng bán',
    641: 'Chi phí bán hàng', 6418: 'Chi phí bằng tiền khác', 33311: 'Thuế GTGT đầu ra',
  };
  const accountOptions = (codes) => codes.map((code) => [code, `${code} · ${ACCOUNT_NAMES[code]}`]);

  const EXTRA_FIELDS = [
    field('branch', 'Chi nhánh', 'select', { options: BRANCH_NAMES }),
    field('department', 'Bộ phận', 'select', { options: DEPARTMENTS }),
    field('lateInterest', 'Lãi suất quá hạn (%)', 'number'),
    field('identityNumber', 'Số định danh'),
    field('note', 'Ghi chú nội bộ', 'text', { span: 2 }),
  ];
  const CUSTOMER_FIELDS = [
    field('customer', 'Khách hàng', 'select', { options: CUSTOMER_NAMES, required: true, span: 2 }),
    field('customerCode', 'Mã khách hàng', 'readonly'),
    field('customerTax', 'Mã số thuế', 'readonly'),
    field('customerAddress', 'Địa chỉ nhận hóa đơn', 'readonly', { span: 2 }),
  ];
  const SALES_TERMS_FIELDS = [
    field('invoiceKind', 'Loại hóa đơn', 'select', { options: INVOICE_KINDS }),
    field('paymentTerm', 'Điều khoản thanh toán', 'select', { options: PAYMENT_TERMS }),
    field('dueDate', 'Ngày đến hạn', 'date'),
    field('salesperson', 'Nhân viên kinh doanh', 'select', { options: SALESPEOPLE }),
    field('currency', 'Đồng tiền', 'select', { options: CURRENCIES }),
    field('exchangeRate', 'Tỷ giá', 'number'),
  ];
  const INVOICE_INFO_FIELDS = [
    field('invoiceTemplate', 'Mẫu hóa đơn', 'select', { options: INVOICE_TEMPLATES }),
    field('invoiceSymbol', 'Ký hiệu hóa đơn'),
    field('issueMode', 'Hình thức phát hành', 'select', { options: ISSUE_MODES }),
    field('eInvoiceNumber', 'Số hóa đơn điện tử', 'readonly'),
    field('issueStatus', 'Trạng thái phát hành', 'readonly'),
  ];

  const AUTOFILL = {
    customer: { list: CUSTOMERS, map: { customerCode: 'code', customerTax: 'tax', customerAddress: 'address' } },
    recipient: { list: CUSTOMERS, map: { recipientCode: 'code' } },
    branch: { list: BRANCHES, map: { branchTax: 'tax', branchAddress: 'address' } },
  };

  const SALES_LINE = [
    col('code', 'Mã hàng', 'text', { cls: 'col-code', group: 'Hàng hóa' }),
    col('item', 'Tên hàng hóa', 'text', { cls: 'col-item', group: 'Hàng hóa' }),
    col('unit', 'ĐVT', 'text', { cls: 'col-unit', group: 'Hàng hóa' }),
    col('quality', 'Chất lượng', 'text', { cls: 'col-quality', group: 'Hàng hóa' }),
    col('nature', 'Tính chất HĐĐT', 'select', { options: NATURES, default: '1', cls: 'col-nature', group: 'Hàng hóa' }),
    col('promo', 'Khuyến mại', 'check', { cls: 'col-promo', group: 'Hàng hóa' }),
    col('qty', 'Số lượng', 'number', { cls: 'col-qty num', group: 'Số lượng', default: 0 }),
    col('priceFx', 'Đơn giá NT', 'calc', { cls: 'col-price num', group: 'Ngoại tệ', format: 'fx' }),
    col('amountFx', 'Thành tiền NT', 'calc', { cls: 'col-total num', group: 'Ngoại tệ', format: 'fx' }),
    col('price', 'Đơn giá', 'number', { cls: 'col-price num', group: 'Quy đổi VND', default: 0 }),
    col('amount', 'Thành tiền', 'calc', { cls: 'col-total num', group: 'Quy đổi VND' }),
    col('discountRate', 'CK %', 'number', { cls: 'col-rate num', group: 'Chiết khấu & thuế', default: 0 }),
    col('discount', 'Tiền CK', 'calc', { cls: 'col-disc num', group: 'Chiết khấu & thuế' }),
    col('salesDiscount', 'CK danh số', 'number', { cls: 'col-disc num', group: 'Chiết khấu & thuế', default: 0 }),
    col('vatRate', 'Thuế suất', 'select', { options: VAT_RATES, numeric: true, default: 10, cls: 'col-rate num', group: 'Chiết khấu & thuế' }),
    col('vat', 'Tiền thuế', 'calc', { cls: 'col-disc num', group: 'Chiết khấu & thuế' }),
    col('lineTotal', 'Tổng cộng', 'calc', { cls: 'col-total num', group: 'Thanh toán' }),
  ];
  const COST_LINE = [
    col('costPrice', 'Giá vốn đơn vị', 'number', { cls: 'col-cost num', group: 'Giá vốn', default: 0 }),
    col('costTotal', 'Tiền vốn', 'calc', { cls: 'col-cost-total num', group: 'Giá vốn' }),
  ];

  const rateOf = (header) => (header.currency && header.currency !== 'VND' ? toNumber(header.exchangeRate) || 1 : 1);

  const deriveSales = (line, header) => {
    const rate = rateOf(header);
    line.amount = line.promo ? 0 : mul(line.qty, line.price);
    line.discount = round((line.amount * toNumber(line.discountRate)) / 100);
    const net = line.amount - line.discount - toNumber(line.salesDiscount);
    line.vat = taxOf(net, line.vatRate);
    line.lineTotal = net + line.vat;
    line.priceFx = toNumber(line.price) / rate;
    line.amountFx = line.amount / rate;
    line.costTotal = mul(line.qty, line.costPrice);
  };

  const salesTotals = (rec) => ({
    qty: sum(rec.lines, 'qty'),
    amount: sum(rec.lines, 'amount'),
    discount: sum(rec.lines, 'discount') + sum(rec.lines, 'salesDiscount'),
    vat: sum(rec.lines, 'vat'),
    total: sum(rec.lines, 'lineTotal'),
    amountFx: sum(rec.lines, 'amountFx'),
    cost: sum(rec.lines, 'costTotal'),
  });
  const paidOf = (rec) => sum(rec.payments ?? [], 'amount');
  const salesFootTotals = (rec) => {
    const t = salesTotals(rec);
    return [
      { label: 'Số lượng', value: t.qty, plain: true },
      { label: 'Cộng tiền hàng', value: t.amount },
      { label: 'Chiết khấu', value: t.discount },
      { label: 'Thuế GTGT', value: t.vat },
      { label: 'Tổng thanh toán', value: t.total, strong: true },
    ];
  };
  const salesSummary = (rec) => {
    const t = salesTotals(rec);
    const paid = paidOf(rec);
    const items = [
      { label: 'Cộng tiền hàng', value: t.amount },
      { label: 'Chiết khấu', value: t.discount },
      { label: 'Thuế GTGT', value: t.vat },
      { label: 'Tổng thanh toán', value: t.total, strong: true },
      { label: 'Đã thu', value: paid },
      { label: 'Còn phải thu', value: t.total - paid, strong: true, tone: 'due' },
    ];
    const currency = rec.header.currency;
    if (currency && currency !== 'VND') items.splice(4, 0, { label: `Quy đổi ${currency}`, text: `${formatFx(t.amountFx)} ${currency}` });
    return items;
  };
  const salesTotal = (rec) => salesTotals(rec).total;

  const readWords = (n, full) => {
    const digits = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
    const hundreds = Math.floor(n / 100);
    const tens = Math.floor((n % 100) / 10);
    const ones = n % 10;
    const parts = [];
    if (hundreds || full) parts.push(`${digits[hundreds]} trăm`);
    if (tens === 0) {
      if (ones && (hundreds || full)) parts.push('lẻ');
      if (ones) parts.push(digits[ones]);
    } else if (tens === 1) {
      parts.push('mười');
      if (ones === 5) parts.push('lăm');
      else if (ones) parts.push(digits[ones]);
    } else {
      parts.push(`${digits[tens]} mươi`);
      if (ones === 1) parts.push('mốt');
      else if (ones === 5) parts.push('lăm');
      else if (ones) parts.push(digits[ones]);
    }
    return parts.join(' ');
  };
  const moneyToWords = (value) => {
    let rest = Math.round(Math.abs(toNumber(value)));
    if (rest === 0) return 'Không đồng';
    const groups = [];
    while (rest > 0) {
      groups.push(rest % 1000);
      rest = Math.floor(rest / 1000);
    }
    const units = ['', 'nghìn', 'triệu', 'tỷ'];
    const words = [];
    for (let index = groups.length - 1; index >= 0; index -= 1) {
      const group = groups[index];
      if (!group) continue;
      const full = index < groups.length - 1 && group < 100;
      words.push(`${readWords(group, full)}${units[index] ? ` ${units[index]}` : ''}`);
    }
    const text = words.join(' ');
    return `${text.charAt(0).toUpperCase()}${text.slice(1)} đồng`;
  };

  const adjustRadio = [
    { value: 'Tăng', label: 'Điều chỉnh TĂNG', hint: 'Tăng doanh thu, thuế và phải thu', tone: 'up' },
    { value: 'Giảm', label: 'Điều chỉnh GIẢM', hint: 'Giảm doanh thu, thuế và phải thu', tone: 'down' },
  ];

  const VAT_ONLY_LINE = [
    col('code', 'Mã hàng', 'text', { cls: 'col-code' }),
    col('item', 'Tên hàng hóa', 'text', { cls: 'col-item' }),
    col('unit', 'ĐVT', 'text', { cls: 'col-unit' }),
  ];

  const types = {
    'phieu-xuat-ban-hang': {
      label: 'Phiếu xuất bán hàng',
      shortLabel: 'Phiếu xuất bán hàng',
      description: 'Xuất hàng khỏi kho theo đơn đặt hàng. Có đủ thông tin hóa đơn, thanh toán và định khoản giá vốn.',
      numberPrefix: 'PXB',
      numberLabel: 'Số phiếu xuất',
      dateLabel: 'Ngày xuất',
      partnerLabel: 'Khách hàng',
      keys: { number: 'docNumber', date: 'docDate', partner: 'customer' },
      importable: true,
      payments: true,
      report: { title: 'Phiếu xuất kho kiêm hóa đơn bán hàng', formNo: 'Mẫu số 02-VT (TT 200/2014/TT-BTC)', signers: ['Người lập phiếu', 'Người nhận hàng', 'Thủ kho', 'Kế toán trưởng'] },
      filters: [
        { key: 'warehouse', label: 'Kho xuất', options: WAREHOUSES },
        { key: 'salesperson', label: 'Nhân viên KD', options: SALESPEOPLE },
        { key: 'invoiceKind', label: 'Loại hóa đơn', options: INVOICE_KINDS },
      ],
      header: [
        field('docDate', 'Ngày xuất', 'date', { required: true }),
        field('docNumber', 'Số phiếu xuất', 'readonly'),
        ...CUSTOMER_FIELDS,
        ...SALES_TERMS_FIELDS,
        field('warehouse', 'Kho xuất hàng', 'select', { options: WAREHOUSES }),
        field('contract', 'Hợp đồng', 'select', { options: CONTRACTS }),
        field('orderNumber', 'Số đơn hàng'),
        field('poNumber', 'Số PO khách hàng'),
        field('description', 'Diễn giải', 'text', { span: 2 }),
      ],
      lineColumns: [...SALES_LINE, ...COST_LINE],
      tabs: [
        { id: 'extra', label: 'Bổ sung & công nợ', fields: EXTRA_FIELDS },
        { id: 'accounting', label: 'Hạch toán', accounting: true },
        { id: 'info', label: 'Hóa đơn & chứng từ liên quan', fields: [field('linkedInvoice', 'Số hóa đơn đã xuất'), field('linkedInvoiceDate', 'Ngày hóa đơn', 'date'), ...INVOICE_INFO_FIELDS], documents: true },
      ],
      records: [
        {
          id: 'pxb-2410-118', status: 'Đã ghi sổ',
          header: { customer: 'Tập đoàn Chế tạo Máy Mitsubishi VN', customerCode: 'KH00012', customerTax: '0101234567', customerAddress: '54 Liễu Giai, Ba Đình, Hà Nội', invoiceKind: 'Hóa đơn kiêm phiếu xuất', paymentTerm: 'Thanh toán trong 30 ngày', dueDate: '2024-11-23', salesperson: 'Nguyễn Minh Anh', currency: 'VND', exchangeRate: 1, docDate: '2024-10-24', docNumber: 'PXB-2410-118', warehouse: 'Kho thành phẩm A', contract: 'HĐ-2024-018', orderNumber: 'DH-2410-062', poNumber: 'PO-MIT-1024', description: 'Xuất máy đóng gói theo đơn hàng', branch: 'Chi nhánh Hà Nội', department: 'Kinh doanh', lateInterest: 0, identityNumber: '', note: '', linkedInvoice: '0002410', linkedInvoiceDate: '2024-10-24', invoiceTemplate: '01GTKT0/001', invoiceSymbol: 'AA/24E', issueMode: 'HSM', eInvoiceNumber: '00002410', issueStatus: 'Đã phát hành' },
          lines: [
            { code: 'VT001', item: 'Máy đóng gói tự động', unit: 'Bộ', quality: 'A', nature: '1', promo: false, qty: 2, price: 622500000, discountRate: 0, salesDiscount: 0, vatRate: 10, costPrice: 480000000 },
            { code: 'VT006', item: 'Băng tải phụ trợ', unit: 'Cái', quality: 'A', nature: '1', promo: false, qty: 4, price: 18500000, discountRate: 0, salesDiscount: 0, vatRate: 10, costPrice: 12000000 },
            { code: 'VT006', item: 'Băng tải phụ trợ (quà khuyến mại)', unit: 'Cái', quality: 'A', nature: '2', promo: true, qty: 1, price: 18500000, discountRate: 0, salesDiscount: 0, vatRate: 10, costPrice: 12000000 },
          ],
          payments: [{ method: 'CK', amount: 1400000000, reference: 'UNC-2410-0982' }],
          related: [{ type: 'Hóa đơn GTGT', number: '0002410', date: '2024-10-24', amount: 1450900000, status: 'Đã phát hành' }],
          attachments: [],
        },
        {
          id: 'pxb-2410-109', status: 'Nháp',
          header: { customer: 'Công ty CP Bất động sản Kinh Bắc', customerCode: 'KH00019', customerTax: '2300456789', customerAddress: '12 Lý Thái Tổ, Bắc Ninh', invoiceKind: 'Hóa đơn', paymentTerm: 'Thanh toán ngay', dueDate: '2024-10-23', salesperson: 'Trần Quốc Bảo', currency: 'VND', exchangeRate: 1, docDate: '2024-10-23', docNumber: 'PXB-2410-109', warehouse: 'Kho thành phẩm A', contract: 'HĐ-2024-026', orderNumber: 'DH-2410-058', poNumber: '', description: 'Xuất vật tư bảo trì dây chuyền', branch: 'Chi nhánh Hà Nội', department: 'Kho vận', lateInterest: 0, identityNumber: '', note: '', linkedInvoice: '', linkedInvoiceDate: '', invoiceTemplate: '01GTKT0/001', invoiceSymbol: 'AA/24E', issueMode: 'HSM', eInvoiceNumber: '', issueStatus: 'Chưa phát hành' },
          lines: [
            { code: 'VT006', item: 'Vật tư bảo trì dây chuyền', unit: 'Bộ', quality: 'A', nature: '1', promo: false, qty: 10, price: 5500000, discountRate: 5, salesDiscount: 0, vatRate: 10, costPrice: 4200000 },
          ],
          payments: [],
          related: [],
          attachments: [],
        },
      ],
      derive: deriveSales,
      footTotals: salesFootTotals,
      summaryLines: salesSummary,
      total: salesTotal,
      accounting: (rec) => {
        const cost = salesTotals(rec).cost;
        return { debit: [{ account: 632, amount: cost }], credit: [{ account: 156, label: 'Hàng hóa xuất kho', amount: cost }] };
      },
    },

    'phieu-xuat-kho-van-chuyen': {
      label: 'Phiếu xuất kho kiêm vận chuyển nội bộ',
      shortLabel: 'Xuất kho kiêm vận chuyển',
      description: 'Xuất kho chuyển hàng giữa các kho nội bộ, kèm thông tin vận chuyển để phát hành lên cơ quan thuế.',
      numberPrefix: 'PXV',
      numberLabel: 'Số phiếu',
      dateLabel: 'Ngày lập',
      partnerLabel: 'Kho xuất',
      keys: { number: 'docNumber', date: 'docDate', partner: 'fromWarehouse' },
      importable: true,
      payments: false,
      report: { title: 'Phiếu xuất kho kiêm vận chuyển nội bộ', formNo: 'Mẫu nội bộ, lập theo Mẫu số 02-VT', signers: ['Người lập phiếu', 'Người vận chuyển', 'Thủ kho xuất', 'Thủ kho nhận'] },
      filters: [
        { key: 'fromWarehouse', label: 'Kho xuất', options: WAREHOUSES },
        { key: 'toWarehouse', label: 'Kho nhận', options: WAREHOUSES },
        { key: 'purpose', label: 'Mục đích', options: PURPOSES },
      ],
      header: [
        field('fromWarehouse', 'Kho xuất', 'select', { options: WAREHOUSES, required: true }),
        field('toWarehouse', 'Kho nhận', 'select', { options: WAREHOUSES, required: true }),
        field('docDate', 'Ngày lập', 'date', { required: true }),
        field('docNumber', 'Số phiếu', 'readonly'),
        field('transferOrder', 'Lệnh điều động số'),
        field('purpose', 'Mục đích vận chuyển', 'select', { options: PURPOSES }),
        field('fromAddress', 'Địa điểm xuất hàng', 'text', { span: 2 }),
        field('toAddress', 'Địa điểm nhận hàng', 'text', { span: 2 }),
        field('transportStart', 'Bắt đầu vận chuyển', 'date'),
        field('transportEnd', 'Kết thúc vận chuyển', 'date'),
        field('transporter', 'Đơn vị vận chuyển', 'text', { span: 2 }),
        field('transporterTax', 'MST đơn vị vận chuyển'),
        field('vehicle', 'Phương tiện (biển số)'),
        field('driver', 'Người vận chuyển'),
        field('description', 'Diễn giải', 'text', { span: 2 }),
      ],
      lineColumns: [
        ...VAT_ONLY_LINE,
        col('qty', 'Số lượng', 'number', { cls: 'col-qty num', group: 'Số lượng', default: 0 }),
        col('price', 'Giá nội bộ', 'number', { cls: 'col-price num', group: 'Quy đổi VND', default: 0 }),
        col('amount', 'Thành tiền', 'calc', { cls: 'col-total num', group: 'Quy đổi VND' }),
      ],
      tabs: [
        { id: 'extra', label: 'Bổ sung', fields: EXTRA_FIELDS },
        { id: 'accounting', label: 'Hạch toán', accounting: true },
        { id: 'tax', label: 'Phát hành lên thuế & chứng từ liên quan', fields: [
          field('taxTemplate', 'Mẫu', 'select', { options: INVOICE_TEMPLATES }),
          field('taxSymbol', 'Ký hiệu'),
          field('taxIssueMode', 'Hình thức phát hành', 'select', { options: ISSUE_MODES }),
          field('taxAuthorityCode', 'Mã của cơ quan thuế'),
          field('taxSendStatus', 'Trạng thái gửi CQT', 'select', { options: ['Chưa gửi', 'Đã gửi', 'Đã được cấp mã'] }),
          field('taxSendDate', 'Ngày gửi cơ quan thuế', 'date'),
        ], documents: true },
      ],
      records: [
        {
          id: 'pxv-2410-031', status: 'Đã ghi sổ',
          header: { fromWarehouse: 'Kho thành phẩm A', toWarehouse: 'Kho chi nhánh Hà Nội', docDate: '2024-10-22', docNumber: 'PXV-2410-031', transferOrder: 'LDD-2410-08', purpose: 'Luân chuyển nội bộ', fromAddress: 'Kho thành phẩm A, KCN Vsip Bình Dương', toAddress: 'Kho chi nhánh Hà Nội, 54 Liễu Giai, Ba Đình', transportStart: '2024-10-22', transportEnd: '2024-10-23', transporter: 'Công ty TNHH Vận tải Hòa Bình', transporterTax: '3700112233', vehicle: '29C-123.45', driver: 'Phạm Văn Hùng', description: 'Chuyển máy đóng gói cho chi nhánh Hà Nội', branch: 'Chi nhánh Hà Nội', department: 'Kho vận', lateInterest: 0, identityNumber: '', note: '', taxTemplate: '02/PXKVC', taxSymbol: 'C24TVC', taxIssueMode: 'HSM', taxAuthorityCode: 'CQT-2410-0031', taxSendStatus: 'Đã được cấp mã', taxSendDate: '2024-10-22' },
          lines: [{ code: 'VT001', item: 'Máy đóng gói tự động', unit: 'Bộ', qty: 1, price: 480000000 }],
          payments: [], related: [], attachments: [],
        },
        {
          id: 'pxv-2410-032', status: 'Nháp',
          header: { fromWarehouse: 'Kho nguyên vật liệu', toWarehouse: 'Kho thành phẩm A', docDate: '2024-10-21', docNumber: 'PXV-2410-032', transferOrder: '', purpose: 'Luân chuyển nội bộ', fromAddress: 'Kho nguyên vật liệu, Bình Dương', toAddress: 'Kho thành phẩm A, Bình Dương', transportStart: '2024-10-21', transportEnd: '2024-10-21', transporter: 'Nội bộ', transporterTax: '', vehicle: '', driver: '', description: 'Chuyển nguyên liệu lên dây chuyền', branch: 'Trụ sở chính', department: 'Kho vận', lateInterest: 0, identityNumber: '', note: '', taxTemplate: '02/PXKVC', taxSymbol: '', taxIssueMode: 'HSM', taxAuthorityCode: '', taxSendStatus: 'Chưa gửi', taxSendDate: '' },
          lines: [{ code: 'NL003', item: 'Hạt nhựa nguyên sinh HDP', unit: 'Kg', qty: 500, price: 42000 }],
          payments: [], related: [], attachments: [],
        },
      ],
      derive: (line) => { line.amount = mul(line.qty, line.price); },
      footTotals: (rec) => [
        { label: 'Số lượng', value: sum(rec.lines, 'qty'), plain: true },
        { label: 'Tổng giá trị nội bộ', value: sum(rec.lines, 'amount'), strong: true },
      ],
      summaryLines: (rec) => [
        { label: 'Số dòng hàng', value: rec.lines.length, plain: true },
        { label: 'Tổng giá trị nội bộ', value: sum(rec.lines, 'amount'), strong: true },
      ],
      total: (rec) => sum(rec.lines, 'amount'),
      accounting: (rec) => {
        const amount = sum(rec.lines, 'amount');
        return { debit: [{ account: 156, label: 'Hàng hóa - kho nhận', amount }], credit: [{ account: 156, label: 'Hàng hóa - kho xuất', amount }] };
      },
    },

    'phieu-nhap-hang-ban-tra-lai': {
      label: 'Phiếu nhập hàng bán trả lại',
      shortLabel: 'Nhập hàng bán trả lại',
      description: 'Nhập lại hàng khách trả, đối chiếu với hóa đơn gốc và lưu chứng từ gốc.',
      numberPrefix: 'PNTL',
      numberLabel: 'Số phiếu nhập',
      dateLabel: 'Ngày nhập',
      partnerLabel: 'Khách hàng',
      keys: { number: 'docNumber', date: 'docDate', partner: 'customer' },
      importable: true,
      payments: false,
      report: { title: 'Phiếu nhập kho hàng bán bị trả lại', formNo: 'Mẫu số 01-VT (TT 200/2014/TT-BTC)', signers: ['Người giao hàng', 'Người lập phiếu', 'Thủ kho', 'Kế toán trưởng'] },
      filters: [
        { key: 'returnReason', label: 'Lý do trả hàng', options: RETURN_REASONS },
        { key: 'warehouse', label: 'Kho nhập', options: WAREHOUSES },
        { key: 'invoiceKind', label: 'Loại hóa đơn', options: INVOICE_KINDS },
      ],
      header: [
        field('docDate', 'Ngày nhập', 'date', { required: true }),
        field('docNumber', 'Số phiếu nhập', 'readonly'),
        ...CUSTOMER_FIELDS,
        ...SALES_TERMS_FIELDS,
        field('warehouse', 'Kho nhập', 'select', { options: WAREHOUSES }),
        field('returnReason', 'Lý do trả hàng', 'select', { options: RETURN_REASONS }),
        field('originalInvoice', 'Hóa đơn gốc (số)'),
        field('originalSymbol', 'Ký hiệu HĐ gốc'),
        field('originalDate', 'Ngày HĐ gốc', 'date'),
        field('originalRecord', 'Số chứng từ gốc'),
        field('description', 'Diễn giải', 'text', { span: 2 }),
      ],
      lineColumns: [...SALES_LINE, ...COST_LINE],
      tabs: [
        { id: 'extra', label: 'Bổ sung & công nợ', fields: EXTRA_FIELDS },
        { id: 'accounting', label: 'Hạch toán', accounting: true },
        { id: 'info', label: 'Hóa đơn gốc & chứng từ gốc', fields: [
          field('invoiceTemplate', 'Mẫu hóa đơn gốc', 'select', { options: INVOICE_TEMPLATES }),
          field('issueMode', 'Hình thức phát hành', 'select', { options: ISSUE_MODES }),
          field('originalEInvoice', 'Số HĐ điện tử gốc', 'readonly'),
          field('adjustInvoice', 'Hóa đơn điều chỉnh', 'select', { options: ['Chưa lập', 'Đã lập'] }),
          field('adjustInvoiceNumber', 'Số HĐ điều chỉnh'),
        ], documents: true, attachments: true },
      ],
      records: [
        {
          id: 'pntl-2410-006', status: 'Đã ghi sổ',
          header: { customer: 'Công ty CP Bất động sản Kinh Bắc', customerCode: 'KH00019', customerTax: '2300456789', customerAddress: '12 Lý Thái Tổ, Bắc Ninh', invoiceKind: 'Hóa đơn', paymentTerm: 'Thanh toán ngay', dueDate: '2024-10-25', salesperson: 'Trần Quốc Bảo', currency: 'VND', exchangeRate: 1, docDate: '2024-10-25', docNumber: 'PNTL-2410-006', warehouse: 'Kho thành phẩm A', returnReason: 'Hàng lỗi, hỏng', originalInvoice: '0002406', originalSymbol: 'AA/24E', originalDate: '2024-10-18', originalRecord: 'BB-TH-1024/05', invoiceTemplate: '01GTKT0/001', issueMode: 'HSM', originalEInvoice: '00002406', adjustInvoice: 'Đã lập', adjustInvoiceNumber: '0002411', description: 'Khách trả 1 máy đóng gói lỗi bộ điều khiển' },
          lines: [
            { code: 'VT001', item: 'Máy đóng gói tự động', unit: 'Bộ', quality: 'A', nature: '1', promo: false, qty: 1, price: 622500000, discountRate: 0, salesDiscount: 0, vatRate: 10, costPrice: 480000000 },
          ],
          payments: [], related: [], attachments: ['Biên bản trả hàng BB-TH-1024-05.pdf', 'Phiếu nhập kho trả hàng.pdf'],
        },
        {
          id: 'pntl-2410-007', status: 'Nháp',
          header: { customer: 'Hóa chất & Nhựa Bình Sơn TNHH', customerCode: 'KH00031', customerTax: '0309876543', customerAddress: 'KCN Vsip, Bình Dương', invoiceKind: 'Hóa đơn', paymentTerm: 'Thanh toán trong 30 ngày', dueDate: '2024-11-28', salesperson: 'Lê Thu Hà', currency: 'VND', exchangeRate: 1, docDate: '2024-10-28', docNumber: 'PNTL-2410-007', warehouse: 'Kho nguyên vật liệu', returnReason: 'Sai quy cách', originalInvoice: '0002408', originalSymbol: 'AA/24E', originalDate: '2024-10-22', originalRecord: '', invoiceTemplate: '01GTKT0/001', issueMode: 'HSM', originalEInvoice: '00002408', adjustInvoice: 'Chưa lập', adjustInvoiceNumber: '', description: 'Hạt nhựa sai quy cách đóng gói' },
          lines: [
            { code: 'NL003', item: 'Hạt nhựa nguyên sinh HDP', unit: 'Kg', quality: 'B', nature: '1', promo: false, qty: 20, price: 42000, discountRate: 0, salesDiscount: 0, vatRate: 8, costPrice: 30000 },
          ],
          payments: [], related: [], attachments: [],
        },
      ],
      derive: deriveSales,
      footTotals: salesFootTotals,
      summaryLines: salesSummary,
      total: salesTotal,
      accounting: (rec) => {
        const t = salesTotals(rec);
        return {
          debit: [{ account: 5212, amount: t.amount - t.discount }, { account: 33311, amount: t.vat }, { account: 156, label: 'Hàng nhập lại kho', amount: t.cost }],
          credit: [{ account: 131, amount: t.total }, { account: 632, label: 'Giá vốn trả lại', amount: t.cost }],
        };
      },
    },

    'hoa-don-dieu-chinh': {
      label: 'Hóa đơn điều chỉnh tăng/giảm',
      shortLabel: 'Hóa đơn điều chỉnh',
      description: 'Điều chỉnh tăng hoặc giảm số tiền, thuế của hóa đơn đã phát hành. Thông tin giống hóa đơn bán hàng.',
      numberPrefix: 'HDDC',
      numberLabel: 'Số hóa đơn',
      dateLabel: 'Ngày lập',
      partnerLabel: 'Khách hàng',
      keys: { number: 'docNumber', date: 'docDate', partner: 'customer' },
      importable: true,
      payments: true,
      report: { title: 'Hóa đơn điều chỉnh', formNo: 'Mẫu số 01GTKT (NĐ 123/2020/NĐ-CP)', signers: ['Người mua hàng', 'Người lập hóa đơn', 'Kế toán trưởng', 'Giám đốc'] },
      filters: [
        { key: 'adjustType', label: 'Loại điều chỉnh', options: ['Tăng', 'Giảm'] },
        { key: 'invoiceKind', label: 'Loại hóa đơn', options: INVOICE_KINDS },
      ],
      banner: (rec) => (rec.header.adjustType === 'Giảm'
        ? 'Điều chỉnh GIẢM: ghi giảm doanh thu, thuế GTGT và phải thu khách hàng so với hóa đơn gốc.'
        : 'Điều chỉnh TĂNG: ghi tăng doanh thu, thuế GTGT và phải thu khách hàng so với hóa đơn gốc.'),
      header: [
        field('adjustType', 'Loại điều chỉnh', 'radio', { options: adjustRadio, span: 2, required: true }),
        field('docDate', 'Ngày lập', 'date', { required: true }),
        field('docNumber', 'Số hóa đơn', 'readonly'),
        ...CUSTOMER_FIELDS,
        ...SALES_TERMS_FIELDS,
        field('contract', 'Hợp đồng', 'select', { options: CONTRACTS }),
        field('originalInvoice', 'HĐ gốc bị điều chỉnh (số)'),
        field('originalDate', 'Ngày HĐ gốc', 'date'),
        field('originalSymbol', 'Ký hiệu HĐ gốc'),
        field('adjustReason', 'Lý do điều chỉnh', 'text', { span: 2 }),
        field('description', 'Diễn giải', 'text', { span: 2 }),
      ],
      lineColumns: SALES_LINE,
      tabs: [
        { id: 'extra', label: 'Bổ sung & công nợ', fields: EXTRA_FIELDS },
        { id: 'accounting', label: 'Hạch toán', accounting: true },
        { id: 'info', label: 'Hóa đơn điện tử & chứng từ liên quan', fields: INVOICE_INFO_FIELDS, documents: true },
      ],
      records: [
        {
          id: 'hddc-2410-001', status: 'Đã phát hành',
          header: { adjustType: 'Giảm', docDate: '2024-10-26', docNumber: '0002412', customer: 'Tập đoàn Chế tạo Máy Mitsubishi VN', customerCode: 'KH00012', customerTax: '0101234567', customerAddress: '54 Liễu Giai, Ba Đình, Hà Nội', invoiceKind: 'Hóa đơn điều chỉnh', paymentTerm: 'Thanh toán trong 30 ngày', dueDate: '2024-11-25', salesperson: 'Nguyễn Minh Anh', currency: 'VND', exchangeRate: 1, contract: 'HĐ-2024-018', originalInvoice: '0002410', originalDate: '2024-10-24', originalSymbol: 'AA/24E', adjustReason: 'Giảm giá theo biên bản thỏa thuận', description: 'Điều chỉnh giảm giá máy đóng gói', branch: 'Chi nhánh Hà Nội', department: 'Kinh doanh', lateInterest: 0, identityNumber: '', note: '', invoiceTemplate: '01GTKT0/001', invoiceSymbol: 'AA/24E', issueMode: 'HSM', eInvoiceNumber: '00002412', issueStatus: 'Đã phát hành' },
          lines: [{ code: 'VT001', item: 'Máy đóng gói tự động', unit: 'Bộ', quality: 'A', nature: '1', promo: false, qty: 1, price: 50000000, discountRate: 0, salesDiscount: 0, vatRate: 10, costPrice: 0 }],
          payments: [],
          related: [{ type: 'Hóa đơn gốc', number: '0002410', date: '2024-10-24', amount: 1319000000, status: 'Đã phát hành' }],
          attachments: [],
        },
        {
          id: 'hddc-2410-002', status: 'Nháp',
          header: { adjustType: 'Tăng', docDate: '2024-10-29', docNumber: '0002413', customer: 'Công ty CP Bất động sản Kinh Bắc', customerCode: 'KH00019', customerTax: '2300456789', customerAddress: '12 Lý Thái Tổ, Bắc Ninh', invoiceKind: 'Hóa đơn điều chỉnh', paymentTerm: 'Thanh toán ngay', dueDate: '2024-10-29', salesperson: 'Trần Quốc Bảo', currency: 'VND', exchangeRate: 1, contract: 'HĐ-2024-026', originalInvoice: '0002409', originalDate: '2024-10-23', originalSymbol: 'AA/24E', adjustReason: 'Bổ sung số lượng vật tư', description: 'Điều chỉnh tăng vật tư bảo trì', branch: 'Chi nhánh Hà Nội', department: 'Kho vận', lateInterest: 0, identityNumber: '', note: '', invoiceTemplate: '01GTKT0/001', invoiceSymbol: 'AA/24E', issueMode: 'HSM', eInvoiceNumber: '', issueStatus: 'Chưa phát hành' },
          lines: [{ code: 'VT006', item: 'Vật tư bảo trì dây chuyền', unit: 'Bộ', quality: 'A', nature: '1', promo: false, qty: 2, price: 2000000, discountRate: 0, salesDiscount: 0, vatRate: 10, costPrice: 0 }],
          payments: [], related: [], attachments: [],
        },
      ],
      derive: deriveSales,
      footTotals: salesFootTotals,
      summaryLines: (rec) => {
        const t = salesTotals(rec);
        const label = rec.header.adjustType === 'Giảm' ? 'Tổng giảm trên hóa đơn' : 'Tổng tăng trên hóa đơn';
        return [
          { label: 'Cộng tiền hàng điều chỉnh', value: t.amount - t.discount },
          { label: 'Thuế GTGT điều chỉnh', value: t.vat },
          { label, value: t.total, strong: true },
        ];
      },
      total: salesTotal,
      accounting: (rec) => {
        const t = salesTotals(rec);
        const net = t.amount - t.discount;
        const revenue = { account: 5111, amount: net };
        const vat = { account: 33311, amount: t.vat };
        const receivable = { account: 131, amount: t.total };
        return rec.header.adjustType === 'Giảm'
          ? { debit: [revenue, vat], credit: [receivable] }
          : { debit: [receivable], credit: [revenue, vat] };
      },
    },

    'hoa-don-bang-ke': {
      label: 'Hóa đơn bảng kê cho chi nhánh',
      shortLabel: 'Hóa đơn bảng kê',
      description: 'Bảng kê tổng hợp chứng từ bán hàng dùng để xuất hóa đơn cho chi nhánh.',
      numberPrefix: 'BK',
      numberLabel: 'Số bảng kê',
      dateLabel: 'Ngày lập',
      partnerLabel: 'Chi nhánh nhận HĐ',
      keys: { number: 'docNumber', date: 'docDate', partner: 'branch' },
      importable: false,
      payments: false,
      report: { title: 'Bảng kê hóa đơn bán hàng cho chi nhánh', formNo: 'Mẫu nội bộ, kèm hóa đơn GTGT', signers: ['Người lập bảng kê', 'Kế toán trưởng', 'Giám đốc'] },
      filters: [
        { key: 'branch', label: 'Chi nhánh nhận', options: BRANCH_NAMES },
        { key: 'invoiceKind', label: 'Loại hóa đơn', options: INVOICE_KINDS },
      ],
      header: [
        field('branch', 'Chi nhánh nhận hóa đơn', 'select', { options: BRANCH_NAMES, required: true, span: 2 }),
        field('branchTax', 'MST chi nhánh', 'readonly'),
        field('docDate', 'Ngày lập', 'date', { required: true }),
        field('docNumber', 'Số bảng kê', 'readonly'),
        field('branchAddress', 'Địa chỉ chi nhánh', 'readonly', { span: 2 }),
        field('periodFrom', 'Kỳ từ ngày', 'date'),
        field('periodTo', 'Đến ngày', 'date'),
        field('invoiceKind', 'Loại hóa đơn', 'select', { options: INVOICE_KINDS }),
        field('currency', 'Đồng tiền', 'select', { options: CURRENCIES }),
        field('description', 'Diễn giải', 'text', { span: 2 }),
      ],
      lineColumns: [
        col('refNumber', 'Số chứng từ bán', 'text', { cls: 'col-dispatch', group: 'Chứng từ' }),
        col('refDate', 'Ngày chứng từ', 'date', { cls: 'col-date', group: 'Chứng từ' }),
        col('code', 'Mã hàng', 'text', { cls: 'col-code', group: 'Hàng hóa' }),
        col('item', 'Diễn giải hàng hóa', 'text', { cls: 'col-item', group: 'Hàng hóa' }),
        col('unit', 'ĐVT', 'text', { cls: 'col-unit', group: 'Hàng hóa' }),
        col('qty', 'Số lượng', 'number', { cls: 'col-qty num', group: 'Giá trị', default: 0 }),
        col('price', 'Đơn giá', 'number', { cls: 'col-price num', group: 'Giá trị', default: 0 }),
        col('amount', 'Tiền chưa thuế', 'calc', { cls: 'col-total num', group: 'Giá trị' }),
        col('vatRate', 'Thuế suất', 'select', { options: VAT_RATES, numeric: true, default: 10, cls: 'col-rate num', group: 'Thuế' }),
        col('vat', 'Tiền thuế', 'calc', { cls: 'col-disc num', group: 'Thuế' }),
        col('lineTotal', 'Tổng cộng', 'calc', { cls: 'col-total num', group: 'Thuế' }),
      ],
      tabs: [
        { id: 'accounting', label: 'Hạch toán', accounting: true },
        { id: 'info', label: 'Hóa đơn điện tử & chứng từ liên quan', fields: INVOICE_INFO_FIELDS, documents: true },
      ],
      records: [
        {
          id: 'bk-2410-004', status: 'Đã phát hành',
          header: { branch: 'Chi nhánh Hà Nội', branchTax: '0109876543-002', branchAddress: '54 Liễu Giai, Ba Đình, Hà Nội', docDate: '2024-10-31', docNumber: 'BK-2410-004', periodFrom: '2024-10-01', periodTo: '2024-10-31', invoiceKind: 'Hóa đơn', currency: 'VND', description: 'Bảng kê hóa đơn bán hàng tháng 10 cho chi nhánh Hà Nội', invoiceTemplate: '01/BK-CN', invoiceSymbol: 'AA/24E', issueMode: 'HSM', eInvoiceNumber: '00000004', issueStatus: 'Đã phát hành' },
          lines: [{ refNumber: 'PXB-2410-118', refDate: '2024-10-24', code: 'VT001', item: 'Máy đóng gói tự động', unit: 'Bộ', qty: 2, price: 622500000, vatRate: 10 }],
          payments: [], related: [], attachments: [],
        },
        {
          id: 'bk-2410-005', status: 'Nháp',
          header: { branch: 'Chi nhánh Bình Dương', branchTax: '0109876543-003', branchAddress: 'KCN Vsip, Bình Dương', docDate: '2024-10-31', docNumber: 'BK-2410-005', periodFrom: '2024-10-01', periodTo: '2024-10-31', invoiceKind: 'Hóa đơn', currency: 'VND', description: 'Bảng kê vật tư bảo trì tháng 10', invoiceTemplate: '01/BK-CN', invoiceSymbol: 'AA/24E', issueMode: 'HSM', eInvoiceNumber: '', issueStatus: 'Chưa phát hành' },
          lines: [{ refNumber: 'PXB-2410-109', refDate: '2024-10-23', code: 'VT006', item: 'Vật tư bảo trì dây chuyền', unit: 'Bộ', qty: 10, price: 5500000, vatRate: 10 }],
          payments: [], related: [], attachments: [],
        },
      ],
      derive: (line) => {
        line.amount = mul(line.qty, line.price);
        line.vat = taxOf(line.amount, line.vatRate);
        line.lineTotal = line.amount + line.vat;
      },
      footTotals: (rec) => [
        { label: 'Số dòng', value: rec.lines.length, plain: true },
        { label: 'Cộng tiền chưa thuế', value: sum(rec.lines, 'amount') },
        { label: 'Tiền thuế', value: sum(rec.lines, 'vat') },
        { label: 'Tổng cộng', value: sum(rec.lines, 'lineTotal'), strong: true },
      ],
      summaryLines: (rec) => [
        { label: 'Cộng tiền chưa thuế', value: sum(rec.lines, 'amount') },
        { label: 'Tiền thuế GTGT', value: sum(rec.lines, 'vat') },
        { label: 'Tổng thanh toán', value: sum(rec.lines, 'lineTotal'), strong: true },
      ],
      total: (rec) => sum(rec.lines, 'lineTotal'),
      accounting: (rec) => {
        const amount = sum(rec.lines, 'amount');
        const vat = sum(rec.lines, 'vat');
        return { debit: [{ account: 1361, amount: amount + vat }], credit: [{ account: 5111, amount }, { account: 33311, amount: vat }] };
      },
    },

    'bang-ke-hoa-don-gtgt-dau-ra': {
      label: 'Bảng kê hóa đơn GTGT đầu ra',
      shortLabel: 'Bảng kê GTGT đầu ra',
      description: 'Tổng hợp hóa đơn bán ra theo kỳ kê khai để nộp cùng tờ khai thuế GTGT.',
      numberPrefix: 'BKG',
      numberLabel: 'Số bảng kê',
      dateLabel: 'Ngày lập',
      partnerLabel: 'Kỳ kê khai',
      keys: { number: 'docNumber', date: 'docDate', partner: 'period' },
      importable: false,
      payments: false,
      report: { title: 'Bảng kê hóa đơn, chứng từ hàng hóa, dịch vụ bán ra', formNo: 'Mẫu số 01-1/GTGT (TT 219/2013/TT-BTC)', signers: ['Người lập biểu', 'Kế toán trưởng', 'Giám đốc'] },
      filters: [
        { key: 'period', label: 'Kỳ kê khai', options: PERIODS },
        { key: 'periodType', label: 'Loại kỳ', options: ['Tháng', 'Quý'] },
      ],
      header: [
        field('period', 'Kỳ kê khai', 'select', { options: PERIODS, required: true }),
        field('periodType', 'Loại kỳ', 'select', { options: ['Tháng', 'Quý'] }),
        field('docDate', 'Ngày lập', 'date', { required: true }),
        field('docNumber', 'Số bảng kê', 'readonly'),
        field('companyName', 'Doanh nghiệp', 'readonly', { span: 2 }),
        field('companyTax', 'Mã số thuế', 'readonly'),
        field('declarationNo', 'Số tờ khai GTGT'),
        field('submitDate', 'Ngày nộp tờ khai', 'date'),
        field('note', 'Ghi chú', 'text', { span: 2 }),
      ],
      lineColumns: [
        col('invoiceDate', 'Ngày HĐ', 'date', { cls: 'col-date', group: 'Hóa đơn' }),
        col('invoiceNumber', 'Số hóa đơn', 'text', { cls: 'col-dispatch', group: 'Hóa đơn' }),
        col('symbol', 'Ký hiệu', 'text', { cls: 'col-po', group: 'Hóa đơn' }),
        col('buyerTax', 'MST người mua', 'text', { cls: 'col-po', group: 'Người mua' }),
        col('buyerName', 'Tên người mua', 'text', { cls: 'col-item', group: 'Người mua' }),
        col('item', 'Hàng hóa, dịch vụ', 'text', { cls: 'col-item', group: 'Giá trị' }),
        col('amount', 'Doanh số chưa thuế', 'number', { cls: 'col-total num', group: 'Giá trị', default: 0 }),
        col('vatRate', 'Thuế suất', 'select', { options: VAT_RATES_WITH_KCT, numeric: true, default: 10, cls: 'col-rate num', group: 'Thuế' }),
        col('vat', 'Thuế GTGT', 'calc', { cls: 'col-disc num', group: 'Thuế' }),
      ],
      tabs: [
        { id: 'info', label: 'Thông tin kê khai', fields: [
          field('declarationStatus', 'Trạng thái kê khai', 'select', { options: ['Chưa kê khai', 'Đã kê khai', 'Đã nộp tờ khai'] }),
          field('taxPaymentNote', 'Ghi chú nộp thuế'),
        ] },
      ],
      records: [
        {
          id: 'bkg-2410', status: 'Đã nộp tờ khai',
          header: { period: 'Tháng 10/2024', periodType: 'Tháng', docDate: '2024-11-05', docNumber: 'BKG-2410', companyName: COMPANY.name, companyTax: COMPANY.tax, declarationNo: 'TK-GTGT-2410-01', submitDate: '2024-11-20', note: '', declarationStatus: 'Đã nộp tờ khai', taxPaymentNote: '' },
          lines: [
            { invoiceDate: '2024-10-18', invoiceNumber: '0002406', symbol: 'AA/24E', buyerTax: '2300456789', buyerName: 'Công ty CP Bất động sản Kinh Bắc', item: 'Máy đóng gói tự động', amount: 1250000000, vatRate: 10 },
            { invoiceDate: '2024-10-15', invoiceNumber: '0002405', symbol: 'AA/24E', buyerTax: '0101234567', buyerName: 'Tập đoàn Chế tạo Máy Mitsubishi VN', item: 'Vật tư bảo trì dây chuyền', amount: 980000000, vatRate: 10 },
            { invoiceDate: '2024-10-22', invoiceNumber: '0002408', symbol: 'AA/24E', buyerTax: '0309876543', buyerName: 'Hóa chất & Nhựa Bình Sơn TNHH', item: 'Hạt nhựa HDP', amount: 359000000, vatRate: 8 },
          ],
          payments: [], related: [], attachments: [],
        },
        {
          id: 'bkg-2411', status: 'Nháp',
          header: { period: 'Tháng 11/2024', periodType: 'Tháng', docDate: '2024-12-03', docNumber: 'BKG-2411', companyName: COMPANY.name, companyTax: COMPANY.tax, declarationNo: '', submitDate: '', note: 'Chờ hóa đơn cuối tháng', declarationStatus: 'Chưa kê khai', taxPaymentNote: '' },
          lines: [
            { invoiceDate: '2024-11-03', invoiceNumber: '0002501', symbol: 'AA/24E', buyerTax: '2300456789', buyerName: 'Công ty CP Bất động sản Kinh Bắc', item: 'Thiết bị điện công nghiệp', amount: 420000000, vatRate: 10 },
            { invoiceDate: '2024-11-05', invoiceNumber: '0002502', symbol: 'AA/24E', buyerTax: '0101234567', buyerName: 'Tập đoàn Chế tạo Máy Mitsubishi VN', item: 'Hàng xuất khẩu, không chịu thuế', amount: 200000000, vatRate: -1 },
          ],
          payments: [], related: [], attachments: [],
        },
      ],
      derive: (line) => { line.vat = taxOf(line.amount, line.vatRate); },
      footTotals: (rec) => [
        { label: 'Số hóa đơn', value: rec.lines.length, plain: true },
        { label: 'Doanh số chưa thuế', value: sum(rec.lines, 'amount') },
        { label: 'Thuế GTGT đầu ra', value: sum(rec.lines, 'vat'), strong: true },
      ],
      summaryLines: (rec) => {
        const rateRow = (rate) => {
          const rows = rec.lines.filter((line) => toNumber(line.vatRate) === rate);
          return { label: `Thuế suất ${rate}%`, text: `${formatMoney(sum(rows, 'amount'))} · thuế ${formatMoney(sum(rows, 'vat'))}` };
        };
        const kct = rec.lines.filter((line) => toNumber(line.vatRate) === -1);
        return [
          ...[10, 8, 5, 0].map(rateRow),
          { label: 'Không chịu thuế (KCT)', text: formatMoney(sum(kct, 'amount')) },
          { label: 'Tổng thuế GTGT đầu ra', value: sum(rec.lines, 'vat'), strong: true },
        ];
      },
      total: (rec) => sum(rec.lines, 'amount'),
    },

    'phieu-qua-tang': {
      label: 'Phiếu quà tặng',
      shortLabel: 'Phiếu quà tặng',
      description: 'Xuất hàng làm quà tặng, khuyến mại cho khách. Cập nhật định khoản chi phí và giá vốn theo tài khoản chọn.',
      numberPrefix: 'PQT',
      numberLabel: 'Số phiếu',
      dateLabel: 'Ngày lập',
      partnerLabel: 'Người nhận',
      keys: { number: 'docNumber', date: 'docDate', partner: 'recipient' },
      importable: true,
      payments: false,
      report: { title: 'Phiếu xuất kho hàng tặng khuyến mại', formNo: 'Mẫu số 02-VT (TT 200/2014/TT-BTC)', signers: ['Người lập phiếu', 'Người nhận quà', 'Thủ kho', 'Kế toán trưởng'] },
      filters: [
        { key: 'campaign', label: 'Chương trình', options: CAMPAIGNS },
        { key: 'warehouse', label: 'Kho xuất', options: WAREHOUSES },
      ],
      header: [
        field('recipient', 'Người nhận quà', 'select', { options: CUSTOMER_NAMES, required: true, span: 2 }),
        field('recipientCode', 'Mã khách hàng', 'readonly'),
        field('docDate', 'Ngày lập', 'date', { required: true }),
        field('docNumber', 'Số phiếu', 'readonly'),
        field('campaign', 'Chương trình', 'select', { options: CAMPAIGNS }),
        field('warehouse', 'Kho xuất', 'select', { options: WAREHOUSES }),
        field('reason', 'Lý do / diễn giải', 'text', { span: 2 }),
      ],
      lineColumns: [
        ...VAT_ONLY_LINE,
        col('qty', 'Số lượng', 'number', { cls: 'col-qty num', group: 'Số lượng', default: 0 }),
        col('unitCost', 'Giá vốn đơn vị', 'number', { cls: 'col-price num', group: 'Giá vốn', default: 0 }),
        col('costTotal', 'Tiền vốn', 'calc', { cls: 'col-cost-total num', group: 'Giá vốn' }),
      ],
      tabs: [
        { id: 'accounting', label: 'Hạch toán', accounting: true, fields: [
          field('expenseAccount', 'TK chi phí quà tặng', 'select', { options: accountOptions(['641', '6418']) }),
          field('inventoryAccount', 'TK hàng hóa xuất tặng', 'select', { options: accountOptions(['156', '155']) }),
        ] },
        { id: 'info', label: 'Chứng từ liên quan', documents: true },
        { id: 'extra', label: 'Bổ sung', fields: EXTRA_FIELDS },
      ],
      records: [
        {
          id: 'pqt-2412-001', status: 'Đã ghi sổ',
          header: { recipient: 'Tập đoàn Chế tạo Máy Mitsubishi VN', recipientCode: 'KH00012', docDate: '2024-12-20', docNumber: 'PQT-2412-001', campaign: 'Quà tặng cuối năm 2024', warehouse: 'Kho thành phẩm A', reason: 'Quà tặng khách hàng thân thiết cuối năm', expenseAccount: '641', inventoryAccount: '156', branch: 'Chi nhánh Hà Nội', department: 'Kinh doanh', lateInterest: 0, identityNumber: '', note: '' },
          lines: [{ code: 'VT004', item: 'Máy xay sinh tố công nghiệp', unit: 'Cái', qty: 2, unitCost: 3500000 }],
          payments: [], related: [{ type: 'Phiếu xuất kho', number: 'PXB-2412-004', date: '2024-12-20', amount: 7000000, status: 'Đã ghi sổ' }], attachments: [],
        },
        {
          id: 'pqt-2412-002', status: 'Nháp',
          header: { recipient: 'Công ty CP Bất động sản Kinh Bắc', recipientCode: 'KH00019', docDate: '2024-12-21', docNumber: 'PQT-2412-002', campaign: 'Khuyến mãi tri ân khách hàng', warehouse: 'Kho thành phẩm A', reason: 'Khuyến mãi tri ân khách hàng dự án', expenseAccount: '6418', inventoryAccount: '156', branch: 'Chi nhánh Hà Nội', department: 'Kinh doanh', lateInterest: 0, identityNumber: '', note: '' },
          lines: [{ code: 'VT005', item: 'Đồng hồ cảm biến', unit: 'Cái', qty: 5, unitCost: 800000 }],
          payments: [], related: [], attachments: [],
        },
      ],
      derive: (line) => { line.costTotal = mul(line.qty, line.unitCost); },
      footTotals: (rec) => [
        { label: 'Số lượng', value: sum(rec.lines, 'qty'), plain: true },
        { label: 'Tiền vốn quà tặng', value: sum(rec.lines, 'costTotal'), strong: true },
      ],
      summaryLines: (rec) => [
        { label: 'Số lượng quà tặng', value: sum(rec.lines, 'qty'), plain: true },
        { label: 'Tổng giá vốn quà tặng', value: sum(rec.lines, 'costTotal'), strong: true },
      ],
      total: (rec) => sum(rec.lines, 'costTotal'),
      accounting: (rec) => {
        const cost = sum(rec.lines, 'costTotal');
        return {
          debit: [{ account: rec.header.expenseAccount || '641', amount: cost }],
          credit: [{ account: rec.header.inventoryAccount || '156', amount: cost }],
        };
      },
    },
  };

  const prepareRecord = (type, rec) => {
    rec.lines.forEach((line) => type.derive(line, rec.header));
    return rec;
  };

  const blankLine = (type) => Object.fromEntries(type.lineColumns.map((column) => {
    if (column.type === 'date') return [column.key, todayIso()];
    if (column.default !== undefined) return [column.key, column.default];
    if (column.type === 'check') return [column.key, false];
    return [column.key, column.type === 'number' || column.type === 'calc' ? 0 : ''];
  }));

  const nextNumber = (type) => {
    const now = new Date();
    const stamp = `${String(now.getFullYear()).slice(-2)}${String(now.getMonth() + 1).padStart(2, '0')}`;
    return `${type.numberPrefix}-${stamp}-${String(type.records.length + 1).padStart(3, '0')}`;
  };

  window.VoucherTypes = {
    types,
    order: Object.keys(types),
    AUTOFILL,
    ACCOUNT_NAMES,
    COMPANY,
    PAYMENT_METHODS,
    esc,
    formatNumber,
    formatMoney,
    formatFx,
    formatDate,
    todayIso,
    statusTone,
    prepareRecord,
    blankLine,
    nextNumber,
    toNumber,
    moneyToWords,
    paidOf,
  };
})();
