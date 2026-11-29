import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  MapPin,
  Heart,
  Bell,
  MessageCircle,
  UserCog,
  LogOut,
  ChevronRight,
  User,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Modal, BottomSheet, EmptyState } from '../components/ui/Feedback';

export default function ProfilePage() {
  const navigate = useNavigate();
  const {
    customer,
    profile,
    updateProfile,
    logout,
    unreadNotificationsCount,
  } = useStore();

  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (customer) {
      setFirstName(customer.first_name || '');
      setLastName(customer.last_name || '');
      setPhoneInput(customer.phone || '');
    }
  }, [customer]);

  if (!customer || !profile) {
    return (
      <div className="flex-1 flex flex-col bg-[#FAF9F6] pb-6 animate-fade-in">
        <div className="px-4 pt-5 pb-3 border-b border-[#ECEAE4]">
          <h1 className="text-lg font-extrabold text-[#18181B]">Profile</h1>
        </div>
        <EmptyState
          icon={User}
          title="Sign in to your account"
          description="Manage your orders, saved addresses, and profile preferences."
          actionLabel="Sign In / Register"
          onAction={() => navigate('/auth', { state: { from: '/profile' } })}
        />
      </div>
    );
  }

  const menuGroups = [
    [
      { icon: Package, label: 'My Orders', onClick: () => navigate('/orders') },
      { icon: MapPin, label: 'My Addresses', onClick: () => navigate('/addresses') },
      { icon: Heart, label: 'Wishlist', onClick: () => navigate('/wishlist') },
    ],
    [
      {
        icon: Bell,
        label: 'Notifications',
        badge: unreadNotificationsCount,
        onClick: () => navigate('/notifications'),
      },
      { icon: MessageCircle, label: 'Customer Support', onClick: () => navigate('/support') },
    ],
    [
      { icon: UserCog, label: 'Edit Profile', onClick: () => setShowEditProfile(true) },
      {
        icon: LogOut,
        label: 'Logout',
        danger: true,
        onClick: () => setShowLogoutModal(true),
      },
    ],
  ];

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phoneInput.trim(),
      });
      setShowEditProfile(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#FAF9F6] pb-6 animate-fade-in">
      <div className="px-4 pt-5 pb-4">
        <h1 className="text-lg font-extrabold text-[#18181B] mb-4">Profile</h1>

        <div className="bg-white rounded-3xl border border-[#ECEAE4] p-4 flex items-center gap-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <div className="w-16 h-16 rounded-full overflow-hidden border border-[#ECEAE4] bg-[#F4F2ED] flex items-center justify-center shrink-0">
            {profile.avatar ? (
              <img src={profile.avatar} alt={profile.name} className="w-full h-full object-cover" />
            ) : (
              <User className="w-7 h-7 text-[#18181B]" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-base font-extrabold text-[#18181B] truncate">{profile.name}</h2>
            <p className="text-xs text-[#52525B] truncate mt-0.5">{profile.email}</p>
            {profile.phone && (
              <p className="text-xs text-[#71717A] truncate mt-0.5">{profile.phone}</p>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 space-y-4">
        {menuGroups.map((group, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl border border-[#ECEAE4] divide-y divide-[#F4F2ED] overflow-hidden"
          >
            {group.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-[#FAF9F6] active:bg-[#F4F2ED] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-[18px] h-[18px] ${
                        item.danger ? 'text-[#C2593F]' : 'text-[#18181B]'
                      }`}
                    />
                    <span
                      className={`text-xs font-semibold ${
                        item.danger ? 'text-[#C2593F]' : 'text-[#18181B]'
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.badge > 0 && (
                      <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#C2593F] text-white text-[10px] font-bold flex items-center justify-center">
                        {item.badge}
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-[#A1A1AA]" />
                  </div>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <BottomSheet
        isOpen={showEditProfile}
        onClose={() => setShowEditProfile(false)}
        title="Edit Profile"
      >
        <form onSubmit={handleSaveProfile} className="space-y-3 pb-4">
          <div>
            <label className="block text-xs font-semibold text-[#52525B] mb-1">First Name</label>
            <input
              type="text"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#ECEAE4] text-sm text-[#18181B]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#52525B] mb-1">Last Name</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#ECEAE4] text-sm text-[#18181B]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#52525B] mb-1">Phone</label>
            <input
              type="tel"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#ECEAE4] text-sm text-[#18181B]"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full h-11 rounded-2xl bg-[#18181B] text-white text-sm font-bold mt-2 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </BottomSheet>

      <Modal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        title="Sign out?"
      >
        <p className="text-xs text-[#52525B] mb-4">
          You can sign back in anytime to view your orders and saved addresses.
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowLogoutModal(false)}
            className="flex-1 py-2.5 rounded-xl border border-[#ECEAE4] text-xs font-bold text-[#18181B]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={async () => {
              await logout();
              setShowLogoutModal(false);
              navigate('/');
            }}
            className="flex-1 py-2.5 rounded-xl bg-[#C2593F] text-white text-xs font-bold"
          >
            Sign Out
          </button>
        </div>
      </Modal>
    </div>
  );
}
