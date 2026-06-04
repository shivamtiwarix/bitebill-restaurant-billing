import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import {
  Plus,
  Edit2,
  Trash2,
  ListCollapse,
  Utensils,
  Save,
  X,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';

const MenuManagement = () => {
  const [activeTab, setActiveTab] = useState('items'); // 'items' or 'categories'
  
  // Data lists
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // Forms - Menu Item
  const [itemForm, setItemForm] = useState({
    id: null,
    name: '',
    description: '',
    price: '',
    category_id: '',
    image_url: '',
    is_available: true
  });
  const [isEditingItem, setIsEditingItem] = useState(false);

  // Forms - Category
  const [catForm, setCatForm] = useState({
    id: null,
    name: '',
    description: ''
  });
  const [isEditingCat, setIsEditingCat] = useState(false);

  // Refresh helper
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const [menuRes, catRes] = await Promise.all([
        api.get('/menu'),
        api.get('/categories')
      ]);
      if (menuRes.data.success) setItems(menuRes.data.menuItems);
      if (catRes.data.success) setCategories(catRes.data.categories);
    } catch (err) {
      showToast('Failed to fetch menu database details.', 'error');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Menu item Form submissions
  const handleItemSubmit = async (e) => {
    e.preventDefault();
    if (!itemForm.name || !itemForm.price || !itemForm.category_id) {
      showToast('Please fill in Name, Price, and Category.', 'error');
      return;
    }

    try {
      const payload = {
        ...itemForm,
        price: parseFloat(itemForm.price),
        category_id: parseInt(itemForm.category_id),
        is_available: itemForm.is_available ? 1 : 0
      };

      if (isEditingItem) {
        await api.put(`/menu/${itemForm.id}`, payload);
        showToast('Menu item updated successfully.');
      } else {
        await api.post('/menu', payload);
        showToast('New menu item added successfully.');
      }

      // Reset
      resetItemForm();
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error processing menu item request.', 'error');
    }
  };

  const editItemTrigger = (item) => {
    setItemForm({
      id: item.id,
      name: item.name,
      description: item.description || '',
      price: item.price,
      category_id: item.category_id,
      image_url: item.image_url || '',
      is_available: !!item.is_available
    });
    setIsEditingItem(true);
  };

  const deleteItemTrigger = async (id) => {
    if (!window.confirm('Are you sure you want to delete this menu item?')) return;
    try {
      await api.delete(`/menu/${id}`);
      showToast('Menu item deleted successfully.');
      fetchData();
    } catch (err) {
      showToast('Failed to delete item.', 'error');
    }
  };

  const toggleAvailability = async (item) => {
    try {
      const updatedStatus = !item.is_available;
      await api.put(`/menu/${item.id}`, {
        name: item.name,
        price: item.price,
        category_id: item.category_id,
        description: item.description,
        image_url: item.image_url,
        is_available: updatedStatus
      });
      showToast(`${item.name} availability updated.`);
      fetchData();
    } catch (err) {
      showToast('Failed to update availability status.', 'error');
    }
  };

  const resetItemForm = () => {
    setItemForm({
      id: null,
      name: '',
      description: '',
      price: '',
      category_id: '',
      image_url: '',
      is_available: true
    });
    setIsEditingItem(false);
  };


  // Category Form submissions
  const handleCatSubmit = async (e) => {
    e.preventDefault();
    if (!catForm.name) {
      showToast('Category name is required.', 'error');
      return;
    }

    try {
      if (isEditingCat) {
        await api.put(`/categories/${catForm.id}`, catForm);
        showToast('Category details updated successfully.');
      } else {
        await api.post('/categories', catForm);
        showToast('New food category created successfully.');
      }

      resetCatForm();
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error processing category request.', 'error');
    }
  };

  const editCatTrigger = (cat) => {
    setCatForm({
      id: cat.id,
      name: cat.name,
      description: cat.description || ''
    });
    setIsEditingCat(true);
  };

  const deleteCatTrigger = async (id) => {
    if (!window.confirm('Deleting this category will orphan its menu items. Continue?')) return;
    try {
      await api.delete(`/categories/${id}`);
      showToast('Category deleted successfully.');
      fetchData();
    } catch (err) {
      showToast('Failed to delete category.', 'error');
    }
  };

  const resetCatForm = () => {
    setCatForm({ id: null, name: '', description: '' });
    setIsEditingCat(false);
  };

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-300 relative">
      
      {/* Toast Alert Card */}
      {toast.show && (
        <div
          className={`fixed bottom-6 right-6 z-50 p-4 rounded-2xl flex items-center gap-2.5 text-xs font-semibold shadow-2xl border ${
            toast.type === 'error'
              ? 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400 border-red-200 dark:border-red-900/50'
              : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50'
          }`}
        >
          {toast.type === 'error' ? <XCircle className="w-4.5 h-4.5" /> : <CheckCircle className="w-4.5 h-4.5" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Tabs selectors and Title */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">Menu Management</h2>
          <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">Add, edit, or remove food items and custom cuisines categories</p>
        </div>

        {/* Tab triggers */}
        <div className="flex bg-slate-100 dark:bg-slate-800/40 p-1.5 rounded-2xl border border-slate-200/60 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('items')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'items'
                ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <Utensils className="w-4 h-4 text-brand-500" />
            <span>Food Items ({items.length})</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('categories');
              resetItemForm(); // Clear sibling form
            }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'categories'
                ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <ListCollapse className="w-4 h-4 text-brand-500" />
            <span>Categories ({categories.length})</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-24">
          <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : activeTab === 'items' ? (
        
        // =======================================
        // FOOD ITEMS TAB CONTENT
        // =======================================
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* List of items (Col span 2) */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Cuisines List</h3>
            
            {items.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-10">No items available in the menu. Create one using the form on the right.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-100 dark:border-slate-800 uppercase font-bold tracking-wider">
                      <th className="pb-3 pl-4">Dish</th>
                      <th className="pb-3">Category</th>
                      <th className="pb-3">Price</th>
                      <th className="pb-3 text-center">Status</th>
                      <th className="pb-3 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                    {items.map(item => (
                      <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                        <td className="py-3.5 pl-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&q=80'}
                              alt={item.name}
                              className="w-10 h-10 rounded-xl object-cover bg-slate-100"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&q=80';
                              }}
                            />
                            <div>
                              <p className="font-bold text-slate-800 dark:text-slate-200">{item.name}</p>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-normal line-clamp-1 max-w-[180px]">{item.description || 'No ingredients listed'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5">
                          <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                            {item.category_name || 'Unassigned'}
                          </span>
                        </td>
                        <td className="py-3.5 font-extrabold text-slate-900 dark:text-white">₹{parseFloat(item.price).toFixed(2)}</td>
                        <td className="py-3.5 text-center">
                          <button
                            onClick={() => toggleAvailability(item)}
                            className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase transition-all ${
                              item.is_available
                                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400'
                                : 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400'
                            }`}
                          >
                            {item.is_available ? 'Available' : 'Sold Out'}
                          </button>
                        </td>
                        <td className="py-3.5 text-center space-x-1">
                          <button
                            onClick={() => editItemTrigger(item)}
                            className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-brand-500 hover:border-brand-200 dark:hover:text-brand-400 transition-colors inline-flex"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteItemTrigger(item.id)}
                            className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-red-500 hover:border-red-200 dark:hover:text-red-400 transition-colors inline-flex"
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

          {/* Create / Edit Form panel */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-5">
            <div>
              <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">{isEditingItem ? 'Modify Item' : 'New Menu Cuisine'}</h3>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">{isEditingItem ? 'Change pricing, details or availability' : 'Add a fresh dish to the POS list'}</p>
            </div>

            <form onSubmit={handleItemSubmit} className="space-y-4 text-xs font-medium">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Dish Name *</label>
                <input
                  type="text"
                  required
                  value={itemForm.name}
                  onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                  placeholder="Butter Chicken"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-500 rounded-xl focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Category Selection *</label>
                <select
                  required
                  value={itemForm.category_id}
                  onChange={(e) => setItemForm({ ...itemForm, category_id: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-500 rounded-xl focus:outline-none"
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Pricing * (INR ₹)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  min="0"
                  value={itemForm.price}
                  onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                  placeholder="380.00"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-500 rounded-xl focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Image Thumbnail URL</label>
                <input
                  type="url"
                  value={itemForm.image_url}
                  onChange={(e) => setItemForm({ ...itemForm, image_url: e.target.value })}
                  placeholder="https://unsplash.com/..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-500 rounded-xl focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Ingredients / Description</label>
                <textarea
                  value={itemForm.description}
                  onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                  placeholder="Tender chicken tikka simmered in creamy butter sauce..."
                  rows="3"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-500 rounded-xl focus:outline-none"
                ></textarea>
              </div>

              <div className="flex items-center gap-2 py-1">
                <input
                  type="checkbox"
                  id="avail"
                  checked={itemForm.is_available}
                  onChange={(e) => setItemForm({ ...itemForm, is_available: e.target.checked })}
                  className="w-4 h-4 accent-brand-500 rounded"
                />
                <label htmlFor="avail" className="text-xs text-slate-600 dark:text-slate-300 font-semibold select-none cursor-pointer">Cuisine is available for orders</label>
              </div>

              {/* Form buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-1.5 bg-brand-500 hover:bg-brand-600 text-white font-bold py-2.5 rounded-xl shadow-md transition-all shadow-brand-500/10 hover:shadow-brand-500/20"
                >
                  <Save className="w-4 h-4" />
                  <span>{isEditingItem ? 'Update Dish' : 'Save Cuisine'}</span>
                </button>
                {isEditingItem && (
                  <button
                    type="button"
                    onClick={resetItemForm}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 hover:text-slate-800 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </form>
          </div>

        </div>
      ) : (
        
        // =======================================
        // CATEGORIES TAB CONTENT
        // =======================================
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* List of categories (Col span 2) */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Cuisine Categories</h3>
            
            {categories.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-10">No food categories created. Add one using the form on the right.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-100 dark:border-slate-800 uppercase font-bold tracking-wider">
                      <th className="pb-3 pl-4">Category Name</th>
                      <th className="pb-3">Description</th>
                      <th className="pb-3 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                    {categories.map(cat => (
                      <tr key={cat.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                        <td className="py-3.5 pl-4 font-bold text-slate-800 dark:text-slate-200 uppercase">{cat.name}</td>
                        <td className="py-3.5 text-slate-400 dark:text-slate-500 font-normal leading-relaxed">{cat.description || 'No description listed'}</td>
                        <td className="py-3.5 text-center space-x-1">
                          <button
                            onClick={() => editCatTrigger(cat)}
                            className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-brand-500 hover:border-brand-200 dark:hover:text-brand-400 transition-colors inline-flex"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteCatTrigger(cat.id)}
                            className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-red-500 hover:border-red-200 dark:hover:text-red-400 transition-colors inline-flex"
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

          {/* Category Creation Form */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-5">
            <div>
              <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">{isEditingCat ? 'Modify Category' : 'New Food Category'}</h3>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">{isEditingCat ? 'Update food group title and description' : 'Segment food items by adding group titles'}</p>
            </div>

            <form onSubmit={handleCatSubmit} className="space-y-4 text-xs font-medium">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Category Title *</label>
                <input
                  type="text"
                  required
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  placeholder="Main Course"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-500 rounded-xl focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Short Description</label>
                <textarea
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  placeholder="Appetizing cuisines served as primary dishes..."
                  rows="4"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-500 rounded-xl focus:outline-none"
                ></textarea>
              </div>

              {/* Form buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-1.5 bg-brand-500 hover:bg-brand-600 text-white font-bold py-2.5 rounded-xl shadow-md transition-all shadow-brand-500/10 hover:shadow-brand-500/20"
                >
                  <Save className="w-4 h-4" />
                  <span>{isEditingCat ? 'Update Category' : 'Save Category'}</span>
                </button>
                {isEditingCat && (
                  <button
                    type="button"
                    onClick={resetCatForm}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 hover:text-slate-800 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </form>
          </div>

        </div>
      )}

    </div>
  );
};

export default MenuManagement;
