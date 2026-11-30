import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapPin, Plus, Edit3, Trash2, Check, Lock } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Header from '../components/Header';
import { EmptyState } from '../components/ui/Feedback';

export function AddressListPage() {
  const navigate = useNavigate();
  const { customer, addresses, deleteAddress, setDefaultAddress } = useStore();

  if (!customer) {
    return (
      <div className="flex-1 flex flex-col bg-[#FAF9F6]">
        <Header title="My Addresses" />
        <EmptyState
          icon={Lock}
          title="Sign in required"
          description="Sign in to manage your saved delivery addresses."
          actionLabel="Sign In"
          onAction={() => navigate('/auth', { state: { from: '/addresses' } })}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#FAF9F6] pb-6 animate-fade-in">
      <Header
        title="My Addresses"
        rightAction={
          <button
            type="button"
            onClick={() => navigate('/addresses/new')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#18181B] text-white text-xs font-bold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        }
      />

      <div className="px-4 pt-4 space-y-3 flex-1">
        {addresses.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="No saved addresses"
            description="Add a shipping address for faster checkout."
            actionLabel="Add Address"
            onAction={() => navigate('/addresses/new')}
          />
        ) : (
          addresses.map((addr) => (
            <div
              key={addr.id}
              className="bg-white rounded-2xl border border-[#ECEAE4] p-4 space-y-2.5"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#18181B]">{addr.full_name}</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F4F2ED] text-[#52525B]">
                    {addr.address_type}
                  </span>
                  {addr.is_default && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                      Default
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/addresses/${addr.id}/edit`)}
                    className="text-[#71717A] hover:text-[#18181B]"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteAddress(addr.id)}
                    className="text-[#A1A1AA] hover:text-[#C2593F]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-[#52525B] leading-relaxed">
                {addr.address_line_1}
                {addr.address_line_2 ? `, ${addr.address_line_2}` : ''}, {addr.city},{' '}
                {addr.state} {addr.postal_code}
              </p>
              <p className="text-[11px] text-[#71717A]">{addr.phone}</p>

              {!addr.is_default && (
                <button
                  type="button"
                  onClick={() => setDefaultAddress(addr.id)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#18181B] pt-1"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Set as Default</span>
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function AddressFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addresses, addAddress, updateAddress, showToast } = useStore();
  const isEdit = Boolean(id);
  const existing = addresses.find((a) => a.id === id);

  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    address_line_1: '',
    address_line_2: '',
    city: '',
    state: '',
    postal_code: '',
    address_type: 'shipping',
    is_default: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEdit && existing) {
      setForm({
        full_name: existing.full_name || '',
        phone: existing.phone || '',
        address_line_1: existing.address_line_1 || '',
        address_line_2: existing.address_line_2 || '',
        city: existing.city || '',
        state: existing.state || '',
        postal_code: existing.postal_code || '',
        address_type: (existing.address_type || 'shipping').toLowerCase(),
        is_default: Boolean(existing.is_default),
      });
    }
  }, [isEdit, existing]);

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEdit && existing) {
        await updateAddress(existing.id, form);
      } else {
        await addAddress(form);
      }
      navigate(-1);
    } catch (err) {
      showToast(err.message || 'Failed to save address', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#FAF9F6] animate-fade-in">
      <Header title={isEdit ? 'Edit Address' : 'Add Address'} />

      <form onSubmit={handleSubmit} className="flex-1 px-4 py-4 space-y-3">
        {[
          { label: 'Full Name', key: 'full_name', required: true },
          { label: 'Phone Number', key: 'phone', required: true },
          { label: 'Address Line 1', key: 'address_line_1', required: true },
          { label: 'Address Line 2 (Optional)', key: 'address_line_2', required: false },
        ].map((f) => (
          <div key={f.key}>
            <label className="block text-xs font-semibold text-[#52525B] mb-1">{f.label}</label>
            <input
              type="text"
              required={f.required}
              value={form[f.key]}
              onChange={(e) => update(f.key, e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#ECEAE4] text-sm text-[#18181B] focus:outline-none focus:border-[#18181B]"
            />
          </div>
        ))}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#52525B] mb-1">City</label>
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => update('city', e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#ECEAE4] text-sm text-[#18181B]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#52525B] mb-1">State</label>
            <input
              type="text"
              required
              value={form.state}
              onChange={(e) => update('state', e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#ECEAE4] text-sm text-[#18181B]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#52525B] mb-1">PIN / ZIP Code</label>
          <input
            type="text"
            required
            value={form.postal_code}
            onChange={(e) => update('postal_code', e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#ECEAE4] text-sm text-[#18181B]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#52525B] mb-1.5">Address Type</label>
          <div className="flex gap-2">
            {['shipping', 'billing', 'both'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => update('address_type', t)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold border capitalize ${
                  form.address_type === t
                    ? 'bg-[#18181B] text-white border-[#18181B]'
                    : 'bg-white text-[#52525B] border-[#ECEAE4]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center justify-between bg-white p-3.5 rounded-2xl border border-[#ECEAE4]">
          <span className="text-xs font-bold text-[#18181B]">Set as default address</span>
          <input
            type="checkbox"
            checked={form.is_default}
            onChange={(e) => update('is_default', e.target.checked)}
            className="w-4 h-4 accent-[#18181B]"
          />
        </label>

        <div className="pt-2 pb-safe">
          <button
            type="submit"
            disabled={saving}
            className="w-full h-12 rounded-2xl bg-[#18181B] text-white text-sm font-bold disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Address'}
          </button>
        </div>
      </form>
    </div>
  );
}
