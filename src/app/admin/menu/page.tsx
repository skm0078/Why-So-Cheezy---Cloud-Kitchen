'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import type { Category, MenuItem } from '@/lib/types';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Pencil, Trash2, X, Check, Eye, EyeOff, UtensilsCrossed, Store } from 'lucide-react';

export default function AdminMenuPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showAddItem, setShowAddItem] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: '', description: '', price: '', category_id: '' });
  const [newCategory, setNewCategory] = useState('');
  const [newItem, setNewItem] = useState({
    name: '',
    description: '',
    price: '',
    category_id: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const [catRes, itemRes] = await Promise.all([
      supabase.from('categories').select('*').order('display_order'),
      supabase.from('menu_items').select('*').order('name'),
    ]);
    if (catRes.data) setCategories(catRes.data);
    if (itemRes.data) setMenuItems(itemRes.data);
    setLoading(false);
  }

  async function addCategory() {
    if (!newCategory.trim()) return;
    const slug = newCategory.toLowerCase().replace(/\s+/g, '-');
    await supabase.from('categories').insert({ name: newCategory, slug });
    setNewCategory('');
    setShowAddCategory(false);
    loadData();
  }

  async function deleteCategory(id: string) {
    if (!confirm('Delete this category and all its items?')) return;
    await supabase.from('categories').delete().eq('id', id);
    loadData();
  }

  async function addItem() {
    if (!newItem.name || !newItem.price || !newItem.category_id) return;
    await supabase.from('menu_items').insert({
      name: newItem.name,
      description: newItem.description || null,
      price: parseFloat(newItem.price),
      category_id: newItem.category_id,
      is_available: true,
    });
    setNewItem({ name: '', description: '', price: '', category_id: '' });
    setShowAddItem(false);
    loadData();
  }

  async function toggleAvailability(item: MenuItem) {
    await supabase
      .from('menu_items')
      .update({ is_available: !item.is_available })
      .eq('id', item.id);
    loadData();
  }

  async function updateItem(itemId: string) {
    await supabase
      .from('menu_items')
      .update({
        name: editForm.name,
        description: editForm.description || null,
        price: parseFloat(editForm.price),
        category_id: editForm.category_id,
      })
      .eq('id', itemId);
    setEditingItemId(null);
    loadData();
  }

  async function deleteItem(id: string) {
    if (!confirm('Delete this item?')) return;
    await supabase.from('menu_items').delete().eq('id', id);
    loadData();
  }

  function startEdit(item: MenuItem) {
    setEditingItemId(item.id);
    setEditForm({
      name: item.name,
      description: item.description || '',
      price: item.price.toString(),
      category_id: item.category_id,
    });
  }

  if (loading) {
    return (
      <div className="animate-fadeIn">
        <div className="flex items-center gap-3 mb-8">
          <Skeleton className="h-10 w-10 rounded-2xl" />
          <div>
            <Skeleton className="h-7 w-48 mb-1" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card-static p-4">
              <Skeleton className="h-6 w-32 mb-3" />
              <Skeleton className="h-12 w-full mb-2" />
              <Skeleton className="h-12 w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center gap-3 mb-8">
        <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg shadow-brand-600/20">
          <UtensilsCrossed className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Menu Management</h1>
          <p className="text-sm text-gray-500">Add, edit, and manage your menu items</p>
        </div>
      </div>

      {/* Add Category */}
      {showAddCategory && (
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 flex items-center gap-3">
          <Input
            placeholder="Category name"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addCategory()}
            className="flex-1"
          />
          <Button size="sm" onClick={addCategory}><Check className="h-4 w-4" /></Button>
          <Button size="sm" variant="ghost" onClick={() => setShowAddCategory(false)}><X className="h-4 w-4" /></Button>
        </div>
      )}

      {/* Add Item */}
      {showAddItem && (
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Input
              placeholder="Item name"
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
            />
            <Input
              placeholder="Price (₹)"
              type="number"
              value={newItem.price}
              onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
            />
          </div>
          <input
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            placeholder="Description (optional)"
            value={newItem.description}
            onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
          />
          <select
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            value={newItem.category_id}
            onChange={(e) => setNewItem({ ...newItem, category_id: e.target.value })}
          >
            <option value="">Select category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
          <div className="flex gap-2">
            <Button size="sm" onClick={addItem}>Add Item</Button>
            <Button size="sm" variant="ghost" onClick={() => setShowAddItem(false)}>Cancel</Button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {categories.length === 0 && (
        <div className="card-static p-12 text-center animate-fadeIn mb-6">
          <div className="food-placeholder w-20 h-20 mx-auto mb-5 bg-gradient-to-br from-gray-200 to-gray-300">
            <Store className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-1">Your menu is empty</h3>
          <p className="text-gray-500 mb-6 max-w-sm mx-auto">
            Add your first category and menu items to get started.
          </p>
          <div className="flex justify-center gap-3">
            <Button onClick={() => setShowAddCategory(true)}>
              <Plus className="h-4 w-4" /> Add Category
            </Button>
          </div>
        </div>
      )}

      {/* Categories & Items */}
      <div className="space-y-6">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-white rounded-xl border border-gray-200">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900">{cat.name}</h3>
              <button
                onClick={() => deleteCategory(cat.id)}
                className="text-gray-400 hover:text-red-500 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="divide-y divide-gray-100">
              {menuItems
                .filter((item) => item.category_id === cat.id)
                .map((item) => (
                  <div key={item.id} className="px-4 py-3">
                    {editingItemId === item.id ? (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <Input
                            value={editForm.name}
                            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                            size={1}
                          />
                          <Input
                            value={editForm.price}
                            onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                            type="number"
                            size={1}
                          />
                        </div>
                        <input
                          className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
                          value={editForm.description}
                          onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                          placeholder="Description"
                        />
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => updateItem(item.id)}><Check className="h-4 w-4" /></Button>
                          <Button size="sm" variant="ghost" onClick={() => setEditingItemId(null)}><X className="h-4 w-4" /></Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`font-medium ${!item.is_available ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                              {item.name}
                            </span>
                            <span className="text-sm text-orange-600 font-semibold">{formatPrice(item.price)}</span>
                          </div>
                          {item.description && (
                            <p className="text-sm text-gray-500 truncate">{item.description}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 ml-3">
                          <button
                            onClick={() => toggleAvailability(item)}
                            className={`p-1.5 rounded-lg transition-colors ${
                              item.is_available
                                ? 'text-green-600 hover:bg-green-50'
                                : 'text-gray-400 hover:bg-gray-100'
                            }`}
                            title={item.is_available ? 'Mark unavailable' : 'Mark available'}
                          >
                            {item.is_available ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                          </button>
                          <button
                            onClick={() => startEdit(item)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => deleteItem(item.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              {menuItems.filter((item) => item.category_id === cat.id).length === 0 && (
                <p className="px-4 py-3 text-sm text-gray-400">No items in this category</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
