import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Topbar from '../../components/Topbar.jsx';
import Pagination from '../../components/Pagination.jsx';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import { Loader, EmptyState } from '../../components/Loader.jsx';
import UserForm from './UserForm.jsx';
import { usersApi } from '../../api/users';
import { useToast } from '../../context/ToastContext.jsx';
import { initials } from '../../utils/format';
import { IconPlus, IconEdit, IconTrash, IconUsers } from '../../components/icons.jsx';

export default function UsersList() {
  const toast = useToast();
  const navigate = useNavigate();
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
      const res = await usersApi.list({ page, limit: 10 });
      setRows(res.data);
      setPagination(res.pagination);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);

  const filtered = rows.filter((u) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return `${u.firstName} ${u.lastName}`.toLowerCase().includes(s) || u.email.toLowerCase().includes(s);
  });

  const handleDelete = async () => {
    await usersApi.remove(deleting.id).then(() => {
      toast.success('Customer deleted');
      load();
    }).catch((err) => toast.error(err.message));
  };

  return (
    <>
      <Topbar eyebrow="Sales" title="Customers" search={search} onSearchChange={setSearch} searchPlaceholder="Search customers…" />
      <div className="page">
        <div className="page-header">
          <div>
            <h2>All customers</h2>
            <p>{pagination?.total ?? 0} registered accounts</p>
          </div>
          <div className="page-header-actions">
            <button className="btn btn-gold" onClick={() => { setEditing(null); setShowForm(true); }}>
              <IconPlus /> Add customer
            </button>
          </div>
        </div>

        <div className="table-wrap">
          {loading ? (
            <Loader />
          ) : filtered.length === 0 ? (
            <EmptyState icon={IconUsers} title="No customers yet" message="Customers who create an account will show up here." />
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Location</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => (
                    <tr key={u.id} className="clickable" onClick={() => navigate(`/users/${u.id}`)}>
                      <td>
                        <div className="row-thumb">
                          <div className="avatar-circle" style={{ width: 34, height: 34, fontSize: 12 }}>
                            {initials(u.firstName, u.lastName)}
                          </div>
                          <span className="cell-primary">{u.firstName} {u.lastName}</span>
                        </div>
                      </td>
                      <td className="cell-muted">{u.email}</td>
                      <td className="cell-muted">{u.phone || '—'}</td>
                      <td className="cell-muted">{[u.city, u.state].filter(Boolean).join(', ') || '—'}</td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <div className="row-actions">
                          <button className="icon-btn" onClick={() => { setEditing(u); setShowForm(true); }} aria-label="Edit"><IconEdit /></button>
                          <button className="icon-btn danger" onClick={() => setDeleting(u)} aria-label="Delete"><IconTrash /></button>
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
        <UserForm user={editing} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); load(); }} />
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete customer"
          message={`Delete ${deleting.firstName} ${deleting.lastName}? This also removes their order history and can't be undone.`}
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
