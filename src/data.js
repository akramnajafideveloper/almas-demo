export const fa = value => Number(value).toLocaleString('fa-IR');
export const money = value => fa(Math.round(value));
export const categoryNames = { materials: 'مواد مستقیم', labor: 'دستمزد مستقیم', overhead: 'سربار تولید' };
export const categoryColors = { materials: '#278b6d', labor: '#8cd5bd', overhead: '#e6be79' };
export const statusNames = { active: 'در حال تولید', complete: 'تکمیل شده', pending: 'در انتظار' };
export const periodNames = ['دی ۱۴۰۵', 'آذر ۱۴۰۵', 'آبان ۱۴۰۵'];
export const periodFactors = [1, .8354, .8875];
export const initialData = {
  version: 1,
  productionHistory: { 1: 12500, 2: 13200 },
  costs: [
    { id: 'C-1008', title: 'خرید ورق فولادی ST37', type: 'materials', amount: 1135000000, center: 'مرکز تولید', date: '۱۴۰۵/۱۰/۰۳', description: 'مواد اولیه خط تولید قطعات فلزی', period: 0 },
    { id: 'C-1007', title: 'حقوق پرسنل خط تولید', type: 'labor', amount: 685900000, center: 'مرکز تولید', date: '۱۴۰۵/۱۰/۰۳', description: 'دستمزد مستقیم پرسنل تولید در دوره جاری', period: 0 },
    { id: 'C-1006', title: 'خرید آلیاژ آلومینیوم', type: 'materials', amount: 628375000, center: 'ریخته‌گری', date: '۱۴۰۵/۱۰/۰۲', description: 'آلیاژ مورد نیاز سفارش پوسته آلومینیومی', period: 0 },
    { id: 'C-1005', title: 'برق و انرژی کارخانه', type: 'overhead', amount: 283225000, center: 'تأسیسات و انرژی', date: '۱۴۰۵/۱۰/۰۲', description: 'هزینه انرژی مصرفی تجهیزات تولید', period: 0 },
    { id: 'C-1004', title: 'دستمزد بخش مونتاژ', type: 'labor', amount: 390000000, center: 'مونتاژ و بسته‌بندی', date: '۱۴۰۵/۱۰/۰۲', description: 'حقوق و مزایای کارکنان بخش مونتاژ', period: 0 },
    { id: 'C-1003', title: 'قطعات و ملزومات مونتاژ', type: 'materials', amount: 350000000, center: 'مونتاژ و بسته‌بندی', date: '۱۴۰۵/۱۰/۰۱', description: 'ملزومات مصرفی و قطعات واسط', period: 0 },
    { id: 'C-1002', title: 'سرویس و نگهداری ماشین‌آلات', type: 'overhead', amount: 215000000, center: 'تعمیر و نگهداری', date: '۱۴۰۵/۱۰/۰۱', description: 'سرویس دوره‌ای ماشین‌آلات و تجهیزات', period: 0 },
    { id: 'C-1001', title: 'استهلاک تجهیزات تولید', type: 'overhead', amount: 155000000, center: 'مرکز تولید', date: '۱۴۰۵/۱۰/۰۱', description: 'سهم استهلاک ماشین‌آلات در دوره جاری', period: 0 },
    { id: 'C-0998', title: 'مواد اولیه آذرماه', type: 'materials', amount: 1769000000, center: 'مرکز تولید', date: '۱۴۰۵/۰۹/۲۹', description: 'خلاصه هزینه مواد مستقیم دوره قبل', period: 1 },
    { id: 'C-0997', title: 'دستمزد آذرماه', type: 'labor', amount: 899000000, center: 'مرکز تولید', date: '۱۴۰۵/۰۹/۲۹', description: 'خلاصه هزینه دستمزد دوره قبل', period: 1 },
    { id: 'C-0996', title: 'سربار آذرماه', type: 'overhead', amount: 542000000, center: 'تأسیسات و انرژی', date: '۱۴۰۵/۰۹/۲۹', description: 'خلاصه سربار دوره قبل', period: 1 },
    { id: 'C-0988', title: 'مواد اولیه آبان‌ماه', type: 'materials', amount: 1850000000, center: 'مرکز تولید', date: '۱۴۰۵/۰۸/۳۰', description: 'خلاصه هزینه مواد مستقیم آبان', period: 2 },
    { id: 'C-0987', title: 'دستمزد آبان‌ماه', type: 'labor', amount: 950000000, center: 'مرکز تولید', date: '۱۴۰۵/۰۸/۳۰', description: 'خلاصه هزینه دستمزد آبان', period: 2 },
    { id: 'C-0986', title: 'سربار آبان‌ماه', type: 'overhead', amount: 610000000, center: 'تأسیسات و انرژی', date: '۱۴۰۵/۰۸/۳۰', description: 'خلاصه سربار آبان', period: 2 },
  ],
  orders: [
    { id: 'PR-1405-028', product: 'فلنج فولادی', code: 'FL-120', quantity: 2500, produced: 1875, unitCost: 128000, due: '۱۴۰۵/۱۰/۰۸', status: 'active', center: 'مرکز تولید' },
    { id: 'PR-1405-027', product: 'پوسته آلومینیومی', code: 'AL-240', quantity: 1800, produced: 1080, unitCost: 245000, due: '۱۴۰۵/۱۰/۱۰', status: 'active', center: 'ریخته‌گری' },
    { id: 'PR-1405-026', product: 'شفت صنعتی', code: 'SH-080', quantity: 3000, produced: 3000, unitCost: 186000, due: '۱۴۰۵/۱۰/۰۵', status: 'complete', center: 'مرکز تولید' },
    { id: 'PR-1405-025', product: 'مجموعه چرخ‌دنده', code: 'GR-360', quantity: 950, produced: 0, unitCost: 418000, due: '۱۴۰۵/۱۰/۱۵', status: 'pending', center: 'مونتاژ و بسته‌بندی' },
    { id: 'PR-1405-024', product: 'اتصال فولادی', code: 'CN-060', quantity: 4200, produced: 1680, unitCost: 72000, due: '۱۴۰۵/۱۰/۱۲', status: 'active', center: 'مرکز تولید' },
    { id: 'PR-1405-023', product: 'بلوک سیلندر', code: 'CY-400', quantity: 600, produced: 180, unitCost: 890000, due: '۱۴۰۵/۱۰/۱۸', status: 'active', center: 'ریخته‌گری' },
    { id: 'PR-1405-022', product: 'براکت نگهدارنده', code: 'BR-150', quantity: 1600, produced: 800, unitCost: 95000, due: '۱۴۰۵/۱۰/۱۴', status: 'active', center: 'مونتاژ و بسته‌بندی' },
    { id: 'PR-1405-021', product: 'درپوش صنعتی', code: 'CP-090', quantity: 2400, produced: 480, unitCost: 68000, due: '۱۴۰۵/۱۰/۱۶', status: 'active', center: 'مرکز تولید' },
    { id: 'PR-1405-020', product: 'رینگ آب‌بندی', code: 'RG-030', quantity: 5000, produced: 3250, unitCost: 34000, due: '۱۴۰۵/۱۰/۱۱', status: 'active', center: 'مونتاژ و بسته‌بندی' },
    { id: 'PR-1405-019', product: 'بوش برنزی', code: 'BU-070', quantity: 3200, produced: 2240, unitCost: 78000, due: '۱۴۰۵/۱۰/۰۹', status: 'active', center: 'ریخته‌گری' },
  ],
  inventory: [
    { id: 'MT-001', name: 'ورق فولادی ST37', group: 'فلزات', stock: 12500, minimum: 5000, unit: 'کیلوگرم', price: 46500, warehouse: 'انبار مواد اولیه' },
    { id: 'MT-002', name: 'شمش آلومینیوم', group: 'فلزات', stock: 1850, minimum: 2500, unit: 'کیلوگرم', price: 189000, warehouse: 'انبار مواد اولیه' },
    { id: 'MT-003', name: 'میلگرد آلیاژی', group: 'فلزات', stock: 8200, minimum: 3000, unit: 'کیلوگرم', price: 58000, warehouse: 'انبار مواد اولیه' },
    { id: 'MT-004', name: 'بلبرینگ صنعتی 6205', group: 'قطعات', stock: 160, minimum: 200, unit: 'عدد', price: 285000, warehouse: 'انبار قطعات' },
    { id: 'MT-005', name: 'روغن هیدرولیک', group: 'مواد مصرفی', stock: 840, minimum: 300, unit: 'لیتر', price: 148000, warehouse: 'انبار مواد مصرفی' },
    { id: 'MT-006', name: 'الکترود جوشکاری', group: 'مواد مصرفی', stock: 95, minimum: 150, unit: 'بسته', price: 375000, warehouse: 'انبار مواد مصرفی' },
    { id: 'MT-007', name: 'پیچ و مهره M12', group: 'قطعات', stock: 18000, minimum: 5000, unit: 'عدد', price: 8500, warehouse: 'انبار قطعات' },
    { id: 'MT-008', name: 'شمش برنز', group: 'فلزات', stock: 3200, minimum: 1000, unit: 'کیلوگرم', price: 425000, warehouse: 'انبار مواد اولیه' },
  ],
  centers: [
    { id: 'CC-001', name: 'مرکز تولید', manager: 'علی رضایی', budget: 2300000000, icon: 'production', color: 'green' },
    { id: 'CC-002', name: 'ریخته‌گری', manager: 'محمد احمدی', budget: 800000000, icon: 'layers', color: 'blue' },
    { id: 'CC-003', name: 'مونتاژ و بسته‌بندی', manager: 'سارا کریمی', budget: 850000000, icon: 'box', color: 'purple' },
    { id: 'CC-004', name: 'تأسیسات و انرژی', manager: 'رضا محمدی', budget: 350000000, icon: 'sparkles', color: 'amber' },
    { id: 'CC-005', name: 'تعمیر و نگهداری', manager: 'مریم حسینی', budget: 300000000, icon: 'settings', color: 'pink' },
  ],
  users: [
    { id: 'USR-001', name: 'مهدی احمدی', email: 'mahdi@arya.example', role: 'مدیر سیستم', status: 'فعال', color: 'green' },
    { id: 'USR-002', name: 'سارا کریمی', email: 'sara@arya.example', role: 'مدیر مالی', status: 'فعال', color: 'purple' },
    { id: 'USR-003', name: 'علی رضایی', email: 'ali@arya.example', role: 'مدیر تولید', status: 'فعال', color: 'blue' },
    { id: 'USR-004', name: 'مریم حسینی', email: 'maryam@arya.example', role: 'حسابدار', status: 'فعال', color: 'pink' },
  ],
  movements: [],
  settings: { company: 'شرکت صنعتی آریا', manager: 'مهدی احمدی', email: 'info@arya.example', phone: '۰۲۱۴۴۸۸۰۰۰۰', fiscalYear: '۱۴۰۵', address: 'تهران، شهرک صنعتی شمس‌آباد', lowStock: true, budgetAlert: true, productionAlert: true },
};

export function loadData() {
  try {
    const stored = JSON.parse(localStorage.getItem('almas-demo-v1'));
    if (stored?.version === initialData.version && ['costs', 'orders', 'inventory', 'centers', 'users', 'movements'].every(key => Array.isArray(stored[key])) && stored.settings) return stored;
  } catch { }
  return structuredClone(initialData);
}

export function saveData(data) {
  try { localStorage.setItem('almas-demo-v1', JSON.stringify(data)); return true; }
  catch { return false; }
}
