import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Mail } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Header from '../components/Header';
import { EmptyState } from '../components/ui/Feedback';

export default function SupportChatPage() {
  const navigate = useNavigate();
  const { storeSettings } = useStore();

  return (
    <div className="flex-1 flex flex-col bg-[#FAF9F6] animate-fade-in">
      <Header title="Customer Support" />
      <div className="flex-1 flex flex-col justify-center px-4">
        <EmptyState
          icon={MessageSquare}
          title="Live chat not yet configured"
          description="Your Supabase database does not currently include a support chat table. You can reach our support team via email or check your order updates."
          actionLabel="View My Orders"
          onAction={() => navigate('/orders')}
        />
        {storeSettings?.support_email && (
          <a
            href={`mailto:${storeSettings.support_email}`}
            className="mx-auto inline-flex items-center gap-2 text-xs font-bold text-[#18181B] underline"
          >
            <Mail className="w-4 h-4" />
            <span>{storeSettings.support_email}</span>
          </a>
        )}
      </div>
    </div>
  );
}
