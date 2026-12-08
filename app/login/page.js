'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import AuthLayout from '@/components/AuthLayout';

export default function Login() {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(form.identifier, form.password);
      router.push('/home');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue to your account"
      footer={<>New here? <Link href="/register" className="font-semibold">Create an account</Link></>}
    >
      <form onSubmit={onSubmit} className="grid gap-4">
        <label>Mobile number or email
          <input name="identifier" value={form.identifier} onChange={onChange} required autoComplete="username" />
        </label>
        <label>Password
          <input type="password" name="password" value={form.password} onChange={onChange} required autoComplete="current-password" />
        </label>
        {error && <p className="msg err !mb-0" role="alert">{error}</p>}
        <button className="btn w-full py-3" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
      </form>
    </AuthLayout>
  );
}
