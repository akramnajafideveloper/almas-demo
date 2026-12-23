import assert from 'node:assert/strict';
import { initialData, categoryNames } from '../src/data.js';
import { parseNumber, recordCost, recordOrder, recordStock, recordMaterial, recordBudgets, recordCenter, recordUser, csvContent } from '../src/domain.js';
import { getTotal, getTotals, centerActual, totalBudget, producedUnits, filterRows, renderers, escapeHTML } from '../src/views.js';

export function runTests() {
  const passed = [];
  const test = (name, callback) => { callback(); passed.push(name); };
  const fresh = () => structuredClone(initialData);
  const costValues = { title: 'هزینه آزمایشی', amount: '۲۵٬۰۰۰٬۰۰۰', type: 'materials', center: 'مرکز تولید', date: '۱۴۰۵/۱۰/۰۳', description: 'داده آزمون' };
  test('Seed cost totals reconcile to category and center totals', () => {
    const data = fresh();
    assert.equal(getTotal(data), 3842500000);
    assert.equal(Object.values(getTotals(data)).reduce((sum, value) => sum + value, 0), getTotal(data));
    assert.equal(data.centers.reduce((sum, center) => sum + centerActual(data, center.name), 0), getTotal(data));
  });
  test('Persian and Arabic numerals parse without dropping decimals', () => {
    assert.equal(parseNumber('۲۵٬۰۰۰٬۰۰۰'), 25000000);
    assert.equal(parseNumber('١٢٣٫٥'), 123.5);
    assert.ok(Number.isNaN(parseNumber('')));
  });
  test('New costs update totals and produce a unique ID', () => {
    const data = fresh(), record = recordCost(data, costValues);
    assert.equal(record.id, 'C-1009');
    assert.equal(getTotal(data), 3867500000);
  });
  test('Editing a cost replaces its value instead of double counting', () => {
    const data = fresh();
    recordCost(data, { ...costValues, amount: '200000000' }, 'C-1001');
    assert.equal(data.costs.length, initialData.costs.length);
    assert.equal(getTotal(data), 3887500000);
  });
  test('Cost date chooses the correct financial period', () => {
    const data = fresh(), before = getTotal(data);
    const record = recordCost(data, { ...costValues, date: '1405/09/15' });
    assert.equal(record.period, 1);
    assert.equal(getTotal(data), before);
    assert.equal(getTotal(data, 1), 3235000000);
  });
  test('Invalid costs leave all data untouched', () => {
    for (const overrides of [{ amount: '-1' }, { amount: 'Infinity' }, { type: 'unknown' }, { date: '1405/10/31' }, { date: '1405/07/01' }, { center: 'unknown' }]) {
      const data = fresh(), before = JSON.stringify(data);
      assert.throws(() => recordCost(data, { ...costValues, ...overrides }));
      assert.equal(JSON.stringify(data), before);
    }
  });
  test('Orders reject production beyond the requested quantity', () => {
    const data = fresh(), order = data.orders[0];
    assert.throws(() => recordOrder(data, { ...order, produced: 2501 }, order.id));
    assert.equal(data.orders[0].produced, 1875);
  });
  test('Completing an order reconciles production to its quantity', () => {
    const data = fresh(), order = data.orders[0];
    recordOrder(data, { ...order, status: 'complete' }, order.id);
    assert.equal(data.orders[0].produced, 2500);
    assert.equal(data.orders[0].status, 'complete');
  });
  test('Stock movements reconcile balance and audit entry', () => {
    const data = fresh(), before = data.inventory[0].stock;
    const entry = recordStock(data, { direction: 'out', quantity: '۱۰۰٫۵', reason: 'آزمون خروج' }, 'MT-001');
    assert.equal(data.inventory[0].stock, before - 100.5);
    assert.equal(entry.after, data.inventory[0].stock);
    assert.equal(data.movements.length, 1);
  });
  test('Stock cannot go negative and failed moves do not create audit entries', () => {
    const data = fresh(), before = JSON.stringify(data);
    assert.throws(() => recordStock(data, { direction: 'out', quantity: 999999, reason: 'آزمون' }, 'MT-001'));
    assert.equal(JSON.stringify(data), before);
  });
  test('Fractional piece counts and unsupported stock precision are rejected', () => {
    const data = fresh();
    assert.throws(() => recordStock(data, { direction: 'in', quantity: 1.5, reason: 'آزمون' }, 'MT-004'));
    assert.throws(() => recordStock(data, { direction: 'in', quantity: 1.0001, reason: 'آزمون' }, 'MT-001'));
  });
  test('New inventory rejects duplicate names and invalid units', () => {
    const data = fresh(), item = data.inventory[0];
    assert.throws(() => recordMaterial(data, { ...item }));
    assert.throws(() => recordMaterial(data, { ...item, name: 'جدید', unit: 'unknown' }));
  });
  test('Budgets save atomically and remain isolated by period', () => {
    const data = fresh(), old = totalBudget(data), values = Object.fromEntries(data.centers.map(center => [center.id, 100000000]));
    recordBudgets(data, values, 1);
    assert.equal(totalBudget(data, 1), 500000000);
    assert.equal(totalBudget(data), old);
    const before = JSON.stringify(data);
    assert.throws(() => recordBudgets(data, { ...values, 'CC-005': -1 }));
    assert.equal(JSON.stringify(data), before);
  });
  test('New centers receive a budget only in the selected period', () => {
    const data = fresh(), old = totalBudget(data);
    recordCenter(data, { name: 'کنترل کیفیت', manager: 'مدیر نمونه', budget: 50000000 }, 1);
    assert.equal(totalBudget(data), old);
    assert.equal(totalBudget(data, 1), Math.round(old * .8354) + 50000000);
  });
  test('User emails are unique ignoring case', () => {
    const data = fresh();
    assert.throws(() => recordUser(data, { name: 'عضو نمونه', email: 'MAHDI@ARYA.EXAMPLE', role: 'حسابدار', status: 'فعال' }));
  });
  test('Cost filters combine period, category and search', () => {
    const data = fresh(), rows = filterRows(data, { period: 0, costType: 'materials', tableQuery: 'فولادی' }, 'costs');
    assert.equal(rows.length, 1);
    assert.equal(rows[0].id, 'C-1008');
  });
  test('Historical unit costs use historical production quantities', () => {
    assert.equal(producedUnits(fresh(), 1), 12500);
    assert.equal(producedUnits(fresh(), 2), 13200);
  });
  test('Zero budgets and zero production do not display misleading ratios', () => {
    const data = fresh(), ui = { period: 0, chartMode: 'monthly', tableQuery: '', reportTab: 'costing' };
    data.orders.forEach(order => { order.produced = 0; });
    data.centers.forEach(center => { center.budget = 0; });
    assert.ok(renderers.dashboard(data, ui).includes('هنوز واحدی تولید نشده است'));
    assert.ok(renderers.budgets(data, ui).includes('بودجه دوره را تعیین کنید'));
    assert.ok(renderers.reports(data, ui).includes('—'));
    assert.ok(!renderers.budgets(data, ui).includes('Infinity'));
  });
  test('CSV preserves Persian text, quotes and neutralizes spreadsheet formulas', () => {
    const csv = csvContent([['عنوان', 'مبلغ'], ['=HYPERLINK("x")', 25], ['متن، فارسی', 'a"b']]);
    assert.ok(csv.startsWith('\uFEFF'));
    assert.ok(csv.includes("\"'=HYPERLINK"));
    assert.ok(csv.includes('a""b'));
    assert.ok(csvContent([[-25]]).includes('"-25"'));
    assert.ok(csvContent([[' =1+1']]).includes("' =1+1"));
  });
  test('User content is escaped before HTML rendering', () => {
    assert.equal(escapeHTML('<img onerror="x">'), '&lt;img onerror=&quot;x&quot;&gt;');
  });
  test('All page and report views render without missing values', () => {
    const ui = { page: 'dashboard', period: 0, chartMode: 'monthly', tableQuery: '', costType: 'all', productionStatus: 'all', inventoryGroup: 'all', reportTab: 'financial', settingsTab: 'general' };
    for (const [page, render] of Object.entries(renderers)) {
      const html = render(fresh(), { ...ui, page });
      assert.ok(html.includes('<h1>'));
      assert.ok(!html.includes('undefined'), page);
      assert.ok(!html.includes('NaN'), page);
    }
    for (const reportTab of ['costing', 'production']) assert.ok(!renderers.reports(fresh(), { ...ui, reportTab }).includes('NaN'));
    for (const settingsTab of ['notifications', 'about']) assert.ok(!renderers.settings(fresh(), { ...ui, settingsTab }).includes('undefined'));
    const empty = fresh(); empty.costs = [];
    assert.ok(!renderers.dashboard(empty, ui).includes('NaN'));
    assert.equal(Object.keys(categoryNames).length, 3);
  });
  return { passed: passed.length, tests: passed };
}
