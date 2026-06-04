import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import {
  TrendingUp,
  Calendar,
  Search,
  FileSpreadsheet,
  Download,
  IndianRupee,
  ShoppingBag,
  Percent,
  CheckCircle2,
  CreditCard,
  QrCode
} from 'lucide-react';

const Reports = () => {
  // Date states - Defaults to past 30 days
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchSalesReport = async () => {
    if (!startDate || !endDate) return;
    try {
      setLoading(true);
      setErrorMsg('');
      const response = await api.get('/reports/sales', {
        params: { startDate, endDate }
      });
      if (response.data.success) {
        setData(response.data);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to compile reports for these dates.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSalesReport();
  }, [startDate, endDate]);

  // Export report to clean CSV (opens natively in Excel)
  const handleExportCSV = () => {
    if (!data || !data.orders || data.orders.length === 0) return;

    // Header row
    const headers = [
      'Invoice ID',
      'Customer Name',
      'Customer Phone',
      'Table Number',
      'Subtotal (INR)',
      'GST 5% (INR)',
      'Discount (INR)',
      'Grand Total (INR)',
      'Payment Method',
      'Timestamp'
    ];

    // Data rows
    const rows = data.orders.map(o => [
      `#${o.id}`,
      o.customer_name.replace(/,/g, ' '), // avoid csv delimiter break
      o.customer_phone,
      o.table_number,
      parseFloat(o.subtotal).toFixed(2),
      parseFloat(o.gst).toFixed(2),
      parseFloat(o.discount).toFixed(2),
      parseFloat(o.grand_total).toFixed(2),
      o.payment_method.toUpperCase(),
      new Date(o.created_at).toLocaleString().replace(/,/g, ' ')
    ]);

    // CSV format assembly
    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    // Trigger browser blob download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `BiteBill_Sales_Report_${startDate}_to_${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const { summary = {}, paymentStats = [], orders = [] } = data || {};
  const { total_orders = 0, total_subtotal = 0, total_gst = 0, total_discount = 0, total_revenue = 0 } = summary;

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-300">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">Sales Summaries & CSV</h2>
          <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 font-sans">Audit date-filtered restaurant sales and export analytical sheets to Excel</p>
        </div>

        {/* Date picking inputs */}
        <div className="flex items-center gap-3 text-xs font-semibold">
          <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-1.5 rounded-xl shadow-sm">
            <Calendar className="w-4 h-4 text-brand-500" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-transparent focus:outline-none select-none"
            />
          </div>
          <span className="text-slate-400">to</span>
          <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-1.5 rounded-xl shadow-sm">
            <Calendar className="w-4 h-4 text-brand-500" />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-transparent focus:outline-none select-none"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-24">
          <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : errorMsg ? (
        <p className="text-xs text-red-500 font-bold text-center py-10">{errorMsg}</p>
      ) : !data ? (
        <p className="text-xs text-slate-400 text-center py-10">Select a custom date range above to load sales audit data.</p>
      ) : (
        <div className="space-y-8">
          
          {/* Aggregates row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-1.5">
              <span className="text-[10px] font-bold uppercase text-slate-400">Range Gross Sales</span>
              <p className="text-2xl font-extrabold text-slate-800 dark:text-white">₹{parseFloat(total_revenue).toFixed(2)}</p>
              <div className="flex items-center gap-1 text-[10px] text-brand-500 font-bold uppercase">
                <IndianRupee className="w-3.5 h-3.5" />
                <span>Net settlements</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-1.5">
              <span className="text-[10px] font-bold uppercase text-slate-400">Total Billings</span>
              <p className="text-2xl font-extrabold text-slate-800 dark:text-white">{total_orders}</p>
              <div className="flex items-center gap-1 text-[10px] text-emerald-500 font-bold uppercase">
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Orders Settled</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-1.5">
              <span className="text-[10px] font-bold uppercase text-slate-400">Audited Subtotal</span>
              <p className="text-2xl font-extrabold text-slate-800 dark:text-white">₹{parseFloat(total_subtotal).toFixed(2)}</p>
              <span className="text-[10px] text-slate-400 font-semibold block leading-none">Excluding taxes</span>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-1.5">
              <span className="text-[10px] font-bold uppercase text-slate-400">GST Collected (5%)</span>
              <p className="text-2xl font-extrabold text-slate-800 dark:text-white">₹{parseFloat(total_gst).toFixed(2)}</p>
              <span className="text-[10px] text-slate-400 font-semibold block leading-none">Cumulative tax</span>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-1.5">
              <span className="text-[10px] font-bold uppercase text-slate-400">Discounts Conceded</span>
              <p className="text-2xl font-extrabold text-slate-800 dark:text-white">₹{parseFloat(total_discount).toFixed(2)}</p>
              <div className="flex items-center gap-1 text-[10px] text-indigo-500 font-bold uppercase">
                <Percent className="w-3.5 h-3.5" />
                <span>Promo reductions</span>
              </div>
            </div>
          </div>

          {/* Payment Method distribution & Excel export widget */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Payment Method splits */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm transition-colors duration-200">
              <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-4">Payment Methods breakdown</h3>
              
              {paymentStats.length === 0 ? (
                <p className="text-xs text-slate-400 py-6">No data registered.</p>
              ) : (
                <div className="space-y-4 text-xs font-medium">
                  {paymentStats.map((p, idx) => (
                    <div key={idx} className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60 pb-3 last:border-b-0 last:pb-0">
                      <div className="flex items-center gap-2.5">
                        <span className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-brand-500">
                          {p.payment_method === 'cash' ? <CheckCircle2 className="w-4 h-4" /> : p.payment_method === 'card' ? <CreditCard className="w-4 h-4" /> : <QrCode className="w-4 h-4" />}
                        </span>
                        <div>
                          <p className="font-bold text-slate-800 dark:text-slate-200 uppercase">{p.payment_method}</p>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">{p.orders_count} bills</p>
                        </div>
                      </div>
                      <span className="font-extrabold text-slate-900 dark:text-white">₹{parseFloat(p.total_amount).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Excel downloader card */}
            <div className="lg:col-span-2 bg-gradient-to-br from-slate-900 to-slate-950 text-white p-6 rounded-2xl shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6 border border-slate-800">
              <div className="space-y-2 text-center sm:text-left">
                <div className="inline-flex bg-brand-500 p-2.5 rounded-xl shadow-lg shadow-brand-500/20 mb-1">
                  <FileSpreadsheet className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-sm font-extrabold">Spreadsheets audit download</h3>
                <p className="text-[11px] leading-relaxed text-slate-400 font-medium">Download the full log of settled restaurant billing orders between <span className="text-brand-400 font-bold">{startDate}</span> and <span className="text-brand-400 font-bold">{endDate}</span> as a standard comma-separated spreadsheet.</p>
              </div>

              <button
                onClick={handleExportCSV}
                disabled={orders.length === 0}
                className="flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-6 rounded-xl text-xs transition-all duration-200 disabled:opacity-50 shadow-lg shadow-emerald-500/10"
              >
                <Download className="w-4 h-4" />
                <span>Export Report to Excel</span>
              </button>
            </div>

          </div>

          {/* Date Audit List */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm transition-colors duration-200">
            <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-5">Audited Invoices</h3>
            
            {orders.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-10">No orders settled in this range.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-100 dark:border-slate-800 uppercase font-bold tracking-wider">
                      <th className="pb-3 pl-4">Invoice #</th>
                      <th className="pb-3">Customer</th>
                      <th className="pb-3">Table</th>
                      <th className="pb-3">Subtotal</th>
                      <th className="pb-3">GST (5%)</th>
                      <th className="pb-3 text-right">Discount</th>
                      <th className="pb-3 text-right">Settled Amount</th>
                      <th className="pb-3 text-center">Cashier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                    {orders.map(o => (
                      <tr key={o.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                        <td className="py-3 pl-4 font-bold">#{o.id}</td>
                        <td className="py-3 font-bold text-slate-800 dark:text-slate-200">{o.customer_name}</td>
                        <td className="py-3 font-semibold">Table {o.table_number}</td>
                        <td className="py-3">₹{parseFloat(o.subtotal).toFixed(2)}</td>
                        <td className="py-3">₹{parseFloat(o.gst).toFixed(2)}</td>
                        <td className="py-3 text-right text-emerald-600 dark:text-emerald-400">
                          {parseFloat(o.discount) > 0 ? `-₹${parseFloat(o.discount).toFixed(2)}` : '₹0.00'}
                        </td>
                        <td className="py-3 text-right font-extrabold text-slate-900 dark:text-white">₹{parseFloat(o.grand_total).toFixed(2)}</td>
                        <td className="py-3 text-center text-slate-400 font-semibold">{o.cashier_name || 'System Cashier'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
};

export default Reports;
