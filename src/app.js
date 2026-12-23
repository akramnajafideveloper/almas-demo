import { icon } from './icons.js';
import { initialData, loadData, saveData, fa, money, categoryNames, categoryColors, statusNames, periodNames } from './data.js';
import { renderers, escapeHTML as esc, filterRows, costTable, getTotal, getTotals, getRevenue, producedUnits, centerActual, centerBudget, totalBudget, emptyState, progress, statusBadge, button } from './views.js';
import { recordCost, recordOrder, recordMaterial, recordStock, recordCenter, recordBudgets, recordUser, recordSettings, csvContent } from './domain.js';

let data = loadData();
const ui = { page: 'dashboard', period: 0, chartMode: 'monthly', tableQuery: '', costType: 'all', productionStatus: 'all', inventoryGroup: 'all', reportTab: 'financial', settingsTab: 'general', sidebarOpen: false, notificationsRead: false, searchOpen: false };
let lastFocused = null;
const navigation = [
  ['dashboard', 'dashboard', 'داشبورد مدیریت'],
  ['costs', 'costs', 'مدیریت هزینه‌ها'],
  ['production', 'production', 'سفارش‌های تولید'],
  ['inventory', 'inventory', 'انبار و مواد اولیه'],
  ['centers', 'centers', 'مراکز هزینه'],
  ['reports', 'reports', 'گزارش‌ها و تحلیل‌ها'],
  ['budgets', 'budget', 'بودجه و انحرافات'],
  ['team', 'team', 'اعضای تیم'],
  ['settings', 'settings', 'تنظیمات مجموعه'],
];
const demoDate = new Date('2026-12-24T12:00:00+03:30');
const mobileMedia = window.matchMedia('(max-width: 680px)');
const dateParts = new Intl.DateTimeFormat('fa-IR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Tehran' }).formatToParts(demoDate);
const datePart = name => dateParts.find(part => part.type === name)?.value || '';
const dateLabel = `${datePart('weekday')}، ${datePart('day')} ${datePart('month')} ${datePart('year')}`;
const initials = name => name.split(' ').filter(Boolean).slice(0, 2).map(word => word[0]).join(' ');
const currentTitle = () => navigation.find(([page]) => page === ui.page)?.[2] || 'داشبورد مدیریت';

function sidebarContent() {
  const low = data.inventory.filter(item => item.stock < item.minimum).length;
  return `<a class="brand" href="#/dashboard" aria-label="الماس، صفحه اصلی"><span class="brand-symbol">${icon('diamond', '', 31)}</span><div><div class="brand-name">الماس</div><div class="brand-tagline">حسابداری صنعتی، هوشمندانه</div></div></a>
    <div class="workspace"><span class="workspace-icon">${icon('production', '', 18)}</span><div><div class="workspace-name">${esc(data.settings.company)}</div><small>سال مالی ${esc(data.settings.fiscalYear)}</small></div>${icon('down', '', 13)}</div>
    <div class="nav-label">فضای کاری شما</div><nav class="nav-list" aria-label="منوی اصلی">${navigation.map(([page, symbol, label], index) => `${index === 7 ? '<div class="nav-separator"></div>' : ''}<a class="nav-item ${ui.page === page ? 'active' : ''}" href="#/${page}" ${ui.page === page ? 'aria-current="page"' : ''}>${icon(symbol)}<span>${label}</span>${page === 'inventory' && low ? `<span class="nav-count">${fa(low)}</span>` : ''}</a>`).join('')}</nav>
    <div class="sidebar-spacer"></div><div class="help-card"><span class="help-icon">${icon('help', '', 20)}</span><h3>همیشه کنارتان هستیم</h3><p>برای شروع، یک راهنمای کوتاه ببینید.</p><button class="help-button" data-action="help">راهنمای سامانه ${icon('left', '', 13)}</button></div>
    <a class="sidebar-profile" href="#/settings"><span class="avatar">${esc(initials(data.settings.manager))}</span><div><div class="profile-name">${esc(data.settings.manager)}</div><div class="profile-role">مدیر مجموعه</div></div>${icon('settings', '', 17)}</a>`;
}

