import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Lock } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import OrderCard from '../components/OrderCard';
import { EmptyState } from '../components/ui/Feedback';

const TABS = ['All', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function OrdersPage() {
  const navigate = useNavigate();
  const { customer, orders } = useStore();
  const [activeTab, setActiveTab] = useState('All');

  if (!customer) {
    return (
      <div className="flex-1 flex flex-col bg-[#FAF9F6] pb-6 animate-fade-in">
        <div className="px-4 pt-4 pb-3 border-b border-[#ECEAE4]">
          <h1 className="text-lg font-extrabold text-[#18181B]">My Orders</h1>
        </div>
        <EmptyState
          icon={Lock}
          title="Sign in to view orders"
          description="Track your shipments, view order details, and manage returns."
          actionLabel="Sign In"
          onAction={() => navigate('/auth', { state: { from: '/orders' } })}
        />
      </div>
    );
  }

  const filtered =
    activeTab === 'All'
      ? orders
      : orders.filter(
          (o) => (o.order_status || '').toLowerCase() === activeTab.toLowerCase()
        );

  return (
    <div className="flex-1 flex flex-col bg-[#FAF9F6] pb-6 animate-fade-in">
      <div className="sticky top-0 z-20 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#ECEAE4]/70 px-4 pt-4 pb-3 space-y-3">
        <h1 className="text-lg font-extrabold text-[#18181B]">My Orders</h1>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 border transition-colors ${
                activeTab === tab
                  ? 'bg-[#18181B] text-white border-[#18181B]'
                  : 'bg-white text-[#52525B] border-[#ECEAE4]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pt-4 flex-1">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Package}
            title={`No ${activeTab === 'All' ? '' : activeTab.toLowerCase() + ' '}orders`}
            description="Orders you place will appear here with live shipment tracking."
            actionLabel="Explore Store"
            onAction={() => navigate('/explore')}
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
