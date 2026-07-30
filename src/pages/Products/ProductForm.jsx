import React, { useEffect, useState } from 'react';
import Modal from '../../components/Modal.jsx';
import { productsApi } from '../../api/products';
import { subcategoriesApi } from '../../api/subcategories';
import { useToast } from '../../context/ToastContext.jsx';

const STATUS_OPTIONS = ['active', 'inactive', 'discontinued'];

const emptyForm = {
  categoryId: '',
  subcategoryId: '',
  name: '',
  description: '',
  sku: '',
  price: '',
  discountPrice: '',
  quantity: '0',
  color: '',
  material: '',
  pattern: '',
  length: '',
  image1: '',
  image2: '',
  image3: '',
  image4: '',
  isNew: false,
  status: 'active'
};

export default function ProductForm({ product, categories, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(emptyForm);
  const [subcategories, setSubcategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const isEdit = !!product;

  useEffect(() => {
    if (product) {
      setForm({
        categoryId: product.categoryId ?? '',
        subcategoryId: product.subcategoryId ?? '',
        name: product.name ?? '',
        description: product.description ?? '',
        sku: product.sku ?? '',
        price: product.price ?? '',
        discountPrice: product.discountPrice ?? '',
        quantity: product.quantity ?? 0,
        color: product.color ?? '',
        material: product.material ?? '',
        pattern: product.pattern ?? '',
        length: product.length ?? '',
        image1: product.image1 ?? '',
        image2: product.image2 ?? '',
        image3: product.image3 ?? '',
        image4: product.image4 ?? '',
        isNew: !!product.isNew,
        status: product.status ?? 'active'
      });
    }
  }, [product]);

  useEffect(() => {
    if (!form.categoryId) {
      setSubcategories([]);
      return;
    }
    let cancelled = false;
    subcategoriesApi.byCategory(form.categoryId).then((res) => {
      if (!cancelled) setSubcategories(res.data || []);
    }).catch(() => !cancelled && setSubcategories([]));
    return () => { cancelled = true; };
  }, [form.categoryId]);

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    const e = {};
    if (!form.categoryId) e.categoryId = 'Choose a category';
    if (!form.name.trim()) e.name = 'Product name is required';
    if (!form.sku.trim()) e.sku = 'SKU is required';
    if (!form.price || Number(form.price) <= 0) e.price = 'Enter a valid price';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        ...form,
        categoryId: Number(form.categoryId),
        subcategoryId: form.subcategoryId ? Number(form.subcategoryId) : null,
        price: Number(form.price),
        discountPrice: form.discountPrice ? Number(form.discountPrice) : null,
        quantity: Number(form.quantity || 0)
      };
      if (isEdit) {
        await productsApi.update(product.id, payload);
        toast.success('Product updated');
      } else {
        await productsApi.create(payload);
        toast.success('Product created');
      }
      onSaved();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={isEdit ? 'Edit product' : 'Add product'} onClose={onClose} width="680px">
      <form onSubmit={handleSubmit}>
        <div className="field-row">
          <div className={`field${errors.categoryId ? ' has-error' : ''}`}>
            <label>Category</label>
            <select value={form.categoryId} onChange={(e) => update('categoryId', e.target.value)}>
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {errors.categoryId && <span className="field-error">{errors.categoryId}</span>}
          </div>
          <div className="field">
            <label>Subcategory <span className="hint">(optional)</span></label>
            <select value={form.subcategoryId} onChange={(e) => update('subcategoryId', e.target.value)} disabled={!form.categoryId}>
              <option value="">None</option>
              {subcategories.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className={`field${errors.name ? ' has-error' : ''}`}>
          <label>Product name</label>
          <input value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="e.g. Kanjivaram Silk Saree — Emerald" />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="field">
          <label>Description</label>
          <textarea value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="Weave, occasion, care notes…" />
        </div>

        <div className="field-row-3">
          <div className={`field${errors.sku ? ' has-error' : ''}`}>
            <label>SKU</label>
            <input value={form.sku} onChange={(e) => update('sku', e.target.value)} placeholder="SAR-0001" />
            {errors.sku && <span className="field-error">{errors.sku}</span>}
          </div>
          <div className={`field${errors.price ? ' has-error' : ''}`}>
            <label>Price (₹)</label>
            <input type="number" min="0" step="0.01" value={form.price} onChange={(e) => update('price', e.target.value)} />
            {errors.price && <span className="field-error">{errors.price}</span>}
          </div>
          <div className="field">
            <label>Discount price (₹)</label>
            <input type="number" min="0" step="0.01" value={form.discountPrice} onChange={(e) => update('discountPrice', e.target.value)} />
          </div>
        </div>

        <div className="field-row-3">
          <div className="field">
            <label>Quantity in stock</label>
            <input type="number" min="0" value={form.quantity} onChange={(e) => update('quantity', e.target.value)} />
          </div>
          <div className="field">
            <label>Color</label>
            <input value={form.color} onChange={(e) => update('color', e.target.value)} placeholder="Emerald green" />
          </div>
          <div className="field">
            <label>Material</label>
            <input value={form.material} onChange={(e) => update('material', e.target.value)} placeholder="Kanjivaram silk" />
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label>Pattern</label>
            <input value={form.pattern} onChange={(e) => update('pattern', e.target.value)} placeholder="Zari border" />
          </div>
          <div className="field">
            <label>Length</label>
            <input value={form.length} onChange={(e) => update('length', e.target.value)} placeholder="6.3 m with blouse piece" />
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label>Image URL 1</label>
            <input value={form.image1} onChange={(e) => update('image1', e.target.value)} placeholder="https://…" />
          </div>
          <div className="field">
            <label>Image URL 2</label>
            <input value={form.image2} onChange={(e) => update('image2', e.target.value)} placeholder="https://…" />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label>Image URL 3</label>
            <input value={form.image3} onChange={(e) => update('image3', e.target.value)} placeholder="https://…" />
          </div>
          <div className="field">
            <label>Image URL 4</label>
            <input value={form.image4} onChange={(e) => update('image4', e.target.value)} placeholder="https://…" />
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label>Status</label>
            <select value={form.status} onChange={(e) => update('status', e.target.value)}>
              {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="field" style={{ justifyContent: 'flex-end' }}>
            <div className="checkbox-row">
              <input
                id="isNew"
                type="checkbox"
                checked={form.isNew}
                onChange={(e) => update('isNew', e.target.checked)}
              />
              <label htmlFor="isNew" style={{ marginBottom: 0 }}>Mark as new arrival</label>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-outline" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="btn btn-gold" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create product'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