function renderShell() {
  closePopover();
  document.getElementById('app').innerHTML = `<aside class="sidebar ${ui.sidebarOpen ? 'open' : ''}">${sidebarContent()}</aside>${ui.sidebarOpen ? '<div class="sidebar-backdrop" data-action="toggle-sidebar"></div>' : ''}<main class="main"><header class="topbar"><button class="icon-button mobile-menu" data-action="toggle-sidebar" aria-label="باز کردن منو">${icon('menu')}</button><div class="breadcrumb"><span class="workspace-crumb">فضای کاری</span>${icon('chevron', '', 12)}<span class="current">${currentTitle()}</span></div><div class="topbar-tools"><button class="global-search" data-action="search" aria-label="جست‌وجو در سامانه">${icon('search', '', 16)}<span>جست‌وجو در سامانه…</span><kbd>⌘ K</kbd></button><span class="demo-pill" title="اطلاعات این نسخه نمایشی است"><i></i>نسخه نمایشی</span><span class="tool-divider"></span><button class="icon-button notification-button ${ui.notificationsRead || !notifications().length ? 'read' : ''}" data-action="notifications" aria-label="اعلان‌ها" aria-expanded="false">${icon('bell', '', 19)}</button><button class="avatar top-avatar" data-action="profile" aria-label="حساب کاربری" aria-expanded="false">${esc(initials(data.settings.manager))}</button></div></header><div class="content"><div class="print-only print-header"><strong>الماس · ${esc(data.settings.company)}</strong><span>${dateLabel} · اطلاعات نمایشی</span></div><div id="page-content"></div><footer class="page-footer"><span class="footer-status"><i class="online-dot"></i> داده‌های نمایشی · ${dateLabel}</span><span>با الماس، شفاف‌تر ببینید. <span class="nowrap">تمام مبالغ به تومان است.</span></span></footer></div></main>`;
  const sidebar = document.querySelector('.sidebar');
  sidebar.inert = mobileMedia.matches && !ui.sidebarOpen;
  sidebar.setAttribute('aria-hidden', String(mobileMedia.matches && !ui.sidebarOpen));
  document.querySelector('.mobile-menu')?.setAttribute('aria-expanded', String(ui.sidebarOpen));
  if (ui.sidebarOpen) document.body.style.overflow = 'hidden';
  else if (!document.querySelector('#overlay-root .overlay')) document.body.style.overflow = '';
  renderPage();
}

function renderPage(preserveFocus = false) {
  const focused = preserveFocus ? document.activeElement : null;
  const selection = focused && 'selectionStart' in focused ? focused.selectionStart : null;
  document.getElementById('page-content').innerHTML = renderers[ui.page](data, ui);
  document.title = `${currentTitle()} | الماس`;
  if (focused?.id) {
    const replacement = document.getElementById(focused.id);
    replacement?.focus({ preventScroll: true });
    if (replacement && selection !== null) replacement.setSelectionRange(selection, selection);
  }
}

