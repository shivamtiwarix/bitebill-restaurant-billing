import React from 'react';

const StatCard = ({ title, value, icon: Icon, note, colorClass = 'brand' }) => {
  const colorStyles = {
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-950/30 dark:text-brand-400',
    green: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400',
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400',
    purple: 'bg-violet-50 text-violet-600 dark:bg-violet-950/30 dark:text-violet-400'
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex items-center justify-between shadow-sm hover-card transition-colors duration-200">
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">{title}</span>
        <h3 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white font-sans">{value}</h3>
        {note && <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{note}</p>}
      </div>
      
      <div className={`p-4 rounded-2xl shadow-sm ${colorStyles[colorClass] || colorStyles.brand}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );
};

export default StatCard;
