import React, { useContext, useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ThemeContext } from '../context/ThemeContext';
import { Sun, Moon, Calendar, Clock } from 'lucide-react';

const Navbar = () => {
  const { isDark, toggleTheme } = useContext(ThemeContext);
  const location = useLocation();
  const [time, setTime] = useState(new Date());

  // Keep clock updated
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Map pathnames to Titles
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/': return 'Dashboard Analytics';
      case '/billing': return 'Point of Sale (POS)';
      case '/menu': return 'Food & Categories';
      case '/bookings': return 'Table Reservations';
      case '/orders': return 'Invoices History';
      case '/reports': return 'Sales Summary';
      default: return 'BiteBill';
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-8 sticky top-0 z-20 transition-colors duration-200 no-print">
      {/* Title */}
      <div>
        <h1 className="text-lg font-bold text-slate-800 dark:text-white font-sans">{getPageTitle()}</h1>
        <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">BiteBill Admin Control Panel</p>
      </div>

      {/* Action Widgets */}
      <div className="flex items-center gap-6">
        {/* Date & Time Widget */}
        <div className="hidden md:flex items-center gap-5 bg-slate-50 dark:bg-slate-800/40 px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2 border-r border-slate-200 dark:border-slate-800 pr-4">
            <Calendar className="w-4 h-4 text-brand-500" />
            <span>{formatDate(time)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-brand-500" />
            <span className="font-mono">{formatTime(time)}</span>
          </div>
        </div>

        {/* Dark/Light mode Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-brand-500 dark:hover:text-brand-400 transition-all duration-200 shadow-sm"
          title="Toggle UI Theme"
        >
          {isDark ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
        </button>
      </div>
    </header>
  );
};

export default Navbar;