function route() {
  const requested = location.hash.replace(/^#\/?/, '').split('?')[0];
  ui.page = Object.hasOwn(renderers, requested) ? requested : 'dashboard';
  ui.tableQuery = '';
  ui.sidebarOpen = false;
  closeModal();
  renderShell();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function navigate(page) {
  if (!Object.hasOwn(renderers, page)) return;
  closeModal();
  closePopover();
  ui.sidebarOpen = false;
  if (ui.page === page) { ui.tableQuery = ''; renderShell(); }
  else location.hash = `/${page}`;
}

function toast(message, error = false) {
  const element = document.createElement('div');
  element.className = `toast ${error ? 'error' : ''}`;
  element.setAttribute('role', error ? 'alert' : 'status');
  element.innerHTML = `${icon(error ? 'warning' : 'check')}<span>${esc(message)}</span>`;
  document.getElementById('toast-root').append(element);
  window.setTimeout(() => element.remove(), 4500);
}

function persist(message) {
  const saved = saveData(data);
  closeModal();
  renderShell();
  toast(message);
  if (!saved) toast('ذخیره دائمی در مرورگر ممکن نشد؛ اطلاعات تا بسته‌شدن صفحه در دسترس است.', true);
}

function showModal(title, subtitle, body, footer = '', wide = false, form = '') {
  closePopover();
  if (!document.querySelector('#overlay-root .overlay')) lastFocused = document.activeElement;
  ui.searchOpen = false;
  document.body.style.overflow = 'hidden';
  document.getElementById('overlay-root').innerHTML = `<div class="overlay" data-backdrop><section class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-header"><div><h2 id="modal-title">${title}</h2>${subtitle ? `<p>${subtitle}</p>` : ''}</div><button class="icon-button" data-action="close-modal" aria-label="بستن پنجره">${icon('close', '', 19)}</button></div>${form ? `<form data-form="${form.kind}" data-id="${esc(form.id || '')}">` : ''}<div class="modal-body">${form ? '<div class="form-error" role="alert" hidden></div>' : ''}${body}</div>${footer ? `<div class="modal-footer">${footer}</div>` : ''}${form ? '</form>' : ''}</section></div>`;
  const firstInput = document.querySelector('#overlay-root input:not([type=radio]), #overlay-root select, #overlay-root textarea');
  (firstInput || document.querySelector('#overlay-root .icon-button'))?.focus({ preventScroll: true });
}

function closeModal() {
  document.getElementById('overlay-root').innerHTML = '';
  document.body.style.overflow = '';
  ui.searchOpen = false;
  if (lastFocused?.isConnected) lastFocused.focus({ preventScroll: true });
  lastFocused = null;
}

const field = (name, label, value = '', options = {}) => `<div class="form-field ${options.wide ? 'span-2' : ''}"><label for="field-${name}">${label}${options.required === false ? '' : '<span class="required">*</span>'}</label>${options.textarea ? `<textarea id="field-${name}" name="${name}" maxlength="500" ${options.required === false ? '' : 'required'}>${esc(value)}</textarea>` : `<input id="field-${name}" name="${name}" type="${options.type || 'text'}" ${options.numeric ? 'inputmode="decimal"' : ''} ${options.ltr ? 'dir="ltr"' : ''} value="${esc(value)}" placeholder="${esc(options.placeholder || '')}" maxlength="${options.max || 100}" ${options.required === false ? '' : 'required'} />`}${options.hint ? `<small>${options.hint}</small>` : ''}</div>`;
const selectField = (name, label, values, current, wide = false, hint = '') => `<div class="form-field ${wide ? 'span-2' : ''}"><label for="field-${name}">${label}<span class="required">*</span></label><select id="field-${name}" name="${name}" required>${values.map(value => { const [key, text] = Array.isArray(value) ? value : [value, value]; return `<option value="${esc(key)}" ${key === current ? 'selected' : ''}>${esc(text)}</option>`; }).join('')}</select>${hint ? `<small>${hint}</small>` : ''}</div>`;
const centerOptions = () => data.centers.map(center => center.name);
const formFooter = label => `<button class="btn" type="button" data-action="close-modal">انصراف</button><button class="btn btn-primary" type="submit">${icon('check', '', 16)}${label}</button>`;

function openCostForm(id = '', center = '') {
  const cost = data.costs.find(row => row.id === id);
  const body = `<div class="form-grid">${field('title', 'شرح هزینه', cost?.title, { wide: true, placeholder: 'مثلاً خرید مواد اولیه خط تولید' })}${field('amount', 'مبلغ هزینه (تومان)', cost?.amount, { numeric: true, placeholder: 'مثلاً ۲۵٬۰۰۰٬۰۰۰' })}${selectField('type', 'نوع هزینه', Object.entries(categoryNames), cost?.type || (ui.costType === 'all' ? 'materials' : ui.costType))}${selectField('center', 'مرکز هزینه', centerOptions(), cost?.center || center || data.centers[0].name)}${field('date', 'تاریخ ثبت', cost?.date || ['۱۴۰۵/۱۰/۰۳', '۱۴۰۵/۰۹/۲۹', '۱۴۰۵/۰۸/۳۰'][ui.period], { ltr: true, hint: 'قالب تاریخ: سال/ماه/روز' })}${field('description', 'توضیحات', cost?.description, { textarea: true, wide: true, required: false })}</div>`;
  showModal(id ? 'ویرایش هزینه' : 'ثبت هزینه جدید', 'هزینه را به عنصر و مرکز مربوط تخصیص دهید.', body, formFooter(id ? 'ذخیره تغییرات' : 'ثبت هزینه'), false, { kind: 'cost', id });
}

function openOrderForm(id = '') {
  const order = data.orders.find(row => row.id === id);
  const body = `<div class="form-grid">${field('product', 'نام محصول', order?.product, { placeholder: 'نام محصول تولیدی', max: 70 })}${field('code', 'کد محصول', order?.code, { ltr: true, placeholder: 'FL-120', max: 30 })}${field('quantity', 'تعداد سفارش (عدد)', order?.quantity || '', { numeric: true })}${field('produced', 'تعداد تولیدشده (عدد)', order?.produced ?? 0, { numeric: true })}${field('unitCost', 'بهای استاندارد هر واحد (تومان)', order?.unitCost || '', { numeric: true })}${field('due', 'موعد تحویل', order?.due || '۱۴۰۵/۱۰/۱۵', { ltr: true })}${selectField('center', 'مرکز تولید', centerOptions(), order?.center || data.centers[0].name)}${selectField('status', 'وضعیت سفارش', Object.entries(statusNames), order?.status || 'pending', false, 'در حالت تکمیل‌شده، تعداد تولید برابر کل سفارش و در حالت انتظار، صفر ذخیره می‌شود.')}</div>`;
  showModal(id ? 'ویرایش سفارش تولید' : 'سفارش تولید جدید', 'برنامه تولید، بهای استاندارد و پیشرفت سفارش را مشخص کنید.', body, formFooter(id ? 'ذخیره تغییرات' : 'ثبت سفارش تولید'), false, { kind: 'order', id });
}

function openMaterialForm() {
  const body = `<div class="form-grid">${field('name', 'نام کالا', '', { wide: true, max: 70 })}${selectField('group', 'گروه کالا', ['فلزات', 'قطعات', 'مواد مصرفی'], 'فلزات')}${selectField('unit', 'واحد اندازه‌گیری', ['کیلوگرم', 'عدد', 'لیتر', 'بسته'], 'کیلوگرم')}${field('stock', 'موجودی اولیه', 0, { numeric: true })}${field('minimum', 'حداقل موجودی / نقطه سفارش', '', { numeric: true })}${field('price', 'بهای واحد (تومان)', '', { numeric: true })}${selectField('warehouse', 'انبار', ['انبار مواد اولیه', 'انبار قطعات', 'انبار مواد مصرفی'], 'انبار مواد اولیه')}</div>`;
  showModal('تعریف کالای جدید', 'برای پایش موجودی، حداقل مجاز و بهای واحد را وارد کنید.', body, formFooter('ثبت کالا'), false, { kind: 'material' });
}

function openStockForm(id) {
  const item = data.inventory.find(row => row.id === id);
  if (!item) return;
  const body = `<div class="stock-info"><span>${esc(item.name)}</span><span>موجودی: <strong>${fa(item.stock)} ${esc(item.unit)}</strong></span></div><div class="stock-toggle"><label><input type="radio" name="direction" value="in" checked />ورود به انبار</label><label><input type="radio" name="direction" value="out" />خروج از انبار</label></div><div class="form-grid">${field('quantity', `مقدار (${esc(item.unit)})`, '', { numeric: true, wide: true })}${field('reason', 'شرح گردش', '', { wide: true, placeholder: 'مثلاً خرید مواد اولیه یا حواله مصرف تولید', max: 200 })}</div><p class="small muted section-gap">این گردش، موجودی انبار را تغییر می‌دهد. هزینه مصرف مواد را در بخش مدیریت هزینه‌ها ثبت کنید.</p>`;
  showModal('ثبت گردش انبار', `کد کالا: ${esc(item.id)}`, body, formFooter('ثبت گردش'), false, { kind: 'stock', id });
}

function openCenterForm() {
  const body = `<div class="form-grid">${field('name', 'نام مرکز هزینه', '', { wide: true, placeholder: 'مثلاً کنترل کیفیت', max: 60 })}${field('manager', 'نام مسئول مرکز', '', { max: 60 })}${field('budget', `بودجه ${periodNames[ui.period]} (تومان)`, 0, { numeric: true })}</div>`;
  showModal('تعریف مرکز هزینه', 'مرکز جدید برای تفکیک و ردیابی هزینه‌های مجموعه', body, formFooter('ثبت مرکز هزینه'), false, { kind: 'center' });
}

function openUserForm(id = '') {
  const user = data.users.find(row => row.id === id);
  const body = `<div class="notice">${icon('shield')} این عضو فقط در دموی محلی ثبت می‌شود و ایمیلی ارسال نمی‌شود.</div><div class="form-grid">${field('name', 'نام و نام خانوادگی', user?.name, { wide: true, max: 60 })}${field('email', 'ایمیل', user?.email, { ltr: true, type: 'email', wide: true })}${selectField('role', 'نقش سازمانی', ['مدیر سیستم', 'مدیر مالی', 'مدیر تولید', 'حسابدار'], user?.role || 'حسابدار')}${selectField('status', 'وضعیت', ['فعال', 'غیرفعال'], user?.status || 'فعال')}</div>`;
  showModal(id ? 'ویرایش عضو مجموعه' : 'افزودن عضو جدید', 'معرفی اعضای تیم و نقش‌های نمایشی آن‌ها', body, formFooter(id ? 'ذخیره تغییرات' : 'افزودن عضو'), false, { kind: 'user', id });
}

function viewCost(id) {
  const cost = data.costs.find(row => row.id === id);
  if (!cost) return;
  const body = `<div class="detail-hero"><span class="colored-icon green">${icon('costs', '', 23)}</span><div><h3>${esc(cost.title)}</h3><p class="ltr" style="text-align:right">${cost.id}</p></div></div><div class="detail-amount">${money(cost.amount)} <small>تومان</small></div><dl class="detail-grid"><div class="detail-item"><dt>نوع هزینه</dt><dd>${categoryNames[cost.type]}</dd></div><div class="detail-item"><dt>مرکز هزینه</dt><dd>${esc(cost.center)}</dd></div><div class="detail-item"><dt>تاریخ ثبت</dt><dd>${esc(cost.date)}</dd></div><div class="detail-item"><dt>دوره مالی</dt><dd>${periodNames[cost.period]}</dd></div></dl>${cost.description ? `<div class="detail-description">${esc(cost.description)}</div>` : ''}`;
  showModal('جزئیات هزینه', 'رسید نمایشی ثبت هزینه', body, button('حذف هزینه', 'confirm-delete-cost', 'trash', false, `data-id="${id}"`) + button('ویرایش هزینه', 'edit-cost', 'edit', true, `data-id="${id}"`));
}

function viewOrder(id) {
  const order = data.orders.find(row => row.id === id);
  if (!order) return;
  const body = `<div class="detail-hero"><span class="colored-icon blue">${icon('production', '', 25)}</span><div><h3>${esc(order.product)}</h3><p><span class="ltr">${order.id}</span> · ${esc(order.code)}</p></div><span style="margin-right:auto">${statusBadge(order.status)}</span></div><dl class="detail-grid">${[
    ['تعداد سفارش', `${fa(order.quantity)} عدد`], ['تولیدشده', `${fa(order.produced)} عدد`], ['مرکز تولید', esc(order.center)], ['موعد تحویل', esc(order.due)], ['بهای استاندارد واحد', `${money(order.unitCost)} تومان`], ['برآورد کل سفارش', `${money(order.unitCost * order.quantity)} تومان`],
  ].map(([title, value]) => `<div class="detail-item"><dt>${title}</dt><dd>${value}</dd></div>`).join('')}</dl><p class="small muted" style="margin-bottom:10px">پیشرفت سفارش</p>${progress(order.produced / order.quantity * 100, order.status === 'complete')}`;
  showModal('جزئیات سفارش تولید', 'نمایش برنامه، هزینه استاندارد و وضعیت پیشرفت', body, button('ویرایش و ثبت پیشرفت', 'edit-order', 'edit', true, `data-id="${id}"`));
}

function viewCenter(id) {
  const center = data.centers.find(row => row.id === id);
  if (!center) return;
  const costs = data.costs.filter(cost => cost.center === center.name && cost.period === ui.period);
  const actual = centerActual(data, center.name, ui.period), budget = centerBudget(center, ui.period);
  const body = `<div class="detail-hero"><span class="colored-icon ${center.color}">${icon(center.icon, '', 24)}</span><div><h3>${esc(center.name)}</h3><p>مسئول: ${esc(center.manager)} · ${periodNames[ui.period]}</p></div></div><dl class="detail-grid"><div class="detail-item"><dt>بودجه مصوب</dt><dd>${money(budget)} تومان</dd></div><div class="detail-item"><dt>هزینه واقعی</dt><dd>${money(actual)} تومان</dd></div></dl>${costs.length ? costTable(costs) : emptyState('هزینه‌ای برای این مرکز ثبت نشده است', 'با ثبت اولین هزینه، ریز عملکرد این مرکز نمایش داده می‌شود.')}`;
  showModal('عملکرد مرکز هزینه', '', body, button('ثبت هزینه این مرکز', 'new-cost', 'plus', true, `data-center="${esc(center.name)}"`), true);
}

function viewMovements() {
  const body = data.movements.length ? `<div class="table-scroll"><table><thead><tr><th>کالا</th><th>گردش</th><th>مقدار</th><th>موجودی پس از گردش</th><th>شرح</th><th>تاریخ</th></tr></thead><tbody>${data.movements.map(movement => `<tr><td class="product-name">${esc(movement.name)}</td><td><span class="badge ${movement.direction === 'in' ? 'badge-complete' : 'badge-pending'}">${movement.direction === 'in' ? 'ورود' : 'خروج'}</span></td><td>${fa(movement.quantity)} ${esc(movement.unit)}</td><td>${fa(movement.after)}</td><td>${esc(movement.reason)}</td><td>${movement.date}</td></tr>`).join('')}</tbody></table></div>` : emptyState('هنوز گردش جدیدی ثبت نشده است', 'از دکمه «ورود / خروج» کنار هر کالا، گردش انبار را ثبت کنید.');
  showModal('گردش ورود و خروج انبار', 'تاریخچه گردش‌های ثبت‌شده در همین دمو', body, button('دریافت خروجی گردش‌ها', 'export-movements', 'download'), true);
}

function viewHelp() {
  const body = `<div class="notice">${icon('diamond')} به الماس خوش آمدید. این نسخه با اطلاعات نمونه، آماده بررسی شماست.</div>${[
    ['هزینه‌ها را ثبت کنید', 'در «مدیریت هزینه‌ها»، مبلغ را به مواد مستقیم، دستمزد یا سربار تخصیص دهید و مرکز هزینه را مشخص کنید.'],
    ['تولید را دنبال کنید', 'سفارش جدید بسازید و با ویرایش آن، تعداد تولیدشده و وضعیت سفارش را به‌روز کنید.'],
    ['موجودی را کنترل کنید', 'در «انبار و مواد اولیه»، ورود و خروج کالا را ثبت کنید و هشدار نقطه سفارش را ببینید.'],
    ['بودجه و گزارش‌ها را بررسی کنید', 'بودجه مراکز را تنظیم کنید، انحرافات را ببینید و گزارش را به CSV یا PDF خروجی بگیرید.'],
  ].map(([title, text], index) => `<div class="help-step"><span class="step-number">${fa(index + 1)}</span><div><h3>${title}</h3><p>${text}</p></div></div>`).join('')}<p class="small muted section-gap">میانبر جست‌وجو: Ctrl + K · بستن پنجره: Esc<br/>داده‌ها در مرورگر فعلی ذخیره می‌شوند و بین کاربران یا دستگاه‌ها مشترک نیستند.</p>`;
  showModal('راهنمای شروع با الماس', 'چهار قدم برای شناخت سامانه', body, button('شروع از داشبورد', 'go-dashboard', 'dashboard', true));
}

function closePopover() {
  document.getElementById('floating-popover')?.remove();
  document.querySelectorAll('[data-action="notifications"], [data-action="profile"]').forEach(element => element.setAttribute('aria-expanded', 'false'));
}

function notifications() {
  const entries = [], settings = data.settings;
  const low = data.inventory.filter(item => item.stock < item.minimum);
  if (settings.lowStock && low.length) entries.push({ symbol: 'inventory', color: 'amber', title: `${fa(low.length)} قلم کالا نیازمند تأمین است`, text: low.map(item => item.name).join('، '), action: 'go-low' });
  const near = data.centers.filter(center => { const planned = centerBudget(center, ui.period); return centerActual(data, center.name, ui.period) > planned * .85; });
  if (settings.budgetAlert && near.length) entries.push({ symbol: 'budget', color: 'purple', title: 'بودجه این مراکز را بررسی کنید', text: near.map(center => center.name).join('، '), action: 'go-budgets' });
  const active = data.orders.filter(order => order.status === 'active').length;
  if (settings.productionAlert && active) entries.push({ symbol: 'production', color: 'blue', title: `${fa(active)} سفارش در حال تولید است`, text: 'برای ثبت پیشرفت، سفارش‌های تولید را بررسی کنید.', action: 'go-production' });
  return entries;
}

function showNotifications() {
  if (document.querySelector('#floating-popover:not(.profile-popover)')) { closePopover(); return; }
  closePopover();
  const entries = notifications(), element = document.createElement('div');
  element.id = 'floating-popover'; element.className = 'popover';
  element.innerHTML = `<div class="popover-heading"><h3>اعلان‌های مجموعه</h3><button class="text-button" data-action="mark-read">همه را خواندم ${icon('check', '', 12)}</button></div>${entries.length ? entries.map(entry => `<button class="notification-item" data-action="${entry.action}"><span class="colored-icon ${entry.color}">${icon(entry.symbol)}</span><div><strong>${entry.title}</strong><p>${esc(entry.text)}</p></div></button>`).join('') : '<div class="empty-state"><h3>اعلانی ندارید</h3><p>همه‌چیز به‌روز است.</p></div>'}`;
  document.body.append(element);
  document.querySelector('[data-action="notifications"]')?.setAttribute('aria-expanded', 'true');
}

function showProfile() {
  if (document.querySelector('.profile-popover')) { closePopover(); return; }
  closePopover();
  const element = document.createElement('div'); element.id = 'floating-popover'; element.className = 'popover profile-popover';
  element.innerHTML = `<button data-action="go-settings">${icon('settings')}تنظیمات مجموعه</button><button data-action="go-team">${icon('team')}اعضای تیم</button><button data-action="help">${icon('help')}راهنمای سامانه</button>`;
  document.body.append(element);
  document.querySelector('[data-action="profile"]')?.setAttribute('aria-expanded', 'true');
}

function normalizeSearch(value) { return value.trim().toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک'); }

function searchResults(query = '') {
  const normalized = normalizeSearch(query);
  const matches = value => normalizeSearch(value).includes(normalized);
  const result = (symbol, title, subtitle, action, attributes = '') => `<button class="search-result" data-action="${action}" ${attributes}><span class="colored-icon green">${icon(symbol)}</span><div><strong>${esc(title)}</strong><small>${esc(subtitle)}</small></div>${icon('left')}</button>`;
  let html = '';
  const pages = navigation.filter(([, , label]) => matches(label));
  if (pages.length) html += `<div class="search-group-title">${normalized ? 'بخش‌های سامانه' : 'دسترسی سریع'}</div>${pages.slice(0, normalized ? 9 : 4).map(([page, symbol, label]) => result(symbol, label, 'رفتن به بخش', 'navigate', `data-page="${page}"`)).join('')}`;
  if (normalized) {
    const orders = data.orders.filter(order => matches(`${order.product} ${order.id} ${order.code}`)).slice(0, 5);
    if (orders.length) html += `<div class="search-group-title">سفارش‌های تولید</div>${orders.map(order => result('production', order.product, order.id, 'view-order', `data-id="${order.id}"`)).join('')}`;
    const materials = data.inventory.filter(item => matches(`${item.name} ${item.id}`)).slice(0, 5);
    if (materials.length) html += `<div class="search-group-title">کالاهای انبار</div>${materials.map(item => result('inventory', item.name, `${fa(item.stock)} ${item.unit} · ${item.id}`, 'stock', `data-id="${item.id}"`)).join('')}`;
    const costs = data.costs.filter(cost => matches(`${cost.title} ${cost.id}`)).slice(0, 5);
    if (costs.length) html += `<div class="search-group-title">هزینه‌ها</div>${costs.map(cost => result('costs', cost.title, `${money(cost.amount)} تومان · ${cost.date}`, 'view-cost', `data-id="${cost.id}"`)).join('')}`;
  }
  return html || emptyState('نتیجه‌ای پیدا نشد', 'نام یک هزینه، کالا، محصول یا بخش سامانه را جست‌وجو کنید.');
}

function openSearch() {
  closeModal(); closePopover();
  lastFocused = document.activeElement;
  ui.searchOpen = true; document.body.style.overflow = 'hidden';
  document.getElementById('overlay-root').innerHTML = `<div class="overlay search-overlay" data-backdrop><section class="search-dialog" role="dialog" aria-modal="true" aria-label="جست‌وجو در سامانه"><div class="search-input-wrap">${icon('search', '', 21)}<input data-global-search type="search" placeholder="نام محصول، کالا، هزینه یا بخش مورد نظر…" aria-label="عبارت جست‌وجو" autocomplete="off" /><kbd data-action="close-modal">Esc</kbd></div><div class="search-results" id="search-results">${searchResults()}</div><div class="search-hint"><span>جست‌وجو در تمام بخش‌های الماس</span><span>برای انتخاب نتیجه کلیک کنید</span></div></section></div>`;
  document.querySelector('[data-global-search]').focus();
}

function downloadCSV(rows, filename) {
  const blob = new Blob([csvContent(rows)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob), anchor = document.createElement('a');
  anchor.href = url; anchor.download = `${filename}.csv`;
  document.body.append(anchor); anchor.click(); anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('فایل CSV سازگار با اکسل آماده شد.');
}

function exportCurrent() {
  let rows = [], filename = `almas-${ui.page}-1405`;
  const filtered = filterRows(data, ui, ui.page);
  if (ui.page === 'costs') rows = [['شناسه', 'شرح هزینه', 'نوع هزینه', 'مرکز هزینه', 'مبلغ (تومان)', 'تاریخ'], ...filtered.map(cost => [cost.id, cost.title, categoryNames[cost.type], cost.center, cost.amount, cost.date])];
  else if (ui.page === 'production') rows = orderExport(filtered);
  else if (ui.page === 'inventory') rows = [['کد کالا', 'نام کالا', 'گروه', 'موجودی', 'واحد', 'نقطه سفارش', 'بهای واحد (تومان)', 'ارزش موجودی (تومان)'], ...filtered.map(item => [item.id, item.name, item.group, item.stock, item.unit, item.minimum, item.price, item.price * item.stock])];
  else if (ui.page === 'budgets') rows = [['مرکز هزینه', 'بودجه (تومان)', 'هزینه واقعی (تومان)', 'مانده بودجه (تومان)'], ...data.centers.map(center => [center.name, centerBudget(center, ui.period), centerActual(data, center.name, ui.period), centerBudget(center, ui.period) - centerActual(data, center.name, ui.period)])];
  else if (ui.page === 'reports' && ui.reportTab === 'production') rows = orderExport(data.orders);
  else if (ui.page === 'reports' && ui.reportTab === 'costing') { const totals = getTotals(data, ui.period), units = producedUnits(data, ui.period); rows = [['عنصر هزینه', 'جمع (تومان)', 'به ازای هر واحد (تومان)'], ...Object.keys(totals).map(type => [categoryNames[type], totals[type], units ? Math.round(totals[type] / units) : '—'])]; }
  else { const totals = getTotals(data, ui.period); rows = [['گزارش نمایشی الماس', data.settings.company], ['دوره', periodNames[ui.period]], ['عنوان', 'مبلغ (تومان)'], ['فروش خالص نمونه', getRevenue(ui.period)], ...Object.keys(totals).map(type => [categoryNames[type], totals[type]]), ['جمع هزینه تولید', getTotal(data, ui.period)], ['سود ناخالص برآوردی', getRevenue(ui.period) - getTotal(data, ui.period)], ['توضیح', 'تمام اطلاعات نمونه و برآوردی است']]; }
  downloadCSV(rows, filename);
}

function orderExport(orders) {
  return [['شناسه سفارش', 'محصول', 'مرکز تولید', 'تعداد برنامه', 'تولید واقعی', 'باقی‌مانده', 'بهای استاندارد واحد (تومان)', 'ارزش استاندارد تولید (تومان)', 'وضعیت', 'موعد تحویل'], ...orders.map(order => [order.id, order.product, order.center, order.quantity, order.produced, order.quantity - order.produced, order.unitCost, order.unitCost * order.produced, statusNames[order.status], order.due])];
}

const actions = {
  'toggle-sidebar': () => { ui.sidebarOpen = !ui.sidebarOpen; renderShell(); document.querySelector(ui.sidebarOpen ? '.sidebar .nav-item.active' : '.mobile-menu')?.focus({ preventScroll: true }); },
  'close-modal': closeModal,
  'new-cost': element => openCostForm('', element.dataset.center),
  'edit-cost': element => openCostForm(element.dataset.id),
  'view-cost': element => viewCost(element.dataset.id),
  'new-order': () => openOrderForm(),
  'edit-order': element => openOrderForm(element.dataset.id),
  'view-order': element => viewOrder(element.dataset.id),
  'new-material': openMaterialForm,
  'stock': element => openStockForm(element.dataset.id),
  'movements': viewMovements,
  'new-center': openCenterForm,
  'view-center': element => viewCenter(element.dataset.id),
  'new-user': () => openUserForm(),
  'edit-user': element => openUserForm(element.dataset.id),
  'chart-mode': element => { ui.chartMode = element.dataset.value; renderPage(); },
  'cost-tab': element => { ui.costType = element.dataset.value; renderPage(); },
  'production-tab': element => { ui.productionStatus = element.dataset.value; renderPage(); },
  'inventory-tab': element => { ui.inventoryGroup = element.dataset.value; renderPage(); },
  'report-tab': element => { ui.reportTab = element.dataset.value; renderPage(); },
  'settings-tab': element => { ui.settingsTab = element.dataset.value; renderPage(); },
  'cost-filter': element => { ui.costType = element.dataset.type; navigate('costs'); },
  'help': viewHelp,
  'search': openSearch,
  'notifications': showNotifications,
  'profile': showProfile,
  'mark-read': () => { ui.notificationsRead = true; document.querySelector('.notification-button')?.classList.add('read'); closePopover(); toast('همه اعلان‌ها خوانده شدند.'); },
  'navigate': element => navigate(element.dataset.page),
  'go-dashboard': () => navigate('dashboard'),
  'go-low': () => { ui.inventoryGroup = 'low'; navigate('inventory'); },
  'go-production': () => navigate('production'),
  'go-budgets': () => navigate('budgets'),
  'go-settings': () => navigate('settings'),
  'go-team': () => navigate('team'),
  'export': exportCurrent,
  'print': () => window.print(),
  'export-movements': () => downloadCSV([['کد گردش', 'نام کالا', 'نوع گردش', 'مقدار', 'واحد', 'موجودی نهایی', 'شرح', 'تاریخ'], ...data.movements.map(row => [row.id, row.name, row.direction === 'in' ? 'ورود' : 'خروج', row.quantity, row.unit, row.after, row.reason, row.date])], 'almas-warehouse-movements'),
  'confirm-delete-cost': element => {
    const cost = data.costs.find(row => row.id === element.dataset.id);
    if (!cost) return;
    showModal('حذف هزینه', 'این تغییر روی جمع هزینه‌ها و گزارش‌های همین دمو اثر می‌گذارد.', `<p style="color:#7e9485">آیا هزینه «${esc(cost.title)}» به مبلغ ${money(cost.amount)} تومان حذف شود؟</p>`, `<button class="btn" data-action="close-modal">انصراف</button><button class="btn btn-danger" data-action="delete-cost" data-id="${cost.id}">${icon('trash', '', 16)}حذف هزینه</button>`);
  },
  'delete-cost': element => { data.costs = data.costs.filter(row => row.id !== element.dataset.id); persist('هزینه حذف شد و گزارش‌ها به‌روز شدند.'); },
  'reset-demo': () => showModal('بازنشانی اطلاعات دمو', 'تمام تغییرات ذخیره‌شده در این مرورگر پاک می‌شود.', '<p style="color:#87998a">داده‌های نمونه اولیه جایگزین تمام هزینه‌ها، سفارش‌ها، کالاها، بودجه‌ها و تنظیمات فعلی خواهند شد. ادامه می‌دهید؟</p>', '<button class="btn" data-action="close-modal">انصراف</button><button class="btn btn-danger" data-action="confirm-reset">بازنشانی داده‌ها</button>'),
  'confirm-reset': () => { data = structuredClone(initialData); Object.assign(ui, { period: 0, costType: 'all', productionStatus: 'all', inventoryGroup: 'all', tableQuery: '', notificationsRead: false }); persist('داده‌های اولیه دمو بازیابی شدند.'); },
};

document.addEventListener('click', event => {
  const element = event.target.closest('[data-action]');
  if (element && actions[element.dataset.action]) { event.preventDefault(); actions[element.dataset.action](element); return; }
  const routeLink = event.target.closest('a[href^="#/"]');
  if (routeLink && !event.ctrlKey && !event.metaKey && !event.shiftKey) { event.preventDefault(); navigate(routeLink.getAttribute('href').slice(2)); return; }
  if (event.target.matches('[data-backdrop]')) closeModal();
  if (!event.target.closest('#floating-popover')) closePopover();
});

document.addEventListener('input', event => {
  if (event.target.matches('[data-table-search]')) { ui.tableQuery = event.target.value; renderPage(true); }
  if (event.target.matches('[data-global-search]')) document.getElementById('search-results').innerHTML = searchResults(event.target.value);
});

document.addEventListener('change', event => {
  if (event.target.matches('[data-filter="period"]')) { ui.period = Number(event.target.value); ui.notificationsRead = false; renderPage(); }
});

document.addEventListener('submit', event => {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  event.preventDefault();
  const values = Object.fromEntries(new FormData(form)), id = form.dataset.id || '';
  try {
    const type = form.dataset.form;
    let message = '';
    if (type === 'cost') { const record = recordCost(data, values, id); ui.period = record.period; ui.costType = 'all'; ui.tableQuery = ''; message = id ? 'تغییرات هزینه ذخیره شد.' : 'هزینه جدید ثبت شد و گزارش‌ها به‌روز شدند.'; }
    else if (type === 'order') { recordOrder(data, values, id); ui.productionStatus = 'all'; ui.tableQuery = ''; message = id ? 'سفارش و پیشرفت تولید به‌روز شد.' : 'سفارش تولید با موفقیت ثبت شد.'; }
    else if (type === 'material') { recordMaterial(data, values); ui.inventoryGroup = 'all'; ui.tableQuery = ''; message = 'کالای جدید به انبار اضافه شد.'; }
    else if (type === 'stock') { recordStock(data, values, id); message = 'گردش انبار ثبت شد و موجودی به‌روز شد.'; }
    else if (type === 'center') { recordCenter(data, values, ui.period); message = 'مرکز هزینه جدید ایجاد شد.'; }
    else if (type === 'user') { recordUser(data, values, id); ui.tableQuery = ''; message = id ? 'اطلاعات عضو به‌روز شد.' : 'عضو جدید در دموی محلی ثبت شد.'; }
    else if (type === 'budgets') { recordBudgets(data, values, ui.period); message = 'بودجه مراکز ذخیره شد و انحرافات به‌روز شدند.'; }
    else if (type === 'settings') { recordSettings(data, values); message = 'اطلاعات مجموعه ذخیره شد.'; }
    else if (type === 'notification-settings') { ['lowStock', 'budgetAlert', 'productionAlert'].forEach(key => { data.settings[key] = values[key] === 'on'; }); message = 'تنظیمات اعلان‌ها ذخیره شد.'; }
    if (message) persist(message);
  } catch (error) {
    const errorBox = form.querySelector('.form-error');
    if (errorBox) { errorBox.textContent = error.message; errorBox.hidden = false; errorBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    else toast(error.message, true);
  }
});

document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && (event.code === 'KeyK' || event.key.toLowerCase() === 'k')) { event.preventDefault(); openSearch(); }
  if (event.key === 'Escape') { closeModal(); closePopover(); if (ui.sidebarOpen) { ui.sidebarOpen = false; renderShell(); } }
  if (event.key === 'Tab') {
    const dialog = document.querySelector('#overlay-root [role="dialog"]');
    if (!dialog) return;
    const focusable = [...dialog.querySelectorAll('button, a[href], input, select, textarea, [tabindex="0"]')].filter(element => !element.disabled && element.getClientRects().length);
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }
});

window.addEventListener('hashchange', route);
mobileMedia.addEventListener('change', () => { ui.sidebarOpen = false; renderShell(); });
route();
