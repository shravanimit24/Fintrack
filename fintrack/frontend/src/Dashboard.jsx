import { useEffect, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { api } from './api';

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Health', 'Salary', 'Other'];
const COLORS = ['#f4a6c0', '#f7d774', '#9cc9f0', '#f8c8a8', '#c9b6f2', '#a8dcc4', '#f19aa8', '#c5d3de'];
const NAV = [
  ['dashboard', '🏠', 'Dashboard'],
  ['log', '🧾', 'Expense Log'],
  ['spending', '📈', 'Spending'],
  ['settings', '⚙️', 'Settings'],
];
const TITLES = {
  dashboard: ['Dashboard', 'Your month at a glance'],
  log: ['Expense Log', 'Add, edit and delete transactions'],
  spending: ['Spending Trends', 'Keep track of your daily cash flow'],
  settings: ['Settings', 'Manage your monthly budget'],
};
const today = () => new Date().toISOString().slice(0, 10);
const emptyForm = () => ({ title: '', amount: '', type: 'expense', category: 'Food', date: today() });
const money = (n) => '₹' + Math.round(Number(n)).toLocaleString('en-IN');
const colorOf = (c) => COLORS[CATEGORIES.indexOf(c)];
const tipStyle = { background: 'var(--card)', color: 'var(--ink)', border: '2px solid var(--blue)', borderRadius: 10 };

export default function Dashboard({ name, onLogout, theme, onToggleTheme }) {  const [page, setPage] = useState('spending');
  const [view, setView] = useState('week');
  const [month, setMonth] = useState(today().slice(0, 7));
  const [txs, setTxs] = useState([]);
  const [budget, setBudget] = useState(0);
  const [form, setForm] = useState(emptyForm());
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setTxs(await api('/transactions?month=' + month));
      setBudget((await api('/budget')).budget);
    } catch (e) {
      if (e.message === 'Please log in') onLogout();
      else setError(e.message);
    }
  };
  useEffect(() => { load(); }, [month]);

  const save = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editId) await api('/transactions/' + editId, 'PUT', form);
      else await api('/transactions', 'POST', form);
      setForm(emptyForm());
      setEditId(null);
      load();
    } catch (err) { setError(err.message); }
  };
  const remove = async (id) => { await api('/transactions/' + id, 'DELETE'); load(); };
  const startEdit = (t) => {
    setEditId(t._id);
    setForm({ title: t.title, amount: t.amount, type: t.type, category: t.category, date: t.date.slice(0, 10) });
  };
  const saveBudget = async (e) => { e.preventDefault(); await api('/budget', 'PUT', { budget }); load(); };
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  // ---------- numbers worked out from the transactions ----------
  const expenses = txs.filter((t) => t.type === 'expense');
  const sum = (list) => list.reduce((s, t) => s + t.amount, 0);
  const income = sum(txs.filter((t) => t.type === 'income'));
  const spent = sum(expenses);
  const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;

  const daysInMonth = new Date(+month.slice(0, 4), +month.slice(5, 7), 0).getDate();
  const daysSoFar = month === today().slice(0, 7) ? new Date().getDate() : daysInMonth;
  const avgPerDay = spent / daysSoFar;

  const byCategory = CATEGORIES
    .map((c) => ({ name: c, value: sum(expenses.filter((t) => t.category === c)) }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value);
  const top = byCategory[0];

  const daily = Array.from({ length: daysInMonth }, (_, i) => ({
    label: String(i + 1),
    amount: sum(expenses.filter((t) => +t.date.slice(8, 10) === i + 1)),
  }));
  const weekly = [0, 1, 2, 3, 4].slice(0, Math.ceil(daysInMonth / 7)).map((w) => ({
    label: 'Week ' + (w + 1),
    amount: daily.slice(w * 7, w * 7 + 7).reduce((s, d) => s + d.amount, 0),
  }));

  const insight = !top
    ? 'Add your first expense to see insights here.'
    : `${top.name} is your biggest expense at ${Math.round((top.value / spent) * 100)}% of your spending. ` +
      (budget > 0
        ? spent > budget ? `You are ${money(spent - budget)} over your budget.` : `You have ${money(budget - spent)} left in your budget.`
        : 'Set a monthly budget in Settings to track it.');

  const budgetForm = (
    <form className="row" onSubmit={saveBudget}>
      <input type="number" min="0" value={budget} onChange={(e) => setBudget(e.target.value)} />
      <button>Save budget</button>
    </form>
  );

  return (
    <div className="app">
      <aside className="side">
        <div className="logo"><span className="logo-dot">₹</span> FinTrack</div>
        <nav>
          {NAV.map(([id, icon, label]) => (
            <button key={id} className={'nav' + (page === id ? ' on' : '')} onClick={() => setPage(id)}>
              <span>{icon}</span><b>{label}</b>
            </button>
          ))}
        </nav>
        <div className="me">
          <div className="avatar">{name[0]}</div>
          <span>{name}</span>
          <button className="ghost" onClick={onLogout}>Log out</button>
        </div>
      </aside>

      <main className="main">
        <header className="top">
          <div>
            <h1>{TITLES[page][0]}</h1>
            <small>{TITLES[page][1]}</small>
          </div>
          
        </header>
        {error && <p className="err">{error}</p>}

        {/* ---------- SPENDING TRENDS ---------- */}
        {page === 'spending' && (
          <>
            <div className="grid stats">
              <div className="stat">
                <div className="stat-top"><span className="ico">💸</span><span className="badge">{budget > 0 ? Math.round((spent / budget) * 100) + '% of budget' : 'No budget set'}</span></div>
                <small>Total spent</small><div className="big">{money(spent)}</div>
              </div>
              <div className="stat">
                <div className="stat-top"><span className="ico blue">📅</span><span className="badge">{daysSoFar} days</span></div>
                <small>Average per day</small><div className="big">{money(avgPerDay)}</div>
              </div>
              <div className="stat">
                <div className="stat-top"><span className="ico yellow">🍽️</span><span className="badge">{top ? Math.round((top.value / spent) * 100) + '% of spending' : '–'}</span></div>
                <small>Top category</small><div className="big">{top ? top.name : 'None yet'}</div>
              </div>
            </div>

            <div className="grid cols gap">
              <div className="panel">
                <div className="panel-head">
                  <div><h2>Spending over time</h2><small>Monitor your cash flow</small></div>
                  <div className="toggle">
                    <button className={view === 'week' ? 'on' : ''} onClick={() => setView('week')}>Weekly</button>
                    <button className={view === 'day' ? 'on' : ''} onClick={() => setView('day')}>Daily</button>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={view === 'week' ? weekly : daily}>
                    <CartesianGrid stroke="rgba(128,128,128,0.25)" vertical={false} />
<XAxis dataKey="label" tick={{ fontSize: 12, fill: 'currentColor' }} interval="preserveStartEnd" />
<YAxis tick={{ fontSize: 12, fill: 'currentColor' }} width={45} />
<Tooltip formatter={(v) => money(v)} contentStyle={tipStyle} />
                    <Line type="monotone" dataKey="amount" stroke="#f4a6c0" strokeWidth={3} dot={{ r: 4, fill: '#9cc9f0' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="panel">
                <h2>Category breakdown</h2>
                {byCategory.length === 0 && <p>No expenses this month yet.</p>}
                {byCategory.map((c) => (
                  <div className="cat" key={c.name}>
                    <div className="cat-top"><span><i className="dotc" style={{ background: colorOf(c.name) }} />{c.name}</span><b>{money(c.value)}</b></div>
                    <div className="bar"><i style={{ width: (c.value / spent) * 100 + '%', background: colorOf(c.name) }} /></div>
                    <small>{Math.round((c.value / spent) * 100)}% of spending</small>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel insight">
              <h2>💡 Insights</h2>
              <p>{insight}</p>
            </div>
          </>
        )}

        {/* ---------- DASHBOARD ---------- */}
        {page === 'dashboard' && (
          <>
            <div className="grid stats">
              <div className="panel card-blue">Income<div className="big inc">{money(income)}</div></div>
              <div className="panel card-pink">Spent<div className="big exp">{money(spent)}</div></div>
              <div className="panel card-yellow">Balance<div className="big">{money(income - spent)}</div></div>
            </div>
            <div className="grid two gap">
              <div className="panel">
                <h2>Monthly budget</h2>
                {budget > 0 ? (
                  <>
                    <div className="bar"><i className={spent > budget ? 'over' : ''} style={{ width: pct + '%' }} /></div>
                    <small>{spent > budget ? `Over budget by ${money(spent - budget)}` : `${money(budget - spent)} left this month`}</small>
                  </>
                ) : <p>You haven't set a budget yet. Add one in Settings.</p>}
              </div>
              <div className="panel">
                <h2>Spending by category</h2>
                {byCategory.length === 0 ? <p>No expenses this month. Add one in the Expense Log.</p> : (
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={byCategory} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80}>
                        {byCategory.map((c) => <Cell key={c.name} fill={colorOf(c.name)} />)}
                      </Pie>
                      <Tooltip formatter={(v) => money(v)} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </>
        )}

        {/* ---------- EXPENSE LOG ---------- */}
        {page === 'log' && (
          <div className="grid two">
            <div className="panel">
              <h2>{editId ? 'Edit transaction' : 'Add transaction'}</h2>
              <form className="row" onSubmit={save}>
                <input placeholder="What was it for?" value={form.title} onChange={set('title')} />
                <input type="number" placeholder="Amount" value={form.amount} onChange={set('amount')} />
                <select value={form.type} onChange={set('type')}>
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
                <select value={form.category} onChange={set('category')}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
                <input type="date" value={form.date} onChange={set('date')} />
                <button>{editId ? 'Save changes' : 'Add transaction'}</button>
                {editId && <button type="button" className="ghost" onClick={() => { setEditId(null); setForm(emptyForm()); }}>Cancel</button>}
              </form>
            </div>
            <div className="panel">
              <h2>Transactions</h2>
              {txs.length === 0 && <p>Nothing here yet for this month.</p>}
              {txs.map((t) => (
                <div className="tx" key={t._id}>
                  <div><strong>{t.title}</strong><br /><small>{t.category} · {t.date.slice(0, 10)}</small></div>
                  <div>
                    <span className={t.type === 'income' ? 'inc' : 'exp'}>{t.type === 'income' ? '+' : '-'}{money(t.amount)}</span>{' '}
                    <button className="ghost" onClick={() => startEdit(t)}>Edit</button>{' '}
                    <button className="ghost" onClick={() => remove(t._id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ---------- SETTINGS ---------- */}
        {page === 'settings' && (
          <div className="panel narrow">
            <h2>Monthly budget</h2>
            {budgetForm}
            <p><button className="ghost" onClick={onLogout}>Log out</button></p>
          </div>
        )}
      </main>
    </div>
  );
}