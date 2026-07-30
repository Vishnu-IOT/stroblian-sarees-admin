import React, { useCallback, useEffect, useState } from 'react';
import Topbar from '../../components/Topbar.jsx';
import Badge from '../../components/Badge.jsx';
import Pagination from '../../components/Pagination.jsx';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import { Loader, EmptyState } from '../../components/Loader.jsx';
import CategoryForm from './CategoryForm.jsx';
import { categoriesApi } from '../../api/categories';
import { useToast } from '../../context/ToastContext.jsx';
import { IconPlus, IconEdit, IconTrash, IconCategory } from '../../components/icons.jsx';

export default function CategoriesList() {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await categoriesApi.list({ page, limit: 10 });
      setRows(res.data);
      setPagination(res.pagination);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);

  const filtered = rows.filter((c) => !search || c.name.toLowerCase().includes(search.toLowerCase()));

  const handleDelete = async () => {
    await categoriesApi.remove(deleting.id).then(() => {
      toast.success('Category deleted');
      load();
    }).catch((err) => toast.error(err.message));
  };

  return (
    <>
      <Topbar eyebrow="Catalogue" title="Categories" search={search} onSearchChange={setSearch} searchPlaceholder="Search categories…" />
      <div className="page">
        <div className="page-header">
          <div>
            <h2>All categories</h2>
            <p>{pagination?.total ?? 0} categories organizing your catalogue</p>
          </div>
          <div className="page-header-actions">
            <button className="btn btn-gold" onClick={() => { setEditing(null); setShowForm(true); }}>
              <IconPlus /> Add category
            </button>
          </div>
        </div>

        <div className="table-wrap">
          {loading ? (
            <Loader />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={IconCategory}
              title="No categories yet"
              message="Categories group your sarees so shoppers can browse by type."
              action={<button className="btn btn-gold btn-sm" onClick={() => { setEditing(null); setShowForm(true); }}><IconPlus /> Add category</button>}
            />
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Subcategories</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => (
                    <tr key={c.id}>
                      <td className="cell-primary">{c.name}</td>
                      <td className="cell-muted">{c.description || '—'}</td>
                      <td className="cell-muted">{c.Subcategories?.length ?? 0}</td>
                      <td><Badge value={c.isActive ? 'active' : 'inactive'} label={c.isActive ? 'Active' : 'Inactive'} /></td>
                      <td>
                        <div className="row-actions">
                          <button className="icon-btn" onClick={() => { setEditing(c); setShowForm(true); }} aria-label="Edit"><IconEdit /></button>
                          <button className="icon-btn danger" onClick={() => setDeleting(c)} aria-label="Delete"><IconTrash /></button>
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
        <CategoryForm category={editing} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); load(); }} />
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete category"
          message={`Delete "${deleting.name}"? Categories with products can't be deleted — remove or reassign their products first.`}
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
