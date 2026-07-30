import React, { useEffect, useState } from 'react';
import Modal from '../../components/Modal.jsx';
import { usersApi } from '../../api/users';
import { useToast } from '../../context/ToastContext.jsx';

const emptyForm = {
  firstName: '', lastName: '', email: '', phone: '',
  address: '', city: '', state: '', zipCode: '', country: ''
};

export default function UserForm({ user, onClose, onSaved }) {
  const toast = useToast();
  const isEdit = !!user;
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        firstName: user.firstName ?? '',
        lastName: user.lastName ?? '',
        email: user.email ?? '',
        phone: user.phone ?? '',
        address: user.address ?? '',
        city: user.city ?? '',
        state: user.state ?? '',
        zipCode: user.zipCode ?? '',
        country: user.country ?? ''
      });
    }
  }, [user]);

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'First name is required';
    if (!form.lastName.trim()) e.lastName = 'Last name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      if (isEdit) {
        await usersApi.update(user.id, form);
        toast.success('Customer updated');
      } else {
        await usersApi.create(form);
        toast.success('Customer created');
      }
      onSaved();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={isEdit ? 'Edit customer' : 'Add customer'} onClose={onClose} width="560px">
      <form onSubmit={handleSubmit}>
        <div className="field-row">
          <div className={`field${errors.firstName ? ' has-error' : ''}`}>
            <label>First name</label>
            <input value={form.firstName} onChange={(e) => update('firstName', e.target.value)} />
            {errors.firstName && <span className="field-error">{errors.firstName}</span>}
          </div>
          <div className={`field${errors.lastName ? ' has-error' : ''}`}>
            <label>Last name</label>
            <input value={form.lastName} onChange={(e) => update('lastName', e.target.value)} />
            {errors.lastName && <span className="field-error">{errors.lastName}</span>}
          </div>
        </div>

        <div className="field-row">
          <div className={`field${errors.email ? ' has-error' : ''}`}>
            <label>Email</label>
            <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>
          <div className="field">
            <label>Phone</label>
            <input value={form.phone} onChange={(e) => update('phone', e.target.value)} />
          </div>
        </div>

        <div className="field">
          <label>Address</label>
          <textarea value={form.address} onChange={(e) => update('address', e.target.value)} />
        </div>

        <div className="field-row-3">
          <div className="field">
            <label>City</label>
            <input value={form.city} onChange={(e) => update('city', e.target.value)} />
          </div>
          <div className="field">
            <label>State</label>
            <input value={form.state} onChange={(e) => update('state', e.target.value)} />
          </div>
          <div className="field">
            <label>ZIP code</label>
            <input value={form.zipCode} onChange={(e) => update('zipCode', e.target.value)} />
          </div>
        </div>

        <div className="field">
          <label>Country</label>
          <input value={form.country} onChange={(e) => update('country', e.target.value)} />
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-outline" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="btn btn-gold" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create customer'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
