'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { login } from '@/services/authService';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(''); setBusy(true);
    try { await login(email, password); router.push('/create-event'); }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to log in'); }
    finally { setBusy(false); }
  }
  return <main className="page-shell create-page"><Link href="/events" className="back-link">← Back to events</Link><div className="create-header"><span className="section-kicker">CAMPUS EVENTS ACCOUNT</span><h1>Welcome <em>back.</em></h1><p>Sign in to create and manage campus events.</p></div><form className="create-form" onSubmit={submit}><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email"/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={8} maxLength={64} autoComplete="current-password"/></label>{error&&<div className="form-message error">{error}</div>}<button className="primary-button submit-button" disabled={busy}>{busy?'Signing in…':'Sign in'} <span>↗</span></button><p>New here? <Link href="/register">Create an account</Link></p></form></main>;
}
