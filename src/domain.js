import { categoryNames } from './data.js';

export function parseNumber(value) {
  const normalized = String(value ?? '').replace(/[۰-۹]/g, digit => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)).replace(/[٠-٩]/g, digit => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit)).replace(/[,٬\s]/g, '').replace('٫', '.');
  return normalized === '' ? NaN : Number(normalized);
}

function numeric(value, label, minimum = 0, integer = true) {
  const amount = parseNumber(value);
  if (!Number.isFinite(amount) || amount < minimum || amount > 100000000000000 || (integer && !Number.isInteger(amount))) throw new Error(`${label} را به‌صورت ${integer ? 'عدد صحیح' : 'عدد'} معتبر و ${minimum ? 'بزرگ‌تر از صفر' : 'نامنفی'} وارد کنید.`);
  if (!integer && Math.abs(Math.round(amount * 1000) / 1000 - amount) > 1e-8) throw new Error(`${label} را با حداکثر سه رقم اعشار وارد کنید.`);
  return amount;
}

function text(value, label, maximum = 100) {
  const result = String(value ?? '').trim();
  if (!result || result.length > maximum) throw new Error(`${label} را وارد کنید (حداکثر ${maximum} کاراکتر).`);
  return result;
}

function date(value) {
  const normalized = String(value ?? '').replace(/[۰-۹]/g, digit => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)).replace(/[٠-٩]/g, digit => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit));
  const match = normalized.match(/^(1405)\/(\d{1,2})\/(\d{1,2})$/);
  if (!match) throw new Error('تاریخ را در سال ۱۴۰۵ و با قالب ۱۴۰۵/۱۰/۰۳ وارد کنید.');
  const month = Number(match[2]), day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > (month < 7 ? 31 : month < 12 ? 30 : 29)) throw new Error('روز یا ماه واردشده معتبر نیست.');
  return { month, formatted: `1405/${String(month).padStart(2, '0')}/${String(day).padStart(2, '0')}`.replace(/\d/g, digit => '۰۱۲۳۴۵۶۷۸۹'[digit]) };
}

function nextId(rows, prefix, width = 3) {
  const highest = Math.max(0, ...rows.map(row => Number(row.id.slice(prefix.length)) || 0));
  return `${prefix}${String(highest + 1).padStart(width, '0')}`;
}

function upsert(rows, record, id) {
  if (id) {
    const index = rows.findIndex(row => row.id === id);
    if (index < 0) throw new Error('رکورد موردنظر پیدا نشد.');
    rows[index] = record;
  } else rows.unshift(record);
  return record;
}

export function recordCost(data, values, id = '') {
  const title = text(values.title, 'شرح هزینه'), amount = numeric(values.amount, 'مبلغ هزینه', 1);
  if (!Object.hasOwn(categoryNames, values.type)) throw new Error('نوع هزینه را انتخاب کنید.');
  if (!data.centers.some(center => center.name === values.center)) throw new Error('مرکز هزینه معتبر را انتخاب کنید.');
  const enteredDate = date(values.date);
  if (![8, 9, 10].includes(enteredDate.month)) throw new Error('دوره‌های فعال این دمو آبان، آذر و دی ۱۴۰۵ هستند.');
  return upsert(data.costs, { id: id || nextId(data.costs, 'C-', 4), title, amount, type: values.type, center: values.center, date: enteredDate.formatted, period: 10 - enteredDate.month, description: String(values.description ?? '').trim().slice(0, 500) }, id);
}

export function recordOrder(data, values, id = '') {
  const product = text(values.product, 'نام محصول', 70), code = text(values.code, 'کد محصول', 30), quantity = numeric(values.quantity, 'تعداد سفارش', 1), unitCost = numeric(values.unitCost, 'بهای استاندارد هر واحد', 1);
  if (!['active', 'pending', 'complete'].includes(values.status)) throw new Error('وضعیت سفارش معتبر نیست.');
  if (!data.centers.some(center => center.name === values.center)) throw new Error('مرکز تولید معتبر را انتخاب کنید.');
  const due = date(values.due).formatted;
  const produced = values.status === 'complete' ? quantity : values.status === 'pending' ? 0 : numeric(values.produced, 'تعداد تولیدشده');
  if (produced > quantity) throw new Error('تعداد تولیدشده نمی‌تواند از تعداد سفارش بیشتر باشد.');
  const status = produced === quantity ? 'complete' : values.status;
  return upsert(data.orders, { id: id || nextId(data.orders, 'PR-1405-'), product, code, quantity, produced, unitCost, due, center: values.center, status }, id);
}

