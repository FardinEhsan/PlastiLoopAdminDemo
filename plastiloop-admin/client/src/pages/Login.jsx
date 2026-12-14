import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Recycle, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../auth';
import { Button, Loading } from '../components/ui';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Returns { email?: message, password?: message } for whatever is wrong.
function validate({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = 'Enter your email address.';
  else if (!EMAIL_RE.test(email.trim())) errors.email = 'Enter a valid email address, like name@example.com.';
  if (!password) errors.password = 'Enter your password.';
  return errors;
}

export default function Login() {
  const { admin, login } = useAuth();
  const [values, setValues] = useState({ email: '', password: '' });
  const [touched, setTouched] = useState({});     // fields the user has left at least once
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState(''); // error that comes back from the server
  const [busy, setBusy] = useState(false);

  if (admin === undefined) return <Loading />;
  if (admin) return <Navigate to="/" replace />;

  const errors = validate(values);
  const visible = (field) => (touched[field] || submitted) && errors[field];
  const change = (field) => (e) => { setValues({ ...values, [field]: e.target.value }); setFormError(''); };
  const blur = (field) => () => setTouched({ ...touched, [field]: true });

  async function submit(e) {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length) return; // show the validation messages instead of calling the API
    setBusy(true); setFormError('');
    try { await login(values.email, values.password); } // on success `admin` is set and this page redirects
    catch (err) { setFormError(err.message); setBusy(false); }
  }

  const inputCls = (field) => `mt-1 w-full rounded-lg border bg-white px-3 py-2.5 text-sm ${visible(field) ? 'border-red-400' : 'border-gray-300'}`;
  const fieldError = (field) => visible(field) && <p id={`${field}-error`} className="mt-1 text-xs text-red-600">{errors[field]}</p>;

  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-700 text-white"><Recycle size={26} /></span>
          <h1 className="mt-3 text-xl font-bold text-gray-900">PlastiLoop Admin</h1>
          <p className="text-sm text-gray-500">Log in to manage pickup requests</p>
        </div>

        <form onSubmit={submit} noValidate className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          {formError && <p role="alert" className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"><AlertCircle size={16} className="mt-0.5 shrink-0" />{formError}</p>}

          <div>
            <label htmlFor="email" className="text-sm font-medium text-gray-700">Email</label>
            <input id="email" type="email" autoFocus autoComplete="username" value={values.email} onChange={change('email')} onBlur={blur('email')}
              aria-invalid={Boolean(visible('email'))} aria-describedby="email-error" className={inputCls('email')} placeholder="you@example.com" />
            {fieldError('email')}
          </div>

          <div>
            <label htmlFor="password" className="text-sm font-medium text-gray-700">Password</label>
            <div className="relative">
              <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={values.password} onChange={change('password')} onBlur={blur('password')}
                aria-invalid={Boolean(visible('password'))} aria-describedby="password-error" className={`${inputCls('password')} pr-11`} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-2 text-gray-400 hover:text-gray-700">
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {fieldError('password')}
          </div>

          <Button type="submit" disabled={busy} className="w-full py-2.5">{busy ? 'Logging in…' : 'Log in'}</Button>
        </form>
      </div>
    </div>
  );
}
