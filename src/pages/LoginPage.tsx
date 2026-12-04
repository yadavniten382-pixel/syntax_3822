import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Info, ShieldAlert } from 'lucide-react';
import { useCasino } from '../context/CasinoContext';

export const LoginPage: React.FC = () => {
  const { loginPlayer, loginDemoPlayer, storageMode, supabaseSchemaWarning } = useCasino();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      const res = await loginPlayer(identifier, password);
      if (!res.ok) {
        setError(res.error || 'Login failed.');
        return;
      }
      navigate('/dashboard');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050816] text-slate-100 flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="font-display font-bold text-xl text-white">
            CASINOVERSE
          </Link>
          <Link to="/register" className="text-sm text-cyan-300 hover:text-cyan-200">
            Create Casino ID
          </Link>
        </div>

        <div className="cv-card rounded-2xl p-6 sm:p-8 space-y-5">
          <div>
            <h1 className="font-display font-bold text-2xl text-white">Player Sign In</h1>
            <p className="text-sm text-slate-300 mt-1">
              {storageMode === 'supabase'
                ? 'Sign in with your registered college email and password.'
                : 'Sign in with your username, email, or Casino ID (e.g., CV-2026).'}
            </p>
          </div>

          <div
            className={`rounded-xl border border-dotted p-3 flex items-start gap-2.5 text-xs ${
              storageMode === 'supabase'
                ? 'bg-cyan-500/10 border-cyan-400/45 text-cyan-100'
                : 'bg-amber-500/10 border-amber-400/45 text-amber-200'
            }`}
          >
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              {storageMode === 'supabase'
                ? 'Live Supabase Auth enabled. Or use One-Click Demo Challenger for instant browser guest play.'
                : 'Local browser demo authentication only. Your chips and game records persist in localStorage.'}
            </span>
          </div>

          {supabaseSchemaWarning && (
            <div className="rounded-xl bg-amber-500/15 border border-amber-400/50 p-3 flex items-start gap-2 text-xs text-amber-200">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{supabaseSchemaWarning}</span>
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-400/50 p-3 flex items-center gap-2 text-xs text-rose-200">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                {storageMode === 'supabase' ? 'College Email' : 'Username, Email, or Casino ID'}
              </label>
              <input
                type={storageMode === 'supabase' ? 'email' : 'text'}
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={storageMode === 'supabase' ? 'ananya@campus.edu' : 'nova_fest or CV-2026'}
                className="w-full rounded-lg bg-[#080d22] border border-violet-500/35 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full rounded-lg bg-[#080d22] border border-violet-500/35 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-5 rounded-xl font-semibold text-sm bg-cyan-400 text-[#050816] hover:bg-cyan-300 disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Signing In...' : 'Sign In to Arena'}
            </button>
          </form>

          <div className="pt-3 border-t border-violet-500/20">
            <button
              type="button"
              onClick={() => {
                loginDemoPlayer();
                navigate('/dashboard');
              }}
              className="w-full py-2.5 px-4 rounded-xl font-semibold text-sm border border-dotted border-amber-400/55 text-amber-300 hover:bg-amber-500/10 transition-colors"
            >
              One-Click Demo Challenger Sign-In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