export function recordMaterial(data, values) {
  const name = text(values.name, 'نام کالا', 70), stock = numeric(values.stock, 'موجودی اولیه', 0, false), minimum = numeric(values.minimum, 'نقطه سفارش', 0, false), price = numeric(values.price, 'بهای واحد', 1);
  if (!['فلزات', 'قطعات', 'مواد مصرفی'].includes(values.group)) throw new Error('گروه کالا معتبر نیست.');
  if (!['کیلوگرم', 'عدد', 'لیتر', 'بسته'].includes(values.unit)) throw new Error('واحد کالا معتبر نیست.');
  if (['عدد', 'بسته'].includes(values.unit) && (!Number.isInteger(stock) || !Number.isInteger(minimum))) throw new Error('موجودی و نقطه سفارش برای واحد عدد یا بسته باید صحیح باشند.');
  if (data.inventory.some(item => item.name === name)) throw new Error('کالایی با این نام قبلاً ثبت شده است.');
  const warehouse = text(values.warehouse, 'نام انبار', 70);
  const record = { id: nextId(data.inventory, 'MT-'), name, stock, minimum, price, group: values.group, unit: values.unit, warehouse };
  data.inventory.unshift(record);
  return record;
}

export function recordStock(data, values, id) {
  const item = data.inventory.find(material => material.id === id);
  if (!item) throw new Error('کالای انتخاب‌شده پیدا نشد.');
  if (!['in', 'out'].includes(values.direction)) throw new Error('نوع گردش انبار را انتخاب کنید.');
  const quantity = numeric(values.quantity, 'مقدار گردش', .001, ['عدد', 'بسته'].includes(item.unit)), reason = text(values.reason, 'شرح گردش', 200);
  if (values.direction === 'out' && quantity > item.stock) throw new Error('مقدار خروج بیشتر از موجودی انبار است.');
  const after = Math.round((item.stock + (values.direction === 'in' ? quantity : -quantity)) * 1000) / 1000;
  if (after > 100000000000000) throw new Error('موجودی نهایی خارج از محدوده مجاز است.');
  const record = { id: nextId(data.movements, 'MV-', 4), materialId: id, name: item.name, unit: item.unit, direction: values.direction, quantity, reason, after, date: '۱۴۰۵/۱۰/۰۳' };
  item.stock = after;
  data.movements.unshift(record);
  return record;
}

export function recordCenter(data, values, period = 0) {
  const name = text(values.name, 'نام مرکز هزینه', 60), manager = text(values.manager, 'نام مسئول', 60), budget = numeric(values.budget, 'بودجه مرکز');
  if (data.centers.some(center => center.name === name)) throw new Error('مرکزی با این نام قبلاً وجود دارد.');
  const record = { id: nextId(data.centers, 'CC-'), name, manager, budget, budgets: { 0: 0, 1: 0, 2: 0, [period]: budget }, icon: 'centers', color: ['green', 'blue', 'purple', 'amber', 'pink'][data.centers.length % 5] };
  data.centers.push(record);
  return record;
}

export function recordBudgets(data, values, period = 0) {
  const updates = data.centers.map(center => ({ center, amount: numeric(values[center.id], `بودجه ${center.name}`) }));
  updates.forEach(({ center, amount }) => { center.budgets = { ...center.budgets, [period]: amount }; });
}

export function recordUser(data, values, id = '') {
  const name = text(values.name, 'نام عضو', 60), email = text(values.email, 'ایمیل', 100).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('ایمیل معتبر وارد کنید.');
  if (data.users.some(user => user.email.toLowerCase() === email && user.id !== id)) throw new Error('این ایمیل قبلاً برای عضو دیگری ثبت شده است.');
  if (!['مدیر سیستم', 'مدیر مالی', 'مدیر تولید', 'حسابدار'].includes(values.role)) throw new Error('نقش سازمانی معتبر را انتخاب کنید.');
  if (!['فعال', 'غیرفعال'].includes(values.status)) throw new Error('وضعیت عضو معتبر نیست.');
  const existing = data.users.find(user => user.id === id);
  return upsert(data.users, { id: id || nextId(data.users, 'USR-'), name, email, role: values.role, status: values.status, color: existing?.color || ['green', 'purple', 'blue', 'pink'][data.users.length % 4] }, id);
}

export function recordSettings(data, values) {
  const company = text(values.company, 'نام شرکت', 70), manager = text(values.manager, 'نام مدیر مجموعه', 60), email = String(values.email ?? '').trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('ایمیل معتبر وارد کنید.');
  data.settings = { ...data.settings, company, manager, email, phone: String(values.phone ?? '').trim().slice(0, 20), fiscalYear: '۱۴۰۵', address: String(values.address ?? '').trim().slice(0, 250) };
}

export function csvContent(rows) {
  const escapeCell = value => {
    let cell = String(value ?? '');
    if (typeof value === 'string' && (/^[\t\r]/.test(cell) || /^[\s\u200e\u200f]*[=+@\-]/.test(cell))) cell = `'${cell}`;
    return `"${cell.replace(/"/g, '""')}"`;
  };
  return '\uFEFF' + rows.map(row => row.map(escapeCell).join(',')).join('\r\n');
}
