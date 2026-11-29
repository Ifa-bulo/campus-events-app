'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { register } from '@/services/authService';

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(''); setMessage(''); setBusy(true);
    try { await register(email, password); setMessage('Account created. Redirecting to sign in…'); setTimeout(()=>router.push('/login'),900); }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to register'); }
    finally { setBusy(false); }
  }
  return <main className="page-shell create-page"><Link href="/events" className="back-link">← Back to events</Link><div className="create-header"><span className="section-kicker">JOIN THE CAMPUS COMMUNITY</span><h1>Create an <em>account.</em></h1><p>Register with your email and a password of 8–64 characters.</p></div><form className="create-form" onSubmit={submit}><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email"/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={8} maxLength={64} autoComplete="new-password"/></label>{message&&<div className="form-message success">{message}</div>}{error&&<div className="form-message error">{error}</div>}<button className="primary-button submit-button" disabled={busy}>{busy?'Creating…':'Create account'} <span>↗</span></button><p>Already registered? <Link href="/login">Sign in</Link></p></form></main>;
}
