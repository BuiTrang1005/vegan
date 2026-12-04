(() => {
  const customers = [
    { code: 'KH00012', name: 'Tập đoàn Chế tạo Máy Mitsubishi VN', taxCode: '0101234567', address: '54 Liễu Giai, Ba Đình, Hà Nội', branch: 'CN01', warehouse: 'K01', salesperson: 'NV001', contract: 'HĐ-2024-018', paymentTerm: 'TAGREE', paymentMethod: 'CK', receivableAccount: '13111', vatRate: '10' },
    { code: 'KH00019', name: 'Công ty CP Bất động sản Kinh Bắc', taxCode: '2300123456', address: 'KCN Quế Võ, Bắc Ninh', branch: 'CN02', warehouse: 'K02', salesperson: 'NV002', contract: 'HĐ-2024-026', paymentTerm: 'T30', paymentMethod: 'CK', receivableAccount: '13111', vatRate: '10' },
    { code: 'KH00027', name: 'Ngân hàng TMCP Ngoại Thương VN', taxCode: '0100112345', address: '25 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội', branch: 'CN03', warehouse: 'K01', salesperson: 'NV001', contract: 'HĐ-2024-040', paymentTerm: 'T0', paymentMethod: 'CK', receivableAccount: '13111', vatRate: '10' },
    { code: 'KH00031', name: 'Hóa chất & Nhựa Bình Sơn TNHH', taxCode: '4300456789', address: 'KCN Quảng Phú, TP. Quảng Ngãi', branch: 'CN01', warehouse: 'K03', salesperson: 'NV003', contract: 'HĐ-2024-031', paymentTerm: 'T0', paymentMethod: 'TM', receivableAccount: '13111', vatRate: '10' },
    { code: 'KH00040', name: 'Công ty TNHH Thương mại Sao Mai', taxCode: '0312345678', address: '12 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh', branch: 'CN03', warehouse: 'K01', salesperson: 'NV002', contract: 'HĐ-2024-044', paymentTerm: 'T15', paymentMethod: 'CK', receivableAccount: '13111', vatRate: '10' },
  ];

  const items = [
    { code: 'VT001', name: 'Máy đóng gói tự động', unit: 'Bộ', price: 6225000000, cost: 5000000000 },
    { code: 'VT002', name: 'Vật tư bảo trì dây chuyền', unit: 'Bộ', price: 1200000000, cost: 900000000 },
    { code: 'VT003', name: 'Hạt nhựa nguyên sinh HDP', unit: 'Tấn', price: 1196666667, cost: 950000000 },
    { code: 'VT004', name: 'Thiết bị điện công nghiệp', unit: 'Lô', price: 2000000000, cost: 1500000000 },
    { code: 'VT005', name: 'Băng tải thép không gỉ', unit: 'Mét', price: 4500000, cost: 3000000 },
    { code: 'VT006', name: 'Động cơ điện 5,5kW', unit: 'Cái', price: 18500000, cost: 13000000 },
  ];

  const datasets = {
    customers,
    items,
    qualities: [
      { code: 'A', name: 'Loại A - Đạt chuẩn' },
      { code: 'B', name: 'Loại B - Giảm giá' },
      { code: 'C', name: 'Loại C - Hàng tồn kho' },
    ],
    departments: [
      { code: 'BP01', name: 'Phòng Kinh doanh 1' },
      { code: 'BP02', name: 'Phòng Kinh doanh 2' },
      { code: 'BP03', name: 'Phòng Kỹ thuật' },
    ],
    employees: [
      { code: 'NV001', name: 'Nguyễn Minh Anh' },
      { code: 'NV002', name: 'Trần Quốc Bảo' },
      { code: 'NV003', name: 'Lê Thu Hà' },
    ],
    contracts: [
      { code: 'HĐ-2024-018', name: 'Cung cấp máy đóng gói', customerCode: 'KH00012' },
      { code: 'HĐ-2024-026', name: 'Bảo trì dây chuyền', customerCode: 'KH00019' },
      { code: 'HĐ-2024-031', name: 'Cung cấp hạt nhựa', customerCode: 'KH00031' },
      { code: 'HĐ-2024-040', name: 'Thiết bị điện công nghiệp', customerCode: 'KH00027' },
      { code: 'HĐ-2024-044', name: 'Băng tải và động cơ', customerCode: 'KH00040' },
    ],
    branches: [
      { code: 'CN01', name: 'Trụ sở chính' },
      { code: 'CN02', name: 'Chi nhánh Hà Nội' },
      { code: 'CN03', name: 'Chi nhánh Bình Dương' },
    ],
    warehouses: [
      { code: 'K01', name: 'Kho thành phẩm A' },
      { code: 'K02', name: 'Kho chi nhánh Hà Nội' },
      { code: 'K03', name: 'Kho nguyên vật liệu' },
    ],
    accounts: [
      { code: '1111', name: 'Tiền mặt' },
      { code: '1121', name: 'Tiền gửi ngân hàng' },
      { code: '13111', name: 'Phải thu khách hàng trong nước' },
      { code: '3388', name: 'Phải trả, phải nộp khác' },
      { code: '5111', name: 'Doanh thu bán hàng hóa' },
      { code: '5211', name: 'Chiết khấu thương mại' },
      { code: '632', name: 'Giá vốn hàng bán' },
      { code: '33311', name: 'Thuế GTGT đầu ra' },
      { code: '156', name: 'Hàng hóa tồn kho' },
    ],
    paymentMethods: [
      { code: 'CK', name: 'Chuyển khoản', account: '1121', refType: 'bank' },
      { code: 'TM', name: 'Tiền mặt', account: '1111', refType: 'cash' },
      { code: 'DIEM', name: 'Đổi điểm', account: '3388', refType: 'voucher' },
      { code: 'VOUCHER', name: 'Voucher', account: '3388', refType: 'voucher' },
    ],
    vouchers: [
      { code: 'VC-2024-108', name: 'Voucher khách hàng thân thiết', type: 'VOUCHER', value: 2050000000 },
      { code: 'VC-2024-112', name: 'Voucher chương trình Q4', type: 'VOUCHER', value: 500000000 },
      { code: 'DP-2024-0456', name: 'Quy đổi 12.000 điểm', type: 'DIEM', value: 120000000 },
    ],
    dispatches: [
      { code: 'PXK-2411-001', name: 'Xuất bán máy đóng gói · Mitsubishi', date: '2024-12-01', customerCode: 'KH00012', warehouse: 'K01', salesperson: 'NV001', contract: 'HĐ-2024-018', orderNumber: 'DH-2411-018', po: 'PO-MIT-0091', lines: [{ itemCode: 'VT001', quality: 'A', quantity: 2 }] },
      { code: 'PXK-2411-002', name: 'Xuất vật tư bảo trì · Kinh Bắc', date: '2024-12-02', customerCode: 'KH00019', warehouse: 'K02', salesperson: 'NV002', contract: 'HĐ-2024-026', orderNumber: 'DH-2411-026', po: 'PO-KBA-0333', lines: [{ itemCode: 'VT002', quality: 'A', quantity: 4 }, { itemCode: 'VT006', quality: 'A', quantity: 6 }] },
      { code: 'PXK-2411-003', name: 'Xuất hạt nhựa · Bình Sơn', date: '2024-12-03', customerCode: 'KH00031', warehouse: 'K03', salesperson: 'NV003', contract: 'HĐ-2024-031', orderNumber: 'DH-2411-031', po: '', lines: [{ itemCode: 'VT003', quality: 'B', quantity: 3 }] },
    ],
    paymentTerms: [
      { code: 'T0', name: 'Thanh toán ngay', paymentDays: 0, discountDays: 0 },
      { code: 'T15', name: 'Thanh toán trong 15 ngày', paymentDays: 15, discountDays: 0 },
      { code: 'T30', name: 'Thanh toán trong 30 ngày', paymentDays: 30, discountDays: 0 },
      { code: 'TAGREE', name: 'Thanh toán theo thỏa thuận', paymentDays: null, discountDays: 0 },
    ],
    invoiceTypes: [
      { code: 'HDKPX', name: 'Hóa đơn kiêm phiếu xuất' },
      { code: 'HDBH', name: 'Hóa đơn bán hàng' },
      { code: 'HDXK', name: 'Hóa đơn xuất khẩu' },
      { code: 'HDDC', name: 'Hóa đơn điều chỉnh' },
      { code: 'HDKTT', name: 'Hóa đơn không thu tiền' },
    ],
    transactionTypes: [
      { code: 'TN', name: 'Bán hàng trong nước' },
      { code: 'XK', name: 'Bán hàng xuất khẩu' },
      { code: 'BT', name: 'Hàng biếu tặng' },
    ],
    transactionAccounts: [
      { code: 'TN', name: 'Bán hàng trong nước', receivable: '13111', revenue: '5111', discount: '5211', cogs: '632', vat: '33311', accountsText: '13111 · 5111 · 5211 · 632 · 33311' },
      { code: 'XK', name: 'Bán hàng xuất khẩu', receivable: '13111', revenue: '5111', discount: '5211', cogs: '632', vat: '', accountsText: '13111 · 5111 · 5211 · 632 (không thuế GTGT)' },
      { code: 'BT', name: 'Hàng biếu tặng', receivable: '', revenue: '', discount: '', cogs: '632', vat: '', accountsText: '632 (không doanh thu, không thuế)' },
    ],
    vatRates: [
      { code: '10', name: '10%' },
      { code: '8', name: '8%' },
      { code: '5', name: '5%' },
      { code: '0', name: '0%' },
      { code: '-1', name: 'Không chịu thuế' },
    ],
    invoiceForms: [
      { code: '01GTKT0/001', name: 'Hóa đơn GTGT', symbol: 'AA/24E' },
      { code: '01GTKT0/002', name: 'Hóa đơn GTGT (mẫu 2)', symbol: 'AB/24E' },
    ],
    currencies: [
      { code: 'VND', name: 'Đồng Việt Nam', rate: 1 },
      { code: 'USD', name: 'Đô la Mỹ', rate: 25400 },
      { code: 'EUR', name: 'Euro', rate: 27600 },
    ],
  };

  const invoices = {
    1: { id: '1', number: '0002410', date: '2024-10-24', customerCode: 'KH00012', branch: 'CN01', warehouse: 'K01', salesperson: 'NV001', contract: 'HĐ-2024-018', description: 'Bán máy đóng gói tự động theo hợp đồng HĐ-2024-018', items: [{ itemCode: 'VT001', quality: 'A', quantity: 2, price: 6225000000, discount: 0 }], payments: [{ method: 'CK', amount: 10400000000, reference: 'UNC-2410-0982' }, { method: 'VOUCHER', amount: 2050000000, reference: 'VC-2024-108' }] },
    2: { id: '2', number: '0002409', date: '2024-10-23', customerCode: 'KH00019', branch: 'CN02', warehouse: 'K02', salesperson: 'NV002', contract: 'HĐ-2024-026', description: 'Vật tư bảo trì dây chuyền', items: [{ itemCode: 'VT002', quality: 'A', quantity: 4, price: 1200000000, discount: 0 }], payments: [{ method: 'CK', amount: 4800000000, reference: 'UNC-2410-014' }] },
    3: { id: '3', number: '0002408', date: '2024-10-22', customerCode: 'KH00031', branch: 'CN01', warehouse: 'K03', salesperson: 'NV003', contract: 'HĐ-2024-031', description: 'Hạt nhựa nguyên sinh HDP', items: [{ itemCode: 'VT003', quality: 'B', quantity: 3, price: 1196666667, discount: 0 }], payments: [{ method: 'TM', amount: 3590000000, reference: 'PT-2410-033' }] },
    4: { id: '4', number: '0002407', date: '2024-10-21', customerCode: 'KH00027', branch: 'CN03', warehouse: 'K01', salesperson: 'NV001', contract: 'HĐ-2024-040', description: 'Thiết bị điện công nghiệp', items: [{ itemCode: 'VT004', quality: 'A', quantity: 1, price: 2000000000, discount: 0 }], payments: [] },
    5: { id: '5', number: '0002406', date: '2024-10-18', customerCode: 'KH00019', branch: 'CN02', warehouse: 'K02', salesperson: 'NV002', contract: 'HĐ-2024-026', description: 'Máy đóng gói tự động', items: [{ itemCode: 'VT001', quality: 'A', quantity: 1, price: 1250000000, discount: 0 }], payments: [] },
    6: { id: '6', number: '0002405', date: '2024-10-15', customerCode: 'KH00012', branch: 'CN01', warehouse: 'K01', salesperson: 'NV003', contract: 'HĐ-2024-018', description: 'Vật tư bảo trì dây chuyền', items: [{ itemCode: 'VT002', quality: 'A', quantity: 2, price: 490000000, discount: 0 }], payments: [] },
  };

  const nextInvoiceNumber = () => String(Math.max(...Object.values(invoices).map((invoice) => Number(invoice.number))) + 1).padStart(7, '0');

  window.LedgerMasterData = {
    load: async (entity) => (datasets[entity] ?? []).map((row) => ({ ...row })),
    getInvoice: (id) => invoices[id] ?? null,
    nextInvoiceNumber,
  };
})();
