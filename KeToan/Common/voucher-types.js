(() => {
  const toNumber = (value) => Number(value) || 0;
  const round = (value) => Math.round(toNumber(value));
  const mul = (a, b) => round(toNumber(a) * toNumber(b));
  const taxOf = (amount, rate) => (toNumber(rate) > 0 ? round((toNumber(amount) * toNumber(rate)) / 100) : 0);
  const sum = (lines, key) => lines.reduce((total, line) => total + toNumber(line[key]), 0);
  const field = (key, label, type = 'text', extra = {}) => ({ key, label, type, ...extra });
  const col = (key, label, type = 'text', extra = {}) => ({ key, label, type, ...extra });

  const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => escapes[char]);
  const formatNumber = (value) => toNumber(value).toLocaleString('vi-VN');
  const formatMoney = (value) => `${formatNumber(round(value))} ₫`;
  const formatDate = (iso) => {
    if (!iso) return '';
    const [year, month, day] = iso.split('-');
    return `${day}/${month}/${year}`;
  };
  const todayIso = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 10);
  };

  const SUCCESS_STATUSES = ['Đã ghi sổ', 'Đã phát hành', 'Đã kê khai', 'Đã nộp tờ khai', 'Đã được cấp mã', 'Đã lập'];
  const statusTone = (status) => (SUCCESS_STATUSES.includes(status) ? 'success' : 'warning');

  const CUSTOMERS = [
    { name: 'Tập đoàn Chế tạo Máy Mitsubishi VN', code: 'KH00012', tax: '0101234567', address: '54 Liễu Giai, Ba Đình, Hà Nội' },
    { name: 'Công ty CP Bất động sản Kinh Bắc', code: 'KH00047', tax: '2300456789', address: '12 Lý Thái Tổ, Bắc Ninh' },
    { name: 'Ngân hàng TMCP Ngoại Thương VN', code: 'KH00103', tax: '0100112233', address: '198 Trần Quang Khải, Hoàn Kiếm, Hà Nội' },
    { name: 'Hóa chất & Nhựa Bình Sơn TNHH', code: 'KH00058', tax: '0309876543', address: 'Lô C4, KCN Sóng Thần, Bình Dương' },
  ];
  const BRANCHES = [
    { name: 'Chi nhánh Hà Nội', tax: '0109876543-001', address: '54 Liễu Giai, Ba Đình, Hà Nội' },
    { name: 'Chi nhánh Bình Dương', tax: '0109876543-002', address: 'KCN Vsip, Bình Dương' },
    { name: 'Chi nhánh Đà Nẵng', tax: '0109876543-003', address: 'Khu CN Hòa Khánh, Đà Nẵng' },
  ];
  const COMPANY = { name: 'Công ty Cổ phần Tập đoàn Alpha', tax: '0109876543' };
  const CUSTOMER_NAMES = CUSTOMERS.map((customer) => customer.name);
  const BRANCH_NAMES = BRANCHES.map((branch) => branch.name);
  const WAREHOUSES = ['Kho thành phẩm A', 'Kho chi nhánh Hà Nội', 'Kho nguyên vật liệu', 'Kho chi nhánh Bình Dương'];
  const SALESPEOPLE = ['Nguyễn Minh Anh', 'Trần Quốc Bảo', 'Lê Thu Hà'];
  const CONTRACTS = ['HĐ-2024-018', 'HĐ-2024-026', 'HĐ-2024-031'];
  const CURRENCIES = ['VND', 'USD', 'EUR'];
  const DEPARTMENTS = ['Kinh doanh', 'Kho vận', 'Kế toán'];
  const PAYMENT_TERMS = ['Theo thỏa thuận', 'Thanh toán ngay', 'Trong 30 ngày'];
  const INVOICE_TEMPLATES = ['01GTKT0/001', '02GTTT0/001', '01/BK-CN', '02/PXKVC'];
  const ISSUE_MODES = ['HSM', 'MTT'];
  const VAT_RATES = [[0, '0%'], [5, '5%'], [8, '8%'], [10, '10%']];
  const VAT_RATES_WITH_KCT = [...VAT_RATES, [-1, 'KCT']];

  const ACCOUNT_NAMES = {
    131: 'Phải thu khách hàng',
    1361: 'Phải thu nội bộ',
    155: 'Thành phẩm',
    156: 'Hàng hóa',
    5111: 'Doanh thu bán hàng hóa',
    5212: 'Hàng bán bị trả lại',
    632: 'Giá vốn hàng bán',
    641: 'Chi phí bán hàng',
    6418: 'Chi phí bằng tiền khác',
    33311: 'Thuế GTGT đầu ra',
  };
  const accountOptions = (codes) => codes.map((code) => [code, `${code} · ${ACCOUNT_NAMES[code]}`]);

  const AUTOFILL = {
    customer: { list: CUSTOMERS, map: { customerCode: 'code', customerTax: 'tax', customerAddress: 'address' } },
    recipient: { list: CUSTOMERS, map: { recipientCode: 'code' } },
    branch: { list: BRANCHES, map: { branchTax: 'tax', branchAddress: 'address' } },
  };

  const EXTRA_FIELDS = [
    field('branch', 'Chi nhánh', 'select', { options: BRANCH_NAMES }),
    field('department', 'Bộ phận', 'select', { options: DEPARTMENTS }),
    field('note', 'Ghi chú nội bộ', 'text', { span: 2 }),
  ];

  const INVOICE_INFO_FIELDS = [
    field('invoiceTemplate', 'Mẫu hóa đơn', 'select', { options: INVOICE_TEMPLATES }),
    field('invoiceSymbol', 'Ký hiệu hóa đơn'),
    field('issueMode', 'Hình thức phát hành', 'select', { options: ISSUE_MODES }),
    field('eInvoiceNumber', 'Số hóa đơn điện tử', 'readonly'),
    field('issueStatus', 'Trạng thái phát hành', 'readonly'),
  ];

  const types = {
    'phieu-xuat-ban-hang': {
      label: 'Phiếu xuất bán hàng',
      shortLabel: 'Phiếu xuất bán hàng',
      description: 'Xuất hàng khỏi kho theo đơn đặt hàng, kèm thông tin xuất hóa đơn. Có thể nhập nhanh chi tiết từ file Excel.',
      numberPrefix: 'PXB',
      numberLabel: 'Số phiếu xuất',
      dateLabel: 'Ngày xuất',
      partnerLabel: 'Khách hàng',
      keys: { number: 'docNumber', date: 'docDate', partner: 'customer' },
      importable: true,
      header: [
        field('customer', 'Khách hàng', 'select', { options: CUSTOMER_NAMES, required: true, span: 2 }),
        field('customerCode', 'Mã khách hàng', 'readonly'),
        field('docDate', 'Ngày xuất', 'date', { required: true }),
        field('docNumber', 'Số phiếu xuất', 'readonly'),
        field('orderNumber', 'Số đơn hàng'),
        field('poNumber', 'Số PO khách hàng'),
        field('warehouse', 'Kho xuất hàng', 'select', { options: WAREHOUSES }),
        field('salesperson', 'Nhân viên kinh doanh', 'select', { options: SALESPEOPLE }),
        field('contract', 'Hợp đồng', 'select', { options: CONTRACTS }),
        field('currency', 'Đồng tiền', 'select', { options: CURRENCIES }),
        field('exchangeRate', 'Tỷ giá', 'number'),
        field('description', 'Diễn giải', 'text', { span: 2 }),
      ],
      lineColumns: [
        col('item', 'Hàng hóa', 'text', { cls: 'col-item' }),
        col('unit', 'ĐVT', 'text', { cls: 'col-unit' }),
        col('lot', 'Lô', 'text', { cls: 'col-lot' }),
        col('qty', 'Số lượng', 'number', { cls: 'col-qty num' }),
        col('price', 'Đơn giá bán', 'number', { cls: 'col-price num' }),
        col('amount', 'Thành tiền', 'calc', { cls: 'col-total num' }),
        col('costPrice', 'Giá vốn', 'number', { cls: 'col-cost num' }),
        col('costTotal', 'Tiền vốn', 'calc', { cls: 'col-cost-total num' }),
      ],
      tabs: [
        { id: 'extra', label: 'Bổ sung', fields: EXTRA_FIELDS },
        { id: 'accounting', label: 'Hạch toán', kind: 'accounting' },
        {
          id: 'info',
          label: 'Thông tin xuất hóa đơn',
          fields: [field('linkedInvoice', 'Số hóa đơn đã xuất'), field('linkedInvoiceDate', 'Ngày hóa đơn', 'date'), ...INVOICE_INFO_FIELDS],
        },
        { id: 'documents', label: 'Chứng từ liên quan', kind: 'documents' },
      ],
      records: [
        {
          id: 'pxb-2410-118',
          status: 'Đã ghi sổ',
          header: {
            customer: 'Tập đoàn Chế tạo Máy Mitsubishi VN', customerCode: 'KH00012', docDate: '2024-10-24', docNumber: 'PXB-2410-118',
            orderNumber: 'DH-2410-062', poNumber: 'PO-MIT-1024', warehouse: 'Kho thành phẩm A', salesperson: 'Nguyễn Minh Anh',
            contract: 'HĐ-2024-018', currency: 'VND', exchangeRate: 1, description: 'Xuất máy đóng gói theo đơn hàng DH-2410-062',
            branch: 'Chi nhánh Hà Nội', department: 'Kinh doanh', note: '', linkedInvoice: '0002410', linkedInvoiceDate: '2024-10-24',
            invoiceTemplate: '01GTKT0/001', invoiceSymbol: 'C24TAA', issueMode: 'HSM', eInvoiceNumber: '00002410', issueStatus: 'Đã phát hành',
          },
          lines: [
            { item: 'Máy đóng gói tự động', unit: 'Bộ', lot: 'L2410-01', qty: 2, price: 622500000, costPrice: 480000000 },
            { item: 'Băng tải phụ trợ', unit: 'Cái', lot: 'L2410-03', qty: 4, price: 18500000, costPrice: 12000000 },
          ],
          related: [{ type: 'Hóa đơn GTGT', number: '0002410', date: '2024-10-24', amount: 1319000000, status: 'Đã phát hành' }],
          attachments: [],
        },
        {
          id: 'pxb-2410-109',
          status: 'Nháp',
          header: {
            customer: 'Công ty CP Bất động sản Kinh Bắc', customerCode: 'KH00047', docDate: '2024-10-23', docNumber: 'PXB-2410-109',
            orderNumber: 'DH-2410-058', poNumber: '', warehouse: 'Kho thành phẩm A', salesperson: 'Trần Quốc Bảo', contract: 'HĐ-2024-026',
            currency: 'VND', exchangeRate: 1, description: 'Xuất vật tư bảo trì dây chuyền', branch: 'Chi nhánh Hà Nội', department: 'Kho vận', note: '',
            linkedInvoice: '', linkedInvoiceDate: '', invoiceTemplate: '01GTKT0/001', invoiceSymbol: 'C24TAA', issueMode: 'HSM',
            eInvoiceNumber: '', issueStatus: 'Chưa phát hành',
          },
          lines: [{ item: 'Vật tư bảo trì dây chuyền', unit: 'Bộ', lot: 'L2410-07', qty: 10, price: 5500000, costPrice: 4200000 }],
          related: [],
          attachments: [],
        },
      ],
      derive: (line) => {
        line.amount = mul(line.qty, line.price);
        line.costTotal = mul(line.qty, line.costPrice);
      },
      total: (lines) => sum(lines, 'amount'),
      footTotals: (lines) => [
        { label: 'Tổng số lượng', value: sum(lines, 'qty'), plain: true },
        { label: 'Tiền vốn', value: sum(lines, 'costTotal') },
        { label: 'Cộng tiền hàng', value: sum(lines, 'amount'), strong: true },
      ],
      summaryLines: (lines) => {
        const subtotal = sum(lines, 'amount');
        const cost = sum(lines, 'costTotal');
        return [
          { label: 'Cộng tiền hàng', value: subtotal },
          { label: 'Tiền vốn xuất kho', value: cost },
          { label: 'Lãi gộp dự kiến', value: subtotal - cost, strong: true },
        ];
      },
      accounting: (lines) => {
        const cost = sum(lines, 'costTotal');
        return { debit: [{ account: '632', amount: cost }], credit: [{ account: '156', amount: cost }] };
      },
    },

    'phieu-xuat-kho-van-chuyen': {
      label: 'Phiếu xuất kho kiêm vận chuyển nội bộ',
      shortLabel: 'Xuất kho kiêm vận chuyển',
      description: 'Xuất hàng chuyển giữa các kho nội bộ, kèm thông tin vận chuyển và phát hành lên cơ quan thuế.',
      numberPrefix: 'PXV',
      numberLabel: 'Số phiếu',
      dateLabel: 'Ngày lập',
      partnerLabel: 'Kho xuất',
      keys: { number: 'docNumber', date: 'docDate', partner: 'fromWarehouse' },
      importable: true,
      header: [
        field('fromWarehouse', 'Kho xuất', 'select', { options: WAREHOUSES, required: true }),
        field('toWarehouse', 'Kho nhận', 'select', { options: WAREHOUSES, required: true }),
        field('docDate', 'Ngày lập', 'date', { required: true }),
        field('docNumber', 'Số phiếu', 'readonly'),
        field('transferOrder', 'Lệnh điều động số'),
        field('purpose', 'Mục đích vận chuyển', 'select', { options: ['Luân chuyển nội bộ', 'Bảo hành / sửa chữa', 'Trưng bày / hội chợ'] }),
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
        col('item', 'Hàng hóa', 'text', { cls: 'col-item' }),
        col('unit', 'ĐVT', 'text', { cls: 'col-unit' }),
        col('lot', 'Lô', 'text', { cls: 'col-lot' }),
        col('qty', 'Số lượng', 'number', { cls: 'col-qty num' }),
        col('price', 'Giá xuất nội bộ', 'number', { cls: 'col-price num' }),
        col('amount', 'Thành tiền', 'calc', { cls: 'col-total num' }),
      ],
      tabs: [
        { id: 'extra', label: 'Bổ sung', fields: EXTRA_FIELDS },
        { id: 'accounting', label: 'Hạch toán', kind: 'accounting' },
        {
          id: 'info',
          label: 'Phát hành lên thuế',
          fields: [
            field('taxTemplate', 'Mẫu hóa đơn', 'select', { options: INVOICE_TEMPLATES }),
            field('taxSymbol', 'Ký hiệu'),
            field('taxIssueMode', 'Hình thức phát hành', 'select', { options: ISSUE_MODES }),
            field('taxAuthorityCode', 'Mã của cơ quan thuế'),
            field('taxSendStatus', 'Trạng thái gửi CQT', 'select', { options: ['Chưa gửi', 'Đã gửi', 'Đã được cấp mã'] }),
            field('taxSendDate', 'Ngày gửi cơ quan thuế', 'date'),
          ],
        },
        { id: 'documents', label: 'Chứng từ liên quan', kind: 'documents' },
      ],
      records: [
        {
          id: 'pxv-2410-031',
          status: 'Đã ghi sổ',
          header: {
            fromWarehouse: 'Kho thành phẩm A', toWarehouse: 'Kho chi nhánh Hà Nội', docDate: '2024-10-22', docNumber: 'PXV-2410-031',
            transferOrder: 'LDD-2410-08', purpose: 'Luân chuyển nội bộ', fromAddress: 'Kho thành phẩm A, KCN Vsip Bình Dương',
            toAddress: 'Kho chi nhánh Hà Nội, 54 Liễu Giai, Ba Đình', transportStart: '2024-10-22', transportEnd: '2024-10-23',
            transporter: 'Công ty TNHH Vận tải Hòa Bình', transporterTax: '3700112233', vehicle: '29C-123.45', driver: 'Phạm Văn Hùng',
            description: 'Chuyển máy đóng gói cho chi nhánh Hà Nội', branch: 'Trụ sở chính', department: 'Kho vận', note: '',
            taxTemplate: '02/PXKVC', taxSymbol: 'C24TVC', taxIssueMode: 'HSM', taxAuthorityCode: 'CQT-2410-0031',
            taxSendStatus: 'Đã được cấp mã', taxSendDate: '2024-10-22',
          },
          lines: [{ item: 'Máy đóng gói tự động', unit: 'Bộ', lot: 'L2410-01', qty: 1, price: 480000000 }],
          related: [],
          attachments: [],
        },
        {
          id: 'pxv-2410-032',
          status: 'Nháp',
          header: {
            fromWarehouse: 'Kho nguyên vật liệu', toWarehouse: 'Kho thành phẩm A', docDate: '2024-10-21', docNumber: 'PXV-2410-032',
            transferOrder: '', purpose: 'Luân chuyển nội bộ', fromAddress: 'Kho nguyên vật liệu, KCN Vsip Bình Dương',
            toAddress: 'Kho thành phẩm A, KCN Vsip Bình Dương', transportStart: '2024-10-21', transportEnd: '2024-10-21',
            transporter: 'Vận chuyển nội bộ', transporterTax: '', vehicle: '', driver: '', description: 'Chuyển nguyên liệu lên dây chuyền',
            branch: 'Trụ sở chính', department: 'Kho vận', note: '', taxTemplate: '02/PXKVC', taxSymbol: '', taxIssueMode: 'HSM',
            taxAuthorityCode: '', taxSendStatus: 'Chưa gửi', taxSendDate: '',
          },
          lines: [{ item: 'Hạt nhựa nguyên sinh HDP', unit: 'Kg', lot: 'NL-1021', qty: 500, price: 42000 }],
          related: [],
          attachments: [],
        },
      ],
      derive: (line) => {
        line.amount = mul(line.qty, line.price);
      },
      total: (lines) => sum(lines, 'amount'),
      footTotals: (lines) => [
        { label: 'Tổng số lượng', value: sum(lines, 'qty'), plain: true },
        { label: 'Cộng tiền (giá nội bộ)', value: sum(lines, 'amount'), strong: true },
      ],
      summaryLines: (lines) => [
        { label: 'Tổng số lượng', value: sum(lines, 'qty'), plain: true },
        { label: 'Cộng tiền (giá nội bộ)', value: sum(lines, 'amount'), strong: true },
      ],
      accounting: (lines, header) => {
        const amount = sum(lines, 'amount');
        return {
          debit: [{ account: '156', label: `Hàng hóa - ${header.toWarehouse || 'kho nhận'}`, amount }],
          credit: [{ account: '156', label: `Hàng hóa - ${header.fromWarehouse || 'kho xuất'}`, amount }],
        };
      },
    },

    'phieu-nhap-hang-ban-tra-lai': {
      label: 'Phiếu nhập hàng bán trả lại',
      shortLabel: 'Nhập hàng bán trả lại',
      description: 'Nhập lại hàng khách trả, đối chiếu với hóa đơn gốc và lưu trữ chứng từ gốc.',
      numberPrefix: 'PNTL',
      numberLabel: 'Số phiếu nhập',
      dateLabel: 'Ngày nhập',
      partnerLabel: 'Khách hàng',
      keys: { number: 'docNumber', date: 'docDate', partner: 'customer' },
      importable: true,
      header: [
        field('customer', 'Khách hàng', 'select', { options: CUSTOMER_NAMES, required: true, span: 2 }),
        field('customerCode', 'Mã khách hàng', 'readonly'),
        field('docDate', 'Ngày nhập', 'date', { required: true }),
        field('docNumber', 'Số phiếu nhập', 'readonly'),
        field('customerTax', 'Mã số thuế', 'readonly'),
        field('customerAddress', 'Địa chỉ', 'readonly', { span: 2 }),
        field('warehouse', 'Kho nhập', 'select', { options: WAREHOUSES }),
        field('returnReason', 'Lý do trả hàng', 'select', { options: ['Hàng lỗi, hỏng', 'Sai quy cách', 'Giao thừa', 'Khách hủy hợp đồng'] }),
        field('originalInvoice', 'Hóa đơn gốc (số)'),
        field('originalSymbol', 'Ký hiệu HĐ gốc'),
        field('originalDate', 'Ngày HĐ gốc', 'date'),
        field('originalRecord', 'Số chứng từ gốc', 'text', { span: 2 }),
        field('description', 'Diễn giải', 'text', { span: 2 }),
      ],
      lineColumns: [
        col('item', 'Hàng hóa', 'text', { cls: 'col-item' }),
        col('unit', 'ĐVT', 'text', { cls: 'col-unit' }),
        col('qty', 'Số lượng trả', 'number', { cls: 'col-qty num' }),
        col('price', 'Đơn giá', 'number', { cls: 'col-price num' }),
        col('amount', 'Thành tiền', 'calc', { cls: 'col-total num' }),
        col('vatRate', 'Thuế suất', 'select', { cls: 'col-rate num', options: VAT_RATES, numeric: true, default: 10 }),
        col('vat', 'Tiền thuế', 'calc', { cls: 'col-disc num' }),
        col('costPrice', 'Giá vốn', 'number', { cls: 'col-cost num' }),
        col('costTotal', 'Tiền vốn', 'calc', { cls: 'col-cost-total num' }),
      ],
      tabs: [
        { id: 'extra', label: 'Bổ sung', fields: EXTRA_FIELDS },
        { id: 'accounting', label: 'Hạch toán', kind: 'accounting' },
        {
          id: 'info',
          label: 'Hóa đơn gốc & điều chỉnh',
          fields: [
            field('invoiceTemplate', 'Mẫu hóa đơn gốc', 'select', { options: INVOICE_TEMPLATES }),
            field('issueMode', 'Hình thức phát hành', 'select', { options: ISSUE_MODES }),
            field('originalEInvoice', 'Số HĐ điện tử gốc', 'readonly'),
            field('paymentTerm', 'Điều khoản thanh toán', 'select', { options: PAYMENT_TERMS }),
            field('adjustInvoice', 'Hóa đơn điều chỉnh', 'select', { options: ['Chưa lập', 'Đã lập'] }),
            field('adjustInvoiceNumber', 'Số hóa đơn điều chỉnh'),
          ],
        },
        { id: 'documents', label: 'Chứng từ gốc', kind: 'documents', attachments: true },
      ],
      records: [
        {
          id: 'pntl-2410-006',
          status: 'Đã ghi sổ',
          header: {
            customer: 'Công ty CP Bất động sản Kinh Bắc', customerCode: 'KH00047', docDate: '2024-10-25', docNumber: 'PNTL-2410-006',
            customerTax: '2300456789', customerAddress: '12 Lý Thái Tổ, Bắc Ninh', warehouse: 'Kho thành phẩm A', returnReason: 'Hàng lỗi, hỏng',
            originalInvoice: '0002406', originalSymbol: 'C24TAA', originalDate: '2024-10-18', originalRecord: 'BB-TH-1024/05',
            description: 'Khách trả 1 máy đóng gói lỗi bộ điều khiển', branch: 'Chi nhánh Hà Nội', department: 'Kho vận', note: '',
            invoiceTemplate: '01GTKT0/001', issueMode: 'HSM', originalEInvoice: '00002406', paymentTerm: 'Theo thỏa thuận',
            adjustInvoice: 'Đã lập', adjustInvoiceNumber: '0002411',
          },
          lines: [{ item: 'Máy đóng gói tự động', unit: 'Bộ', qty: 1, price: 622500000, vatRate: 10, costPrice: 480000000 }],
          related: [{ type: 'Hóa đơn gốc', number: '0002406', date: '2024-10-18', amount: 1250000000, status: 'Đã phát hành' }],
          attachments: ['Biên bản trả hàng BB-TH-1024-05.pdf', 'Phiếu nhập kho trả hàng.pdf'],
        },
        {
          id: 'pntl-2410-007',
          status: 'Nháp',
          header: {
            customer: 'Ngân hàng TMCP Ngoại Thương VN', customerCode: 'KH00103', docDate: '2024-10-28', docNumber: 'PNTL-2410-007',
            customerTax: '0100112233', customerAddress: '198 Trần Quang Khải, Hoàn Kiếm, Hà Nội', warehouse: 'Kho thành phẩm A',
            returnReason: 'Sai quy cách', originalInvoice: '0002407', originalSymbol: 'C24TAA', originalDate: '2024-10-21', originalRecord: '',
            description: 'Trả 2 thiết bị sai quy cách điện áp', branch: 'Trụ sở chính', department: 'Kinh doanh', note: '',
            invoiceTemplate: '01GTKT0/001', issueMode: 'HSM', originalEInvoice: '00002407', paymentTerm: 'Thanh toán ngay',
            adjustInvoice: 'Chưa lập', adjustInvoiceNumber: '',
          },
          lines: [{ item: 'Thiết bị điện công nghiệp', unit: 'Bộ', qty: 2, price: 500000000, vatRate: 10, costPrice: 350000000 }],
          related: [],
          attachments: [],
        },
      ],
      derive: (line) => {
        line.amount = mul(line.qty, line.price);
        line.vat = taxOf(line.amount, line.vatRate);
        line.costTotal = mul(line.qty, line.costPrice);
      },
      total: (lines) => sum(lines, 'amount') + sum(lines, 'vat'),
      footTotals: (lines) => [
        { label: 'Tổng số lượng', value: sum(lines, 'qty'), plain: true },
        { label: 'Tiền thuế GTGT', value: sum(lines, 'vat') },
        { label: 'Cộng tiền hàng', value: sum(lines, 'amount'), strong: true },
      ],
      summaryLines: (lines) => {
        const subtotal = sum(lines, 'amount');
        const vat = sum(lines, 'vat');
        return [
          { label: 'Cộng tiền hàng', value: subtotal },
          { label: 'Tiền thuế GTGT', value: vat },
          { label: 'Tổng giá trị trả lại', value: subtotal + vat, strong: true },
          { label: 'Tiền vốn nhập lại', value: sum(lines, 'costTotal') },
        ];
      },
      accounting: (lines) => {
        const subtotal = sum(lines, 'amount');
        const vat = sum(lines, 'vat');
        const cost = sum(lines, 'costTotal');
        return {
          debit: [
            { account: '5212', amount: subtotal },
            { account: '33311', amount: vat },
            { account: '156', amount: cost },
          ],
          credit: [
            { account: '131', amount: subtotal + vat },
            { account: '632', amount: cost },
          ],
        };
      },
    },

    'hoa-don-dieu-chinh': {
      label: 'Hóa đơn điều chỉnh tăng/giảm',
      shortLabel: 'Hóa đơn điều chỉnh',
      description: 'Điều chỉnh tăng hoặc giảm tiền hàng, thuế của hóa đơn đã phát hành. Thông tin giống hóa đơn bán hàng.',
      numberPrefix: 'HDDC',
      numberLabel: 'Số hóa đơn',
      dateLabel: 'Ngày lập',
      partnerLabel: 'Khách hàng',
      keys: { number: 'docNumber', date: 'docDate', partner: 'customer' },
      importable: true,
      header: [
        field('customer', 'Khách hàng', 'select', { options: CUSTOMER_NAMES, required: true, span: 2 }),
        field('customerCode', 'Mã khách hàng', 'readonly'),
        field('docDate', 'Ngày lập', 'date', { required: true }),
        field('docNumber', 'Số hóa đơn', 'readonly'),
        field('customerAddress', 'Địa chỉ nhận hóa đơn', 'readonly', { span: 2 }),
        field('customerTax', 'Mã số thuế', 'readonly'),
        field('adjustType', 'Loại điều chỉnh', 'select', { options: ['Tăng', 'Giảm'], required: true }),
        field('salesperson', 'Nhân viên kinh doanh', 'select', { options: SALESPEOPLE }),
        field('contract', 'Hợp đồng', 'select', { options: CONTRACTS }),
        field('warehouse', 'Kho xuất hàng', 'select', { options: WAREHOUSES }),
        field('currency', 'Đồng tiền', 'select', { options: CURRENCIES }),
        field('exchangeRate', 'Tỷ giá', 'number'),
        field('originalInvoice', 'HĐ gốc bị điều chỉnh (số)'),
        field('originalDate', 'Ngày HĐ gốc', 'date'),
        field('originalSymbol', 'Ký hiệu HĐ gốc'),
        field('adjustReason', 'Lý do điều chỉnh', 'text', { span: 2 }),
        field('description', 'Diễn giải', 'text', { span: 2 }),
      ],
      lineColumns: [
        col('item', 'Hàng hóa', 'text', { cls: 'col-item' }),
        col('unit', 'ĐVT', 'text', { cls: 'col-unit' }),
        col('qty', 'Số lượng', 'number', { cls: 'col-qty num' }),
        col('price', 'Đơn giá điều chỉnh', 'number', { cls: 'col-price num' }),
        col('amount', 'Tiền hàng', 'calc', { cls: 'col-total num' }),
        col('vatRate', 'Thuế suất', 'select', { cls: 'col-rate num', options: VAT_RATES, numeric: true, default: 10 }),
        col('vat', 'Tiền thuế', 'calc', { cls: 'col-disc num' }),
        col('total', 'Tổng cộng', 'calc', { cls: 'col-total num' }),
      ],
      tabs: [
        { id: 'extra', label: 'Bổ sung', fields: EXTRA_FIELDS },
        { id: 'accounting', label: 'Hạch toán', kind: 'accounting' },
        { id: 'info', label: 'Hóa đơn điện tử', fields: INVOICE_INFO_FIELDS },
        { id: 'documents', label: 'Chứng từ liên quan', kind: 'documents' },
      ],
      records: [
        {
          id: 'hddc-2410-001',
          status: 'Đã phát hành',
          header: {
            customer: 'Tập đoàn Chế tạo Máy Mitsubishi VN', customerCode: 'KH00012', docDate: '2024-10-26', docNumber: '0002412',
            customerAddress: '54 Liễu Giai, Ba Đình, Hà Nội', customerTax: '0101234567', adjustType: 'Giảm', salesperson: 'Nguyễn Minh Anh',
            contract: 'HĐ-2024-018', warehouse: 'Kho thành phẩm A', currency: 'VND', exchangeRate: 1, originalInvoice: '0002410',
            originalDate: '2024-10-24', originalSymbol: 'C24TAA', adjustReason: 'Giảm giá theo biên bản thỏa thuận',
            description: 'Điều chỉnh giảm giá máy đóng gói', branch: 'Chi nhánh Hà Nội', department: 'Kinh doanh', note: '',
            invoiceTemplate: '01GTKT0/001', invoiceSymbol: 'C24TAA', issueMode: 'HSM', eInvoiceNumber: '00002412', issueStatus: 'Đã phát hành',
          },
          lines: [{ item: 'Máy đóng gói tự động', unit: 'Bộ', qty: 1, price: 50000000, vatRate: 10 }],
          related: [{ type: 'Hóa đơn gốc', number: '0002410', date: '2024-10-24', amount: 1319000000, status: 'Đã phát hành' }],
          attachments: [],
        },
        {
          id: 'hddc-2410-002',
          status: 'Nháp',
          header: {
            customer: 'Công ty CP Bất động sản Kinh Bắc', customerCode: 'KH00047', docDate: '2024-10-29', docNumber: '0002413',
            customerAddress: '12 Lý Thái Tổ, Bắc Ninh', customerTax: '2300456789', adjustType: 'Tăng', salesperson: 'Trần Quốc Bảo',
            contract: 'HĐ-2024-026', warehouse: 'Kho thành phẩm A', currency: 'VND', exchangeRate: 1, originalInvoice: '0002409',
            originalDate: '2024-10-23', originalSymbol: 'C24TAA', adjustReason: 'Bổ sung phí vận chuyển', description: 'Điều chỉnh tăng phí vận chuyển',
            branch: 'Chi nhánh Hà Nội', department: 'Kho vận', note: '', invoiceTemplate: '01GTKT0/001', invoiceSymbol: 'C24TAA',
            issueMode: 'HSM', eInvoiceNumber: '', issueStatus: 'Chưa phát hành',
          },
          lines: [{ item: 'Phí vận chuyển', unit: 'Chuyến', qty: 2, price: 2000000, vatRate: 10 }],
          related: [],
          attachments: [],
        },
      ],
      derive: (line) => {
        line.amount = mul(line.qty, line.price);
        line.vat = taxOf(line.amount, line.vatRate);
        line.total = line.amount + line.vat;
      },
      total: (lines) => sum(lines, 'total'),
      footTotals: (lines) => [
        { label: 'Tổng số lượng', value: sum(lines, 'qty'), plain: true },
        { label: 'Cộng tiền hàng', value: sum(lines, 'amount') },
        { label: 'Tiền thuế', value: sum(lines, 'vat') },
        { label: 'Tổng cộng', value: sum(lines, 'total'), strong: true },
      ],
      summaryLines: (lines, header) => [
        { label: 'Cộng tiền hàng điều chỉnh', value: sum(lines, 'amount') },
        { label: 'Thuế GTGT điều chỉnh', value: sum(lines, 'vat') },
        {
          label: header.adjustType === 'Giảm' ? 'Tổng giảm trên hóa đơn' : 'Tổng tăng trên hóa đơn',
          value: sum(lines, 'total'),
          strong: true,
        },
      ],
      accounting: (lines, header) => {
        const amount = sum(lines, 'amount');
        const vat = sum(lines, 'vat');
        const total = amount + vat;
        if (header.adjustType === 'Giảm') {
          return {
            debit: [{ account: '5111', amount }, { account: '33311', amount: vat }],
            credit: [{ account: '131', amount: total }],
          };
        }
        return {
          debit: [{ account: '131', amount: total }],
          credit: [{ account: '5111', amount }, { account: '33311', amount: vat }],
        };
      },
    },

    'hoa-don-bang-ke': {
      label: 'Hóa đơn bảng kê',
      shortLabel: 'Hóa đơn bảng kê',
      description: 'Bảng kê tổng hợp chứng từ bán hàng để xuất hóa đơn cho chi nhánh.',
      numberPrefix: 'BK',
      numberLabel: 'Số bảng kê',
      dateLabel: 'Ngày lập',
      partnerLabel: 'Chi nhánh nhận HĐ',
      keys: { number: 'docNumber', date: 'docDate', partner: 'branch' },
      importable: true,
      header: [
        field('branch', 'Chi nhánh nhận hóa đơn', 'select', { options: BRANCH_NAMES, required: true, span: 2 }),
        field('branchTax', 'MST chi nhánh', 'readonly'),
        field('docDate', 'Ngày lập', 'date', { required: true }),
        field('docNumber', 'Số bảng kê', 'readonly'),
        field('branchAddress', 'Địa chỉ chi nhánh', 'readonly', { span: 2 }),
        field('periodFrom', 'Kỳ từ ngày', 'date'),
        field('periodTo', 'Đến ngày', 'date'),
        field('description', 'Diễn giải', 'text', { span: 2 }),
      ],
      lineColumns: [
        col('refNumber', 'Số chứng từ bán', 'text', { cls: 'col-dispatch' }),
        col('refDate', 'Ngày chứng từ', 'date', { cls: 'col-date' }),
        col('item', 'Diễn giải hàng hóa', 'text', { cls: 'col-item' }),
        col('amount', 'Tiền chưa thuế', 'number', { cls: 'col-total num' }),
        col('vatRate', 'Thuế suất', 'select', { cls: 'col-rate num', options: VAT_RATES, numeric: true, default: 10 }),
        col('vat', 'Tiền thuế', 'calc', { cls: 'col-disc num' }),
        col('total', 'Tổng cộng', 'calc', { cls: 'col-total num' }),
      ],
      tabs: [
        { id: 'extra', label: 'Bổ sung', fields: EXTRA_FIELDS.slice(0, 2) },
        { id: 'accounting', label: 'Hạch toán', kind: 'accounting' },
        { id: 'info', label: 'Hóa đơn điện tử', fields: INVOICE_INFO_FIELDS },
        { id: 'documents', label: 'Chứng từ liên quan', kind: 'documents' },
      ],
      records: [
        {
          id: 'bk-2410-004',
          status: 'Đã phát hành',
          header: {
            branch: 'Chi nhánh Hà Nội', branchTax: '0109876543-001', branchAddress: '54 Liễu Giai, Ba Đình, Hà Nội', docDate: '2024-10-31',
            docNumber: 'BK-2410-004', periodFrom: '2024-10-01', periodTo: '2024-10-31',
            description: 'Bảng kê hóa đơn bán hàng tháng 10 cho chi nhánh Hà Nội', branch2: '',
            department: 'Kế toán', invoiceTemplate: '01/BK-CN', invoiceSymbol: 'C24BK', issueMode: 'HSM', eInvoiceNumber: '00000004', issueStatus: 'Đã phát hành',
          },
          lines: [
            { refNumber: 'PXB-2410-109', refDate: '2024-10-23', item: 'Vật tư bảo trì dây chuyền', amount: 55000000, vatRate: 10 },
            { refNumber: 'PXB-2410-118', refDate: '2024-10-24', item: 'Máy đóng gói tự động', amount: 120000000, vatRate: 10 },
          ],
          related: [],
          attachments: [],
        },
        {
          id: 'bk-2410-005',
          status: 'Nháp',
          header: {
            branch: 'Chi nhánh Bình Dương', branchTax: '0109876543-002', branchAddress: 'KCN Vsip, Bình Dương', docDate: '2024-10-31',
            docNumber: 'BK-2410-005', periodFrom: '2024-10-01', periodTo: '2024-10-31', description: 'Bảng kê hạt nhựa cho chi nhánh Bình Dương',
            department: 'Kế toán', invoiceTemplate: '01/BK-CN', invoiceSymbol: 'C24BK', issueMode: 'HSM', eInvoiceNumber: '', issueStatus: 'Chưa phát hành',
          },
          lines: [{ refNumber: 'PXB-2410-121', refDate: '2024-10-28', item: 'Hạt nhựa nguyên sinh HDP', amount: 35000000, vatRate: 8 }],
          related: [],
          attachments: [],
        },
      ],
      derive: (line) => {
        line.vat = taxOf(line.amount, line.vatRate);
        line.total = toNumber(line.amount) + line.vat;
      },
      total: (lines) => sum(lines, 'total'),
      footTotals: (lines) => [
        { label: 'Số dòng', value: lines.length, plain: true },
        { label: 'Cộng tiền chưa thuế', value: sum(lines, 'amount') },
        { label: 'Tiền thuế', value: sum(lines, 'vat') },
        { label: 'Tổng cộng', value: sum(lines, 'total'), strong: true },
      ],
      summaryLines: (lines) => [
        { label: 'Cộng tiền chưa thuế', value: sum(lines, 'amount') },
        { label: 'Tiền thuế GTGT', value: sum(lines, 'vat') },
        { label: 'Tổng thanh toán', value: sum(lines, 'total'), strong: true },
      ],
      accounting: (lines) => {
        const amount = sum(lines, 'amount');
        const vat = sum(lines, 'vat');
        return {
          debit: [{ account: '1361', amount: amount + vat }],
          credit: [{ account: '5111', amount }, { account: '33311', amount: vat }],
        };
      },
    },

    'bang-ke-hoa-don-gtgt-dau-ra': {
      label: 'Bảng kê hóa đơn GTGT đầu ra',
      shortLabel: 'Bảng kê GTGT đầu ra',
      description: 'Tổng hợp hóa đơn bán ra theo kỳ kê khai để nộp cùng tờ khai thuế GTGT.',
      numberPrefix: 'BKGTGT',
      numberLabel: 'Số bảng kê',
      dateLabel: 'Ngày lập',
      partnerLabel: 'Kỳ kê khai',
      keys: { number: 'docNumber', date: 'docDate', partner: 'period' },
      importable: false,
      header: [
        field('period', 'Kỳ kê khai', 'select', { options: ['Tháng 09/2024', 'Tháng 10/2024', 'Tháng 11/2024'], required: true }),
        field('periodType', 'Loại kỳ', 'select', { options: ['Tháng', 'Quý'] }),
        field('docDate', 'Ngày lập', 'date', { required: true }),
        field('docNumber', 'Số bảng kê', 'readonly'),
        field('companyName', 'Doanh nghiệp', 'readonly', { span: 2 }),
        field('companyTax', 'Mã số thuế', 'readonly'),
        field('declarationNo', 'Số tờ khai GTGT'),
        field('description', 'Ghi chú', 'text', { span: 2 }),
      ],
      lineColumns: [
        col('invoiceDate', 'Ngày HĐ', 'date', { cls: 'col-date' }),
        col('invoiceNumber', 'Số hóa đơn', 'text', { cls: 'col-dispatch' }),
        col('symbol', 'Ký hiệu', 'text', { cls: 'col-po' }),
        col('buyerTax', 'MST người mua', 'text', { cls: 'col-po' }),
        col('buyerName', 'Tên người mua', 'text', { cls: 'col-item' }),
        col('description', 'Hàng hóa, dịch vụ', 'text', { cls: 'col-item' }),
        col('amount', 'Doanh số chưa thuế', 'number', { cls: 'col-total num' }),
        col('vatRate', 'Thuế suất', 'select', { cls: 'col-rate num', options: VAT_RATES_WITH_KCT, numeric: true, default: 10 }),
        col('vat', 'Thuế GTGT', 'calc', { cls: 'col-disc num' }),
      ],
      tabs: [
        {
          id: 'info',
          label: 'Thông tin kê khai',
          fields: [
            field('declarationStatus', 'Trạng thái kê khai', 'select', { options: ['Chưa kê khai', 'Đã kê khai', 'Đã nộp tờ khai'] }),
            field('submitDate', 'Ngày nộp', 'date'),
          ],
        },
      ],
      records: [
        {
          id: 'bkgtgt-2410',
          status: 'Đã kê khai',
          header: {
            period: 'Tháng 10/2024', periodType: 'Tháng', docDate: '2024-11-05', docNumber: 'BKGTGT-2410', companyName: COMPANY.name,
            companyTax: COMPANY.tax, declarationNo: 'TK-GTGT-2410-01', description: 'Kê khai đầy đủ hóa đơn đầu ra tháng 10',
            declarationStatus: 'Đã nộp tờ khai', submitDate: '2024-11-20',
          },
          lines: [
            { invoiceDate: '2024-10-18', invoiceNumber: '0002406', symbol: 'C24TAA', buyerTax: '2300456789', buyerName: 'Công ty CP Bất động sản Kinh Bắc', description: 'Máy đóng gói', amount: 1250000000, vatRate: 10 },
            { invoiceDate: '2024-10-15', invoiceNumber: '0002405', symbol: 'C24TAA', buyerTax: '0101234567', buyerName: 'Tập đoàn Chế tạo Máy Mitsubishi VN', description: 'Vật tư bảo trì', amount: 980000000, vatRate: 10 },
            { invoiceDate: '2024-10-22', invoiceNumber: '0002408', symbol: 'C24TAA', buyerTax: '0309876543', buyerName: 'Hóa chất & Nhựa Bình Sơn TNHH', description: 'Hạt nhựa HDP', amount: 359000000, vatRate: 8 },
            { invoiceDate: '2024-10-20', invoiceNumber: '0002404', symbol: 'C24TAA', buyerTax: '0100112233', buyerName: 'Ngân hàng TMCP Ngoại Thương VN', description: 'Đào tạo vận hành', amount: 12000000, vatRate: -1 },
          ],
          related: [],
          attachments: [],
        },
        {
          id: 'bkgtgt-2411',
          status: 'Nháp',
          header: {
            period: 'Tháng 11/2024', periodType: 'Tháng', docDate: '2024-12-03', docNumber: 'BKGTGT-2411', companyName: COMPANY.name,
            companyTax: COMPANY.tax, declarationNo: '', description: '', declarationStatus: 'Chưa kê khai', submitDate: '',
          },
          lines: [{ invoiceDate: '2024-11-03', invoiceNumber: '0002501', symbol: 'C24TAA', buyerTax: '2300456789', buyerName: 'Công ty CP Bất động sản Kinh Bắc', description: 'Thiết bị điện', amount: 420000000, vatRate: 10 }],
          related: [],
          attachments: [],
        },
      ],
      derive: (line) => {
        line.vat = taxOf(line.amount, line.vatRate);
      },
      total: (lines) => sum(lines, 'amount'),
      footTotals: (lines) => [
        { label: 'Số hóa đơn', value: lines.length, plain: true },
        { label: 'Doanh số chưa thuế', value: sum(lines, 'amount') },
        { label: 'Thuế GTGT đầu ra', value: sum(lines, 'vat'), strong: true },
      ],
      summaryLines: (lines) => [
        ...[10, 8, 5, 0].map((rate) => {
          const rows = lines.filter((line) => toNumber(line.vatRate) === rate);
          return { label: `Thuế suất ${rate}%`, text: `${formatMoney(sum(rows, 'amount'))} · thuế ${formatMoney(sum(rows, 'vat'))}` };
        }),
        {
          label: 'Không chịu thuế (KCT)',
          text: formatMoney(sum(lines.filter((line) => toNumber(line.vatRate) === -1), 'amount')),
        },
        { label: 'Tổng thuế GTGT đầu ra', value: sum(lines, 'vat'), strong: true },
      ],
    },

    'phieu-qua-tang': {
      label: 'Phiếu quà tặng',
      shortLabel: 'Phiếu quà tặng',
      description: 'Xuất hàng làm quà tặng, khuyến mãi cho khách hàng. Định khoản chi phí và giá vốn có thể cập nhật ở tab Hạch toán.',
      numberPrefix: 'PQT',
      numberLabel: 'Số phiếu',
      dateLabel: 'Ngày lập',
      partnerLabel: 'Người nhận',
      keys: { number: 'docNumber', date: 'docDate', partner: 'recipient' },
      importable: false,
      header: [
        field('recipient', 'Người nhận quà', 'select', { options: CUSTOMER_NAMES, required: true, span: 2 }),
        field('recipientCode', 'Mã khách hàng', 'readonly'),
        field('docDate', 'Ngày lập', 'date', { required: true }),
        field('docNumber', 'Số phiếu', 'readonly'),
        field('campaign', 'Chương trình', 'select', { options: ['Quà tặng cuối năm 2024', 'Khuyến mãi tri ân khách hàng', 'Quà hội nghị khách hàng'], span: 2 }),
        field('warehouse', 'Kho xuất', 'select', { options: WAREHOUSES }),
        field('reason', 'Lý do tặng', 'text', { span: 2 }),
      ],
      lineColumns: [
        col('item', 'Hàng hóa', 'text', { cls: 'col-item' }),
        col('unit', 'ĐVT', 'text', { cls: 'col-unit' }),
        col('qty', 'Số lượng', 'number', { cls: 'col-qty num' }),
        col('unitCost', 'Giá vốn đơn vị', 'number', { cls: 'col-price num' }),
        col('costTotal', 'Tiền vốn', 'calc', { cls: 'col-cost-total num' }),
      ],
      tabs: [
        {
          id: 'accounting',
          label: 'Hạch toán',
          kind: 'accounting',
          fields: [
            field('expenseAccount', 'TK chi phí quà tặng', 'select', { options: accountOptions(['641', '6418']) }),
            field('inventoryAccount', 'TK hàng hóa xuất tặng', 'select', { options: accountOptions(['156', '155']) }),
          ],
        },
        { id: 'documents', label: 'Chứng từ liên quan', kind: 'documents' },
        { id: 'extra', label: 'Bổ sung', fields: EXTRA_FIELDS },
      ],
      records: [
        {
          id: 'pqt-2412-001',
          status: 'Đã ghi sổ',
          header: {
            recipient: 'Tập đoàn Chế tạo Máy Mitsubishi VN', recipientCode: 'KH00012', docDate: '2024-12-20', docNumber: 'PQT-2412-001',
            campaign: 'Quà tặng cuối năm 2024', warehouse: 'Kho thành phẩm A', reason: 'Quà tặng khách hàng thân thiết cuối năm',
            expenseAccount: '641', inventoryAccount: '156', branch: 'Trụ sở chính', department: 'Kinh doanh', note: '',
          },
          lines: [{ item: 'Máy xay sinh tố công nghiệp', unit: 'Cái', qty: 2, unitCost: 3500000 }],
          related: [{ type: 'Phiếu xuất kho', number: 'PXB-2412-004', date: '2024-12-20', amount: 7000000, status: 'Đã ghi sổ' }],
          attachments: [],
        },
        {
          id: 'pqt-2412-002',
          status: 'Nháp',
          header: {
            recipient: 'Công ty CP Bất động sản Kinh Bắc', recipientCode: 'KH00047', docDate: '2024-12-22', docNumber: 'PQT-2412-002',
            campaign: 'Khuyến mãi tri ân khách hàng', warehouse: 'Kho thành phẩm A', reason: 'Tặng đồng hồ cảm biến theo chương trình tri ân',
            expenseAccount: '6418', inventoryAccount: '156', branch: 'Chi nhánh Hà Nội', department: 'Kinh doanh', note: '',
          },
          lines: [{ item: 'Đồng hồ cảm biến', unit: 'Cái', qty: 5, unitCost: 800000 }],
          related: [],
          attachments: [],
        },
      ],
      derive: (line) => {
        line.costTotal = mul(line.qty, line.unitCost);
      },
      total: (lines) => sum(lines, 'costTotal'),
      footTotals: (lines) => [
        { label: 'Tổng số lượng', value: sum(lines, 'qty'), plain: true },
        { label: 'Tiền vốn quà tặng', value: sum(lines, 'costTotal'), strong: true },
      ],
      summaryLines: (lines) => [
        { label: 'Số lượng quà tặng', value: sum(lines, 'qty'), plain: true },
        { label: 'Tổng giá vốn quà tặng', value: sum(lines, 'costTotal'), strong: true },
      ],
      accounting: (lines, header) => {
        const cost = sum(lines, 'costTotal');
        return {
          debit: [{ account: header.expenseAccount || '641', amount: cost }],
          credit: [{ account: header.inventoryAccount || '156', amount: cost }],
        };
      },
    },
  };

  const prepareRecord = (type, record) => {
    record.lines.forEach((line) => type.derive(line, record.header));
    return record;
  };

  const blankLine = (type) => Object.fromEntries(
    type.lineColumns.map((column) => {
      if (column.type === 'date') return [column.key, todayIso()];
      if (column.default !== undefined) return [column.key, column.default];
      return [column.key, column.type === 'number' || column.type === 'calc' ? 0 : ''];
    }),
  );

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
  };
})();
