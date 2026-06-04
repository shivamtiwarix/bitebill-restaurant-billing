import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import InvoiceModal from '../components/InvoiceModal';
import { Search, Calendar, Eye, Receipt, FileSpreadsheet, Sparkles, Filter } from 'lucide-react';

const OrdersHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const fetchOrdersHistory = async () => {
    try {
      setLoading(true);
      const params = {};
      if (searchQuery) params.search = searchQuery;
      if (selectedDate) params.date = selectedDate;

      const response = await api.get('/orders', { params });
      if (response.data.success) {
        setOrders(response.data.orders);
      }
    } catch (err) {
      console.error('Failed to load orders history', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrdersHistory();
  }, [searchQuery, selectedDate]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedDate('');
  };

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-300">
      
      {/* Title */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">Invoices History Logs</h2>
          <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 font-sans">Locate past restaurant invoices, print duplicates, and view billing methods</p>
        </div>
      </div>

      {/* Filter and search utilities bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-200">
        
        {/* Search */}
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto items-center">
          <div className="relative w-full sm:w-72">
            <Search className="w-4.5 h-4.5 text-slate-400 absolute left-4.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Invoice #, Name, Phone..."
              className="w-full pl-11 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-500 rounded-xl text-xs focus:outline-none"
            />
          </div>

          {/* Date Picker */}
          <div className="relative w-full sm:w-48">
            <Calendar className="w-4.5 h-4.5 text-slate-400 absolute left-4.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full pl-11 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-500 rounded-xl text-xs focus:outline-none"
            />
          </div>
        </div>

        {/* Clear Filters helper */}
        {(searchQuery || selectedDate) && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-brand-500 transition-colors"
          >
            <Filter className="w-4 h-4" />
            <span>Reset Search Filters</span>
          </button>
        )}

      </div>

      {/* Primary Invoices table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm p-6 overflow-hidden transition-colors duration-200">
        
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 text-slate-400 flex flex-col items-center gap-2">
            <Receipt className="w-10 h-10 opacity-30 text-brand-500" />
            <p className="text-xs">No records matched your search parameters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-400 border-b border-slate-100 dark:border-slate-800 uppercase font-bold tracking-wider">
                  <th className="pb-3 pl-4">Invoice #</th>
                  <th className="pb-3">Customer details</th>
                  <th className="pb-3">Table</th>
                  <th className="pb-3">Settle Timestamp</th>
                  <th className="pb-3 text-center">Settled Via</th>
                  <th className="pb-3 text-right">Tax (GST)</th>
                  <th className="pb-3 text-right">Discount</th>
                  <th className="pb-3 text-right">Grand Total</th>
                  <th className="pb-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                {orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                    <td className="py-4 pl-4 font-bold">#{ord.id}</td>
                    <td className="py-4">
                      <div>
                        <p className="font-bold text-slate-800 dark:text-slate-200">{ord.customer_name}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">{ord.customer_phone}</p>
                      </div>
                    </td>
                    <td className="py-4 font-semibold">Table {ord.table_number}</td>
                    <td className="py-4 text-slate-400">
                      {new Date(ord.created_at).toLocaleString([], {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="py-4 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {ord.payment_method}
                      </span>
                    </td>
                    <td className="py-4 text-right text-slate-500 dark:text-slate-400">₹{parseFloat(ord.gst).toFixed(2)}</td>
                    <td className="py-4 text-right text-emerald-600 dark:text-emerald-400">
                      {parseFloat(ord.discount) > 0 ? `-₹${parseFloat(ord.discount).toFixed(2)}` : '₹0.00'}
                    </td>
                    <td className="py-4 text-right font-extrabold text-slate-900 dark:text-white">₹{parseFloat(ord.grand_total).toFixed(2)}</td>
                    <td className="py-4 text-center">
                      <button
                        onClick={() => setSelectedOrderId(ord.id)}
                        className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-brand-500 hover:border-brand-200 dark:hover:text-brand-400 transition-colors inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Print Bill</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Invoice Modal Popover */}
      {selectedOrderId && (
        <InvoiceModal
          orderId={selectedOrderId}
          onClose={() => setSelectedOrderId(null)}
        />
      )}

    </div>
  );
};

export default OrdersHistory;
