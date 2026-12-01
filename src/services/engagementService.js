import { supabase } from '../lib/supabase';

export async function fetchNotifications(recipientId) {
  if (!recipientId) return [];
  const { data, error } = await supabase
    .from('notifications')
    .select('id, recipient_id, notification_type, title, message, is_read, created_at')
    .eq('recipient_id', recipientId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function markNotificationRead(id) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', id);
  if (error) throw error;
}

export async function markAllNotificationsRead(recipientId) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('recipient_id', recipientId)
    .eq('is_read', false);
  if (error) throw error;
}

export async function submitProductReview({
  productId,
  customerId,
  reviewerName,
  reviewerEmail,
  rating,
  title,
  text,
}) {
  const { data, error } = await supabase
    .from('product_reviews')
    .insert({
      product_id: productId,
      customer_id: customerId,
      reviewer_name: reviewerName || 'Customer',
      reviewer_email: reviewerEmail || null,
      rating,
      review_title: title,
      review_text: text,
      status: 'pending',
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}
