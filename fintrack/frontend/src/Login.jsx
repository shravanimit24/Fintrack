import { useState } from 'react';
import { api } from './api';

export default function Login({ onLogin }) {
  const [signup, setSignup] = useState(false);
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const set = (key) => (e) => setF({ ...f, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await api(signup ? '/auth/register' : '/auth/login', 'POST', f);
      localStorage.setItem('token', data.token);
      localStorage.setItem('name', data.name);
      onLogin();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth panel">
      <h1>FinTrack</h1>
      <p>Track your spending and stay inside your budget.</p>
      <form onSubmit={submit}>
        {signup && <input placeholder="Name" value={f.name} onChange={set('name')} />}
        <input type="email" placeholder="Email" value={f.email} onChange={set('email')} />
        <input type="password" placeholder="Password (6+ characters)" value={f.password} onChange={set('password')} />
        {error && <div className="err">{error}</div>}
        <button>{signup ? 'Create account' : 'Log in'}</button>
      </form>
      <p>
        <button className="ghost" onClick={() => setSignup(!signup)}>
          {signup ? 'I already have an account' : 'Create a new account'}
        </button>
      </p>
    </div>
  );
}
