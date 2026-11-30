import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Shield, Lock, Mail, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { PARTY_HERO, BRAND } from '../config/partyMedia';
import PortraitImg from '../components/PortraitImg';

/* INC flag colours, used flat: saffron / white / green. */
const INC_SAFFRON = '#F37022';
const INC_GREEN = '#0F7A3A';
const INC_GREEN_DARK = '#0B5E2C';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const userData = await login(email, password);
      if (userData?.role === 'dial100') {
        navigate('/dial-100-incident-reporting');
      } else {
        navigate('/state-map'); // state map landing
      }
    } catch (err) {
      // toast handled inside AuthContext
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6" style={{ background: INC_SAFFRON }}>
      <div className="w-full max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 rounded-2xl overflow-hidden bg-white shadow-md">

          {/* ───────── LEFT: leader panel (flat INC green) ───────── */}
          <div className="hidden lg:flex flex-col text-white min-h-[600px]" style={{ background: INC_GREEN }}>
            <div className="flex-1 flex flex-col justify-between p-10">
              <span className="text-[11px] font-semibold tracking-[0.25em] uppercase text-white/80">
                {BRAND.partyShort} · {BRAND.stateName}
              </span>

              <div className="flex flex-col items-center text-center">
                <div className="w-52 h-52 xl:w-60 xl:h-60 mb-6 rounded-full overflow-hidden border-4 border-white">
                  <PortraitImg src={PARTY_HERO.src} alt={PARTY_HERO.alt} className="w-full h-full object-cover" />
                </div>
                <h1 className="text-3xl xl:text-4xl leading-tight font-heading font-bold tracking-wide uppercase text-white">
                  {BRAND.appName}
                </h1>
                <p className="mt-2 text-base font-semibold tracking-[0.15em] uppercase text-white">
                  {BRAND.leaderName}
                </p>
                <p className="mt-1 text-xs tracking-[0.2em] uppercase text-white/75">
                  Chief Minister · {BRAND.stateName}
                </p>
                <div className="mt-5 h-px w-24 bg-white/30" />
                <p className="mt-5 text-sm text-white/85 max-w-sm leading-relaxed">
                  Social media intelligence for the {BRAND.stateName} government led by Chief Minister {BRAND.leaderName}:
                  mentions, sentiment, alerts and grievances of the people of {BRAND.stateName}.
                </p>
              </div>

              <div className="text-center text-[11px] font-medium tracking-wider uppercase text-white/70">
                {BRAND.partyName} · {BRAND.stateName}
              </div>
            </div>
          </div>

          {/* ───────── RIGHT: login form ───────── */}
          <div className="flex flex-col">
            <div className="flex-1 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
              {/* compact mobile header (left panel is hidden on mobile) */}
              <div className="lg:hidden text-center mb-8">
                <div className="mx-auto mb-4 w-24 h-24 rounded-full overflow-hidden border-2 border-gray-200">
                  <PortraitImg src={PARTY_HERO.src} alt={PARTY_HERO.alt} className="w-full h-full object-cover" />
                </div>
                <h1 className="text-xl font-heading font-bold tracking-wide uppercase text-gray-900">{BRAND.appName}</h1>
                <p className="text-xs text-gray-500 tracking-[0.2em] uppercase mt-1">{BRAND.leaderName}</p>
              </div>

              <div className="flex items-center gap-3 mb-8">
                <div className="p-2.5 rounded-lg" style={{ background: INC_GREEN }}>
                  <Shield className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-heading font-bold text-gray-900">Sign in</h2>
                  <p className="text-xs text-gray-500">{BRAND.partyUnit} · Authorised personnel only</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5" data-testid="login-form">
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-gray-700">
                    Email
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoComplete="email"
                      data-testid="email-input"
                      className="h-11 pl-10 border border-gray-300 bg-white focus:border-[#0F7A3A] focus:ring-1 focus:ring-[#0F7A3A] text-base rounded-lg"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-gray-700">
                    Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="current-password"
                      data-testid="password-input"
                      className="h-11 pl-10 pr-11 border border-gray-300 bg-white focus:border-[#0F7A3A] focus:ring-1 focus:ring-[#0F7A3A] text-base rounded-lg"
                    />
                    {/* type="button" is required — a bare <button> inside a form
                        defaults to type="submit" and would submit on every toggle. */}
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                      data-testid="toggle-password-btn"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 focus:outline-none focus:text-gray-700"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  data-testid="login-submit-btn"
                  className="w-full h-11 text-sm font-semibold uppercase tracking-wider text-white border-0 rounded-lg transition-colors disabled:opacity-70 hover:opacity-100"
                  style={{ background: loading ? INC_GREEN_DARK : INC_GREEN }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = INC_GREEN_DARK; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = INC_GREEN; }}
                >
                  <span className="flex items-center justify-center gap-2">
                    {loading ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        Signing in…
                      </>
                    ) : (
                      <>
                        Sign in
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </span>
                </Button>
              </form>

              <p className="mt-8 text-center text-[11px] text-gray-400">
                © {new Date().getFullYear()} {BRAND.appName} · Secure intelligence platform
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
