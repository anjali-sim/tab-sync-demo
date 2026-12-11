import { useState, type FormEvent } from 'react';

interface Props {
  onLogin: (name: string) => void;
}

export default function Login({ onLogin }: Props) {
  const [name, setName] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim()) onLogin(name.trim());
  };

  return (
    <form className="card login" onSubmit={submit}>
      <h2>Sign in to TeamChat</h2>
      <label htmlFor="name">Your name</label>
      <input id="name" value={name} onChange={(e) => setName(e.target.value)} />
      <button className="primary">Log in</button>
      <p className="hint">Demo login only. There is no password or server.</p>
    </form>
  );
}
