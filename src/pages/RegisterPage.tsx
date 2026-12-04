import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { useCasino } from '../context/CasinoContext';
import { AVATAR_OPTIONS } from '../data/seedData';
import { Chip3D } from '../components/Chip3D';

export const RegisterPage: React.FC = () => {
  const { registerPlayer, adminConfig, loginDemoPlayer, storageMode, supabaseSchemaWarning } = useCasino();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [password, setPassword] = useState('');
  const [avatarId, setAvatarId] = useState(AVATAR_OPTIONS[0].id);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const res = await registerPlayer({
        fullName,
        username,
        email,
        department,
        password,
        avatarId,
      });
      if (!res.ok) {
        setError(res.error || 'Could not register player.');
        return;
      }
      if (res.notice) {
        setNotice(res.notice);
        return;
      }
      navigate('/dashboard');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050816] text-slate-100 flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-xl">
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="font-display font-bold text-xl text-white">
            CASINOVERSE
          </Link>
          <Link to="/login" className="text-sm text-cyan-300 hover:text-cyan-200">
            Already registered? Sign In
          </Link>
        </div>

        <div className="cv-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="font-display font-bold text-2xl text-white">Create Your Casino ID</h1>
              <p className="text-sm text-slate-300 mt-1">
                Receive {adminConfig.startingChips.toLocaleString()} virtual chips once upon registration.
              </p>
            </div>
            <Chip3D size={46} label="1K" spinning />
          </div>

          <div
            className={`rounded-xl border border-dotted p-3.5 flex items-start gap-2.5 text-xs ${
              storageMode === 'supabase'
                ? 'bg-cyan-500/10 border-cyan-400/45 text-cyan-100'
                : 'bg-amber-500/10 border-amber-400/45 text-amber-200'
            }`}
          >
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              {storageMode === 'supabase'
                ? 'Connected to Supabase Auth & PostgreSQL. Your Casino ID, virtual chip balance, and game records sync to your live database.'
                : 'Demo Mode Notice: Accounts are stored locally in your browser using localStorage for hackathon testing and are not production authentication.'}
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

          {notice && (
            <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/50 p-3.5 flex items-start gap-2.5 text-xs text-emerald-200">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <p>{notice}</p>
                <Link to="/login" className="inline-block font-semibold text-cyan-300 underline">
                  Go to Sign In
                </Link>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ananya Verma"
                  className="w-full rounded-lg bg-[#080d22] border border-violet-500/35 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Username</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="ananya_ace"
                  className="w-full rounded-lg bg-[#080d22] border border-violet-500/35 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">College Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ananya@campus.edu"
                  className="w-full rounded-lg bg-[#080d22] border border-violet-500/35 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Department</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full rounded-lg bg-[#080d22] border border-violet-500/35 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                >
                  <option>Computer Science</option>
                  <option>Data Science</option>
                  <option>Electronics</option>
                  <option>Mechanical</option>
                  <option>Design</option>
                  <option>Business & Management</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Password (min 6 chars)</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full rounded-lg bg-[#080d22] border border-violet-500/35 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">Choose Player Avatar</label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {AVATAR_OPTIONS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setAvatarId(av.id)}
                    className={`p-2.5 rounded-xl border text-center transition-colors ${
                      avatarId === av.id
                        ? 'border-cyan-400 bg-cyan-400/15 text-white'
                        : 'border-violet-500/30 bg-[#080d22] text-slate-300 hover:border-violet-400/60'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 mx-auto rounded-lg bg-gradient-to-br ${av.bg} flex items-center justify-center font-display font-bold text-xs mb-1`}
                      style={{ color: av.color }}
                    >
                      {av.monogram}
                    </div>
                    <p className="text-[11px] truncate">{av.label.split(' ')[0]}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-2.5 px-5 rounded-xl font-semibold text-sm bg-cyan-400 text-[#050816] hover:bg-cyan-300 disabled:opacity-60 transition-colors"
              >
                {submitting
                  ? 'Creating Casino ID...'
                  : `Register & Claim ${adminConfig.startingChips.toLocaleString()} Chips`}
              </button>
              <button
                type="button"
                onClick={() => {
                  loginDemoPlayer();
                  navigate('/dashboard');
                }}
                className="py-2.5 px-4 rounded-xl font-semibold text-sm border border-dotted border-amber-400/55 text-amber-300 hover:bg-amber-500/10 transition-colors whitespace-nowrap"
              >
                Quick Demo Account
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
