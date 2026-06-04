import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Sparkles, Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';

const Login = () => {
  const { login, isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all credentials.');
      return;
    }

    try {
      setError('');
      setSubmitting(true);
      const res = await login(email, password);
      if (res.success) {
        navigate('/');
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError('Network connection failed. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white font-sans relative overflow-hidden px-4">
      {/* Background radial soft lights */}
      <div className="absolute w-[500px] h-[500px] bg-brand-500/10 rounded-full blur-[120px] -top-32 -left-32"></div>
      <div className="absolute w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] -bottom-32 -right-32"></div>

      <div className="w-full max-w-md bg-slate-900/60 backdrop-blur-md border border-slate-800 p-8 rounded-3xl shadow-2xl relative z-10 space-y-6">
        
        {/* Logo and Greeting */}
        <div className="text-center space-y-2">
          <div className="inline-flex bg-brand-500 p-3 rounded-2xl shadow-lg shadow-brand-500/20 mb-2">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight">BiteBill Admin Login</h2>
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Restaurant Billing & POS Portal</p>
        </div>

        {/* Display errors */}
        {error && (
          <div className="bg-red-950/40 border border-red-900/50 text-red-400 p-3 rounded-xl flex items-center gap-2 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="cashier@restaurant.com"
                className="w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-800 focus:border-brand-500 rounded-xl text-sm placeholder-slate-600 focus:outline-none transition-all duration-200"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-800 focus:border-brand-500 rounded-xl text-sm placeholder-slate-600 focus:outline-none transition-all duration-200"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 text-white font-bold py-3 px-4 rounded-xl text-sm transition-all duration-200 disabled:opacity-60 shadow-lg shadow-brand-500/10 hover:shadow-brand-500/20"
          >
            {submitting ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <span>Access Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo Credentials Alert Card */}
        <div className="bg-slate-950/60 border border-slate-800/80 p-4 rounded-2xl text-[11px] text-slate-400 space-y-1.5">
          <p className="font-bold text-brand-400 uppercase tracking-wider">Demo / First-time setup credentials:</p>
          <div className="font-mono">
            <p>Email: <span className="text-slate-200">admin@restaurant.com</span></p>
            <p>Password: <span className="text-slate-200">admin123</span></p>
          </div>
        </div>

        {/* Link to Signup */}
        <p className="text-center text-xs text-slate-400 font-medium">
          New restaurant cashier?{' '}
          <Link to="/register" className="text-brand-400 hover:text-brand-300 font-bold transition-colors">
            Register Admin Account
          </Link>
        </p>

      </div>
    </div>
  );
};

export default Login;
