import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import Topbar from '../../components/Topbar.jsx';
import Badge from '../../components/Badge.jsx';
import Pagination from '../../components/Pagination.jsx';
import ImageThumb from '../../components/ImageThumb.jsx';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import { Loader, EmptyState } from '../../components/Loader.jsx';
import ProductForm from './ProductForm.jsx';
import { productsApi } from '../../api/products';
import { categoriesApi } from '../../api/categories';
import { useToast } from '../../context/ToastContext.jsx';
import { formatCurrency } from '../../utils/format';
import { IconPlus, IconEdit, IconTrash, IconBox } from '../../components/icons.jsx';

export default function ProductsList() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState('');
  const lowStockOnly = searchParams.get('stock') === 'low';

  const [editingProduct, setEditingProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (categoryId) params.categoryId = categoryId;
      if (status) params.status = status;
      const res = await productsApi.list(params);
      setRows(res.data);
      setPagination(res.pagination);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, categoryId, status]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    categoriesApi.list({ limit: 200 }).then((res) => setCategories(res.data)).catch(() => {});
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = rows
    .filter((p) => !lowStockOnly || p.quantity <= 5)
    .filter((p) => !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase()));

  const openCreate = () => { setEditingProduct(null); setShowForm(true); };
  const openEdit = (p) => { setEditingProduct(p); setShowForm(true); };

  const handleSaved = () => { setShowForm(false); load(); };

  const handleDelete = async () => {
    await productsApi.remove(deleting.id).then(() => {
      toast.success('Product deleted');
      load();
    }).catch((err) => toast.error(err.message));
  };

  return (
    <>
      <Topbar
        eyebrow="Catalogue"
        title="Products"
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name or SKU…"
      />
      <div className="page">
        <div className="page-header">
          <div>
            <h2>All products</h2>
            <p>{pagination?.total ?? 0} products in your catalogue{lowStockOnly ? ' · showing low stock only' : ''}</p>
          </div>
          <div className="page-header-actions">
            <button className="btn btn-gold" onClick={openCreate}>
              <IconPlus /> Add product
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <div className="table-toolbar">
            <div className="table-toolbar-filters">
              <select className="filter-select" value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPage(1); }}>
                <option value="">All categories</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <select className="filter-select" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
                <option value="">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="discontinued">Discontinued</option>
              </select>
              {lowStockOnly && (
                <button className="btn btn-ghost btn-sm" onClick={() => setSearchParams({})}>Clear low-stock filter</button>
              )}
            </div>
          </div>

          {loading ? (
            <Loader />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={IconBox}
              title="No products found"
              message="Try adjusting your filters, or add your first product."
              action={<button className="btn btn-gold btn-sm" onClick={openCreate}><IconPlus /> Add product</button>}
            />
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="row-thumb">
                          <ImageThumb src={p.image1} alt={p.name} />
                          <div>
                            <div className="cell-primary">{p.name}</div>
                            <div className="cell-muted" style={{ fontSize: 12 }}>
                              {p.color || '—'} {p.isNew && <span className="badge badge-gold" style={{ marginLeft: 6 }}>New</span>}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="cell-mono">{p.sku}</td>
                      <td className="cell-muted">{p.Category?.name || '—'}</td>
                      <td className="cell-primary">
                        {formatCurrency(p.discountPrice || p.price)}
                        {p.discountPrice && (
                          <div className="cell-muted" style={{ fontSize: 11.5, textDecoration: 'line-through' }}>
                            {formatCurrency(p.price)}
                          </div>
                        )}
                      </td>
                      <td className={p.quantity <= 5 ? 'cell-primary' : 'cell-muted'} style={p.quantity <= 5 ? { color: 'var(--danger)' } : undefined}>
                        {p.quantity}
                      </td>
                      <td><Badge value={p.status} /></td>
                      <td>
                        <div className="row-actions">
                          <button className="icon-btn" onClick={() => openEdit(p)} aria-label="Edit"><IconEdit /></button>
                          <button className="icon-btn danger" onClick={() => setDeleting(p)} aria-label="Delete"><IconTrash /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <Pagination pagination={pagination} onPageChange={setPage} />
        </div>
      </div>

      {showForm && (
        <ProductForm
          product={editingProduct}
          categories={categories}
          onClose={() => setShowForm(false)}
          onSaved={handleSaved}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete product"
          message={`Delete "${deleting.name}"? This can't be undone.`}
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
