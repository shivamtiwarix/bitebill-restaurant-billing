import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import {
  CalendarDays,
  User,
  Phone,
  Clock,
  Users,
  CheckCircle,
  XCircle,
  Trash2,
  Table,
  Plus,
  Save
} from 'lucide-react';

const TableBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Booking Form State
  const [bookingForm, setBookingForm] = useState({
    table_number: '',
    customer_name: '',
    customer_phone: '',
    booking_date: '',
    booking_time: '',
    guests_count: ''
  });

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/bookings');
      if (response.data.success) {
        setBookings(response.data.bookings);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const payload = {
        ...bookingForm,
        table_number: parseInt(bookingForm.table_number),
        guests_count: parseInt(bookingForm.guests_count)
      };

      const response = await api.post('/bookings', payload);
      if (response.data.success) {
        setSuccessMsg(response.data.message);
        
        // Reset form
        setBookingForm({
          table_number: '',
          customer_name: '',
          customer_phone: '',
          booking_date: '',
          booking_time: '',
          guests_count: ''
        });

        fetchBookings();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to complete table reservation.');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const response = await api.put(`/bookings/${id}`, { status });
      if (response.data.success) {
        setSuccessMsg(response.data.message);
        fetchBookings();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteBooking = async (id) => {
    if (!window.confirm('Are you sure you want to remove this booking?')) return;
    try {
      const response = await api.delete(`/bookings/${id}`);
      if (response.data.success) {
        setSuccessMsg(response.data.message);
        fetchBookings();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-300">
      
      {/* Title */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">Table Reservations</h2>
          <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 font-sans">Book tables for VIP dining guests and log restaurant floor occupancies</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Bookings List (Col span 2) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 space-y-4">
          <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Floor Reservations Log</h3>
          
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : bookings.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-10">No active table reservations. Create one using the form on the right.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-100 dark:border-slate-800 uppercase font-bold tracking-wider">
                    <th className="pb-3 pl-4">Table</th>
                    <th className="pb-3">Guest Details</th>
                    <th className="pb-3">Booking Date</th>
                    <th className="pb-3">Time Slot</th>
                    <th className="pb-3 text-center">Heads</th>
                    <th className="pb-3 text-center">Status</th>
                    <th className="pb-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                  {bookings.map((book) => (
                    <tr key={book.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                      <td className="py-4 pl-4 font-bold text-slate-800 dark:text-slate-200">Table {book.table_number}</td>
                      <td className="py-4">
                        <div>
                          <p className="font-bold text-slate-800 dark:text-slate-200">{book.customer_name}</p>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">{book.customer_phone}</p>
                        </div>
                      </td>
                      <td className="py-4 text-slate-500">{new Date(book.booking_date).toLocaleDateString()}</td>
                      <td className="py-4 font-mono text-slate-500">{book.booking_time}</td>
                      <td className="py-4 text-center font-bold text-slate-700 dark:text-slate-300">{book.guests_count} Guests</td>
                      <td className="py-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                          book.status === 'booked'
                            ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400'
                            : book.status === 'completed'
                            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                        }`}>
                          {book.status}
                        </span>
                      </td>
                      <td className="py-4 text-center space-x-1.5">
                        {book.status === 'booked' && (
                          <>
                            <button
                              onClick={() => updateStatus(book.id, 'completed')}
                              className="p-1 rounded bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50 hover:bg-emerald-100 transition-colors inline-flex"
                              title="Mark Arrived"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => updateStatus(book.id, 'cancelled')}
                              className="p-1 rounded bg-slate-50 text-slate-500 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 transition-colors inline-flex"
                              title="Mark Cancelled"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => deleteBooking(book.id)}
                          className="p-1 rounded bg-red-50 text-red-500 dark:bg-red-950/20 hover:bg-red-100 transition-colors inline-flex border border-red-200 dark:border-red-900/40"
                          title="Remove Booking"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Create Booking Form panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-5">
          <div>
            <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Reserve a Table</h3>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">Generate a VIP reservation ticket instantly</p>
          </div>

          {successMsg && (
            <p className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50 p-2.5 rounded-xl text-center text-[10px] font-bold">{successMsg}</p>
          )}
          {errorMsg && (
            <p className="bg-red-50 dark:bg-red-950/30 text-red-500 dark:text-red-400 border border-red-100 dark:border-red-900/50 p-2.5 rounded-xl text-center text-[10px] font-bold">{errorMsg}</p>
          )}

          <form onSubmit={handleBookingSubmit} className="space-y-4 text-xs font-medium">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Guest Name *</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={bookingForm.customer_name}
                  onChange={(e) => setBookingForm({ ...bookingForm, customer_name: e.target.value })}
                  placeholder="Rahul Sharma"
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-500 rounded-xl focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Guest Mobile *</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={bookingForm.customer_phone}
                  onChange={(e) => setBookingForm({ ...bookingForm, customer_phone: e.target.value })}
                  placeholder="9876543210"
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-500 rounded-xl focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Table # *</label>
                <div className="relative">
                  <Table className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    required
                    min="1"
                    value={bookingForm.table_number}
                    onChange={(e) => setBookingForm({ ...bookingForm, table_number: e.target.value })}
                    placeholder="3"
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-500 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Heads count *</label>
                <div className="relative">
                  <Users className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    required
                    min="1"
                    value={bookingForm.guests_count}
                    onChange={(e) => setBookingForm({ ...bookingForm, guests_count: e.target.value })}
                    placeholder="4"
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-500 rounded-xl focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Booking Date *</label>
                <div className="relative">
                  <input
                    type="date"
                    required
                    value={bookingForm.booking_date}
                    onChange={(e) => setBookingForm({ ...bookingForm, booking_date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-500 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Time Slot *</label>
                <div className="relative">
                  <input
                    type="time"
                    required
                    value={bookingForm.booking_time}
                    onChange={(e) => setBookingForm({ ...bookingForm, booking_time: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-500 rounded-xl focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-1.5 bg-brand-500 hover:bg-brand-600 text-white font-bold py-2.5 rounded-xl shadow-md transition-all shadow-brand-500/10 hover:shadow-brand-500/20"
            >
              <Save className="w-4 h-4" />
              <span>Settle Reservation</span>
            </button>
          </form>
        </div>

      </div>

    </div>
  );
};

export default TableBookings;
