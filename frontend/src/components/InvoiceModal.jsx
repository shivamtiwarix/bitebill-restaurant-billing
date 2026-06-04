import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { X, Printer, Download, QrCode, AlertCircle, Receipt } from 'lucide-react';

const InvoiceModal = ({ orderId, onClose }) => {
  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
    const fetchInvoiceDetails = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/orders/${orderId}`);
        if (response.data.success) {
          setOrder(response.data.order);
          setItems(response.data.items);
        }
      } catch (err) {
        setError('Failed to fetch invoice details.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchInvoiceDetails();
    }
  }, [orderId]);

  // Handle local print command
  const handlePrint = () => {
    window.print();
  };

  if (!orderId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 no-print transition-all duration-300">
      <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-slate-100 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-brand-500" />
            <h2 className="text-base font-bold text-slate-800 dark:text-white">Tax Invoice #{orderId}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Modal Content Scroll Area */}
        <div className="flex-1 overflow-y-auto p-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-sm font-medium text-slate-500">Loading invoice details...</span>
            </div>
          ) : error ? (
            <div className="flex items-center gap-2 text-red-500 py-12 justify-center">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          ) : (
            <div className="space-y-8">
              
              {/* PRINTABLE RECEIPT SECTION */}
              <div
                id="printable-invoice"
                className="bg-slate-50 dark:bg-slate-800/40 p-6 rounded-2xl border border-slate-200 dark:border-slate-800/60 max-w-md mx-auto font-mono text-xs text-slate-800 dark:text-slate-300"
              >
                {/* Store details */}
                <div className="text-center space-y-1.5 border-b border-dashed border-slate-300 dark:border-slate-700 pb-4 mb-4">
                  <h3 className="text-base font-extrabold uppercase text-slate-900 dark:text-white tracking-wider">BiteBill Bistro</h3>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">123, Food Street, Gourmet Plaza</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">Ph: +91 98765 43210 | GSTIN: 27AAAAA1111A1Z1</p>
                </div>

                {/* Meta details */}
                <div className="grid grid-cols-2 gap-y-1.5 text-[10px] pb-4 border-b border-dashed border-slate-300 dark:border-slate-700 mb-4">
                  <div><span className="text-slate-400 dark:text-slate-500">Invoice:</span> #{order.id}</div>
                  <div className="text-right"><span className="text-slate-400 dark:text-slate-500">Table:</span> #{order.table_number}</div>
                  <div><span className="text-slate-400 dark:text-slate-500">Date:</span> {new Date(order.created_at).toLocaleDateString()}</div>
                  <div className="text-right"><span className="text-slate-400 dark:text-slate-500">Time:</span> {new Date(order.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                  <div><span className="text-slate-400 dark:text-slate-500">Customer:</span> {order.customer_name}</div>
                  <div className="text-right"><span className="text-slate-400 dark:text-slate-500">Phone:</span> {order.customer_phone}</div>
                  <div className="col-span-2"><span className="text-slate-400 dark:text-slate-500">Processed By:</span> {order.cashier_name || 'System Cashier'}</div>
                </div>

                {/* Items list */}
                <div className="space-y-2 pb-4 border-b border-dashed border-slate-300 dark:border-slate-700 mb-4">
                  <div className="grid grid-cols-12 font-bold text-slate-900 dark:text-white border-b border-dashed border-slate-300 dark:border-slate-700 pb-1 mb-1">
                    <span className="col-span-6">Item</span>
                    <span className="col-span-2 text-center">Qty</span>
                    <span className="col-span-2 text-right">Price</span>
                    <span className="col-span-2 text-right">Total</span>
                  </div>
                  {items.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-12">
                      <span className="col-span-6 truncate">{item.item_name || 'Menu Dish'}</span>
                      <span className="col-span-2 text-center">{item.quantity}</span>
                      <span className="col-span-2 text-right">₹{parseFloat(item.price).toFixed(0)}</span>
                      <span className="col-span-2 text-right">₹{(item.quantity * item.price).toFixed(0)}</span>
                    </div>
                  ))}
                </div>

                {/* Billing Summary calculation */}
                <div className="space-y-1.5 border-b border-dashed border-slate-300 dark:border-slate-700 pb-4 mb-4">
                  <div className="flex justify-between">
                    <span className="text-slate-400 dark:text-slate-500">Subtotal:</span>
                    <span>₹{parseFloat(order.subtotal).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 dark:text-slate-500">GST (5%):</span>
                    <span>₹{parseFloat(order.gst).toFixed(2)}</span>
                  </div>
                  {parseFloat(order.discount) > 0 && (
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                      <span>Discount Applied:</span>
                      <span>-₹{parseFloat(order.discount).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-extrabold text-slate-900 dark:text-white pt-1">
                    <span>Grand Total:</span>
                    <span>₹{parseFloat(order.grand_total).toFixed(2)}</span>
                  </div>
                </div>

                {/* Payment info and note */}
                <div className="text-center space-y-3">
                  <div>
                    <span className="bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Paid via {order.payment_method}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 space-y-0.5 leading-relaxed">
                    <p>Thank you for dining with us!</p>
                    <p>Scan QR code to validate invoice online.</p>
                  </div>

                  {/* Built-in QR Code Display */}
                  {(showQR || true) && (
                    <div className="flex justify-center pt-2">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=http://localhost:5000/api/orders/${order.id}`}
                        alt="Invoice QR Verification Code"
                        className="w-24 h-24 border-2 border-white dark:border-slate-800 rounded bg-white"
                      />
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3 no-print">
          <button
            onClick={() => setShowQR((prev) => !prev)}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all duration-200"
          >
            <QrCode className="w-4 h-4 text-brand-500" />
            <span>Toggle QR Code</span>
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-5 py-2 text-xs font-semibold rounded-xl bg-brand-500 text-white hover:bg-brand-600 transition-all duration-200 shadow-md shadow-brand-500/10 hover:shadow-brand-500/20"
          >
            <Printer className="w-4 h-4" />
            <span>Print Invoice / Save PDF</span>
          </button>
        </div>

      </div>
    </div>
  );
};

export default InvoiceModal;
