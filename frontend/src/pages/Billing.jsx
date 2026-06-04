import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import InvoiceModal from '../components/InvoiceModal';
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Receipt,
  Utensils,
  Table,
  User,
  Phone,
  Percent,
  Sparkles
} from 'lucide-react';
// Import standard browser confetti dynamically
import confetti from 'canvas-confetti';

const Billing = () => {
  // Menu data states
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Billing/Cart states
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [discount, setDiscount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');

  // Success billing states
  const [orderSuccessId, setOrderSuccessId] = useState(null);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');

  // Fetch categories and menu items
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [catRes, menuRes] = await Promise.all([
          api.get('/categories'),
          api.get('/menu')
        ]);
        if (catRes.data.success) setCategories(catRes.data.categories);
        if (menuRes.data.success) setMenuItems(menuRes.data.menuItems);
      } catch (err) {
        console.error('Failed to load menu details', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Filter menu items based on category pill and search query
  const filteredMenu = menuItems.filter(item => {
    const matchesCategory = selectedCategory === 'all' || item.category_id === parseInt(selectedCategory);
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch && item.is_available;
  });

  // Cart operations
  const addToCart = (item) => {
    const existing = cart.find(i => i.menu_item_id === item.id);
    if (existing) {
      updateQuantity(item.id, existing.quantity + 1);
    } else {
      setCart([...cart, {
        menu_item_id: item.id,
        name: item.name,
        price: parseFloat(item.price),
        quantity: 1
      }]);
    }
  };

  const updateQuantity = (id, newQty) => {
    if (newQty <= 0) {
      removeFromCart(id);
      return;
    }
    setCart(cart.map(item => 
      item.menu_item_id === id ? { ...item, quantity: newQty } : item
    ));
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.menu_item_id !== id));
  };

  // Calculations
  const getSubtotal = () => cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const getGST = () => getSubtotal() * 0.05; // 5% GST
  const getDiscount = () => parseFloat(discount) || 0;
  const getGrandTotal = () => Math.max(0, getSubtotal() + getGST() - getDiscount());

  // Handle Order submit
  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      setOrderError('Cart is empty. Please add menu items to proceed.');
      return;
    }
    if (!customerName || !customerPhone || !tableNumber) {
      setOrderError('Please fill in customer name, phone, and table number.');
      return;
    }

    try {
      setOrderError('');
      setSubmittingOrder(true);

      const orderData = {
        customer_name: customerName,
        customer_phone: customerPhone,
        table_number: parseInt(tableNumber),
        items: cart.map(item => ({
          menu_item_id: item.menu_item_id,
          quantity: item.quantity,
          price: item.price
        })),
        discount: getDiscount(),
        payment_method: paymentMethod
      };

      const response = await api.post('/orders', orderData);
      if (response.data.success) {
        // Trigger celebratory confetti fireworks!
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 }
        });

        // Set success ID to display printable invoice modal
        setOrderSuccessId(response.data.orderId);

        // Reset POS fields
        setCart([]);
        setCustomerName('');
        setCustomerPhone('');
        setTableNumber('');
        setDiscount('');
        setPaymentMethod('cash');
      }
    } catch (err) {
      console.error(err);
      setOrderError(err.response?.data?.message || 'Checkout failed. Please review values.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  return (
    <div className="p-8 h-[calc(100vh-4rem)] flex flex-col lg:flex-row gap-8 overflow-hidden animate-in fade-in duration-300">
      
      {/* LEFT SIDE: SEARCH, CATEGORIES AND MENU GRID */}
      <div className="flex-1 flex flex-col gap-6 overflow-hidden">
        
        {/* Menu Search and Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="relative w-full sm:max-w-xs">
            <Search className="w-4.5 h-4.5 text-slate-400 absolute left-4.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes, drinks..."
              className="w-full pl-11 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-brand-500 rounded-2xl text-xs focus:outline-none transition-all duration-200 shadow-sm"
            />
          </div>

          {/* Category Filter Horizontal Pills */}
          <div className="flex gap-2 overflow-x-auto w-full pb-1 sm:pb-0">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === 'all'
                  ? 'bg-brand-500 text-white shadow-sm shadow-brand-500/10'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800/80 hover:bg-slate-50'
              }`}
            >
              All Items
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-brand-500 text-white shadow-sm shadow-brand-500/10'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800/80 hover:bg-slate-50'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Items Grid Scroll Container */}
        <div className="flex-1 overflow-y-auto pr-1">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : filteredMenu.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-xs text-slate-400">
              No matching food items found.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredMenu.map(item => (
                <div
                  key={item.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover-card transition-all flex flex-col group"
                >
                  {/* Dish Thumbnail */}
                  <div className="h-36 overflow-hidden relative bg-slate-100 dark:bg-slate-800">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300">
                        <Utensils className="w-8 h-8" />
                      </div>
                    )}
                    <span className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                      {item.category_name}
                    </span>
                  </div>

                  {/* Dish details */}
                  <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-slate-800 dark:text-white truncate">{item.name}</h4>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 line-clamp-2 leading-relaxed">{item.description || 'No ingredients listed'}</p>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-slate-900 dark:text-white">₹{parseFloat(item.price).toFixed(2)}</span>
                      <button
                        onClick={() => addToCart(item)}
                        className="flex items-center gap-1 bg-brand-500 hover:bg-brand-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-xl shadow-md shadow-brand-500/10 hover:shadow-brand-500/20 transition-all duration-200"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* RIGHT SIDE: CUSTOMER INFO, ORDER CART & CHECKOUT PANEL */}
      <div className="w-full lg:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col h-full overflow-hidden transition-colors duration-200">
        
        {/* Cart Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-4.5 h-4.5 text-brand-500" />
            <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Active Billing Cart</h3>
          </div>
          <span className="bg-brand-50 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
            {cart.reduce((sum, i) => sum + i.quantity, 0)} Items
          </span>
        </div>

        {/* Scrollable Cart List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 py-12 gap-2">
              <ShoppingCart className="w-8 h-8 opacity-40 text-brand-500" />
              <p className="text-xs">Cart is currently empty.</p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {cart.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-100 dark:border-slate-800"
                >
                  <div className="flex-1 min-w-0">
                    <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{item.name}</h5>
                    <span className="text-[10px] font-bold text-slate-400">₹{item.price.toFixed(2)} each</span>
                  </div>

                  {/* Quantity controls */}
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => updateQuantity(item.menu_item_id, item.quantity - 1)}
                      className="p-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 shadow-sm"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.menu_item_id, item.quantity + 1)}
                      className="p-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => removeFromCart(item.menu_item_id)}
                      className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Customer fields, payment and Checkout calculations */}
        <form onSubmit={handleCheckout} className="border-t border-slate-200 dark:border-slate-800 p-6 space-y-4 bg-slate-50/50 dark:bg-slate-900/60">
          
          {/* Customer Metadata Fields */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="space-y-1 col-span-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Customer Name</label>
              <div className="relative">
                <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Rahul Sharma"
                  className="w-full pl-8.5 pr-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-500 rounded-xl focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Customer Phone</label>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full pl-8.5 pr-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-500 rounded-xl focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Table Number</label>
              <div className="relative">
                <Table className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  required
                  min="1"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="4"
                  className="w-full pl-8.5 pr-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-500 rounded-xl focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Flat Discount (₹)</label>
              <div className="relative">
                <Percent className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min="0"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  placeholder="50"
                  className="w-full pl-8.5 pr-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-500 rounded-xl focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Pay Mode</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-500 rounded-xl focus:outline-none"
              >
                <option value="cash">Cash</option>
                <option value="upi">UPI / QR</option>
                <option value="card">Card</option>
              </select>
            </div>
          </div>

          {/* Checkout pricing calculations */}
          <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/60 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Subtotal:</span>
              <span className="font-semibold">₹{getSubtotal().toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">GST (5%):</span>
              <span className="font-semibold">₹{getGST().toFixed(2)}</span>
            </div>
            {getDiscount() > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>Discount:</span>
                <span className="font-semibold">-₹{getDiscount().toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-extrabold text-slate-800 dark:text-white border-t border-slate-100 dark:border-slate-700 pt-2">
              <span>Grand Total:</span>
              <span>₹{getGrandTotal().toFixed(2)}</span>
            </div>
          </div>

          {orderError && (
            <p className="text-[10px] font-semibold text-red-500 text-center">{orderError}</p>
          )}

          {/* Settle Invoice Submit Trigger */}
          <button
            type="submit"
            disabled={submittingOrder}
            className="w-full flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 text-white font-bold py-3 rounded-2xl text-xs transition-all duration-200 disabled:opacity-60 shadow-lg shadow-brand-500/10 hover:shadow-brand-500/20"
          >
            {submittingOrder ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <Receipt className="w-4 h-4" />
                <span>Settle Invoice (Generate Bill)</span>
              </>
            )}
          </button>
        </form>

      </div>

      {/* Printable Invoice Modal view after settles */}
      {orderSuccessId && (
        <InvoiceModal
          orderId={orderSuccessId}
          onClose={() => setOrderSuccessId(null)}
        />
      )}

    </div>
  );
};

export default Billing;
