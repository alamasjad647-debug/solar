'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import AuthLayout from '@/components/AuthLayout';

export default function Register() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) return setError('Passwords do not match');
    setBusy(true);
    try {
      const { confirm, ...payload } = form;
      await register(payload);
      router.push('/home');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Register to apply for a solar system"
      footer={<>Already registered? <Link href="/login" className="font-semibold">Sign in</Link></>}
    >
      <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2">Full name
          <input name="name" value={form.name} onChange={onChange} required />
        </label>
        <label>Mobile number
          <input name="phone" value={form.phone} onChange={onChange} inputMode="numeric" maxLength={10} required />
        </label>
        <label>Email (optional)
          <input type="email" name="email" value={form.email} onChange={onChange} />
        </label>
        <label className="sm:col-span-2">Address
          <input name="address" value={form.address} onChange={onChange} />
        </label>
        <label>Password
          <input type="password" name="password" value={form.password} onChange={onChange} minLength={6} required />
        </label>
        <label>Confirm password
          <input type="password" name="confirm" value={form.confirm} onChange={onChange} required />
        </label>
        {error && <p className="msg err !mb-0 sm:col-span-2" role="alert">{error}</p>}
        <button className="btn w-full py-3 sm:col-span-2" disabled={busy}>{busy ? 'Creating...' : 'Create account'}</button>
      </form>
    </AuthLayout>
  );
}
