import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BellOff, CheckCheck, Lock } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Header from '../components/Header';
import NotificationCard from '../components/NotificationCard';
import { EmptyState } from '../components/ui/Feedback';

export default function NotificationsPage() {
  const navigate = useNavigate();
  const {
    customer,
    notifications,
    unreadNotificationsCount,
    markNotificationAsRead,
    markAllNotificationsRead,
  } = useStore();

  return (
    <div className="flex-1 flex flex-col bg-[#FAF9F6] pb-6 animate-fade-in">
      <Header
        title="Notifications"
        rightAction={
          customer &&
          unreadNotificationsCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#18181B] px-2.5 py-1.5 rounded-full bg-white border border-[#ECEAE4]"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all read</span>
            </button>
          )
        }
      />

      <div className="px-4 pt-4 flex-1">
        {!customer ? (
          <EmptyState
            icon={Lock}
            title="Sign in for notifications"
            description="Receive real-time order, shipment, and refund updates."
            actionLabel="Sign In"
            onAction={() => navigate('/auth', { state: { from: '/notifications' } })}
          />
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={BellOff}
            title="You're all caught up"
            description="Order updates, delivery alerts, and offers will appear here."
          />
        ) : (
          <div className="space-y-2.5">
            {notifications.map((notif) => (
              <NotificationCard
                key={notif.id}
                notification={notif}
                onClick={() => {
                  if (!notif.is_read) markNotificationAsRead(notif.id);
                  if (notif.notification_type === 'order' || notif.notification_type === 'shipment') {
                    navigate('/orders');
                  }
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
