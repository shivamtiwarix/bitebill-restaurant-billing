import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import StatCard from '../components/StatCard';
import SalesChart from '../components/SalesChart';
import InvoiceModal from '../components/InvoiceModal';
import {
  IndianRupee,
  ShoppingBag,
  TrendingUp,
  CalendarCheck,
  Eye,
  AlertCircle
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/reports/dashboard');
      if (response.data.success) {
        setStats(response.data.stats);
      }
    } catch (err) {
      console.error(err);
      setError('Could not connect to the database. Make sure the backend server is running and the database is configured.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 gap-3 min-h-[70vh]">
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Assembling sales analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 max-w-4xl mx-auto space-y-6">
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 p-6 rounded-2xl flex flex-col md:flex-row items-center gap-4 text-center md:text-left text-red-600 dark:text-red-400">
          <AlertCircle className="w-12 h-12 flex-shrink-0 text-red-500" />
          <div className="space-y-1">
            <h3 className="text-base font-bold">Local Database Connection Failure</h3>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">{error}</p>
          </div>
        </div>
        <button
          onClick={fetchDashboardData}
          className="px-5 py-2.5 rounded-xl bg-brand-500 text-white font-bold text-xs shadow-md shadow-brand-500/10 hover:bg-brand-600 transition-colors"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const { total_sales = 0, total_orders = 0, avg_bill_value = 0, active_bookings = 0, sales_trend = [], recent_orders = [], top_items = [] } = stats || {};

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-300">
      
      {/* Top Aggregates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Gross Revenue"
          value={`₹${parseFloat(total_sales).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
          icon={IndianRupee}
          note="All-time restaurant sales"
          colorClass="brand"
        />
        <StatCard
          title="Invoices Generated"
          value={total_orders}
          icon={ShoppingBag}
          note="Total settled orders"
          colorClass="green"
        />
        <StatCard
          title="Average Order Value"
          value={`₹${parseFloat(avg_bill_value).toFixed(0)}`}
          icon={TrendingUp}
          note="Mean billing amount per order"
          colorClass="blue"
        />
        <StatCard
          title="Active Table Bookings"
          value={active_bookings}
          icon={CalendarCheck}
          note="Reserved reservations today onwards"
          colorClass="purple"
        />
      </div>

      {/* Graph and Top Items splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Sales Trend Chart (Col span 2) */}
        <div className="lg:col-span-2">
          <SalesChart data={sales_trend} />
        </div>

        {/* Top 5 Cuisine items */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm transition-colors duration-200">
          <div className="mb-5">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Top Cuisine Items</h3>
            <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">Most popular dishes by unit sales</p>
          </div>

          {top_items.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-xs text-slate-400">
              No sales recorded yet.
            </div>
          ) : (
            <div className="space-y-4">
              {top_items.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60 pb-3 last:border-b-0 last:pb-0">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{item.item_name}</span>
                    <span className="text-[10px] block text-slate-400 font-semibold uppercase">{item.total_quantity} units sold</span>
                  </div>
                  <span className="text-xs font-bold text-brand-500">₹{parseFloat(item.total_revenue).toFixed(0)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Recent Orders log */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm transition-colors duration-200">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Recent settlement activity</h3>
            <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">Last 5 invoices settled</p>
          </div>
        </div>

        {recent_orders.length === 0 ? (
          <div className="text-center py-10 text-xs text-slate-400">
            No invoices generated yet. Generate custom bills in POS Billing section.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-400 border-b border-slate-100 dark:border-slate-800 uppercase font-bold tracking-wider">
                  <th className="pb-3 pl-4">Bill ID</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Table</th>
                  <th className="pb-3">Settle Date</th>
                  <th className="pb-3">Payment Method</th>
                  <th className="pb-3 text-right">Grand Total</th>
                  <th className="pb-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                {recent_orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 pl-4 font-bold">#{ord.id}</td>
                    <td className="py-3.5 font-bold text-slate-800 dark:text-slate-200">{ord.customer_name}</td>
                    <td className="py-3.5">Table {ord.table_number}</td>
                    <td className="py-3.5 text-slate-400">{new Date(ord.created_at).toLocaleDateString()}</td>
                    <td className="py-3.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {ord.payment_method}
                      </span>
                    </td>
                    <td className="py-3.5 text-right font-extrabold text-slate-900 dark:text-white">₹{parseFloat(ord.grand_total).toFixed(2)}</td>
                    <td className="py-3.5 text-center">
                      <button
                        onClick={() => setSelectedOrderId(ord.id)}
                        className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-brand-500 hover:border-brand-200 dark:hover:text-brand-400 dark:hover:border-brand-900/50 transition-all duration-200 shadow-sm inline-flex items-center gap-1.5 text-[10px] font-semibold"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Invoice Viewer Modal popup */}
      {selectedOrderId && (
        <InvoiceModal
          orderId={selectedOrderId}
          onClose={() => setSelectedOrderId(null)}
        />
      )}

    </div>
  );
};

export default Dashboard;
