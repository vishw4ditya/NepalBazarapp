import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, Lock } from 'lucide-react';
import { fetchProductById } from '../services/productService';
import { submitProductReview } from '../services/engagementService';
import { useStore } from '../context/StoreContext';
import Header from '../components/Header';
import { EmptyState } from '../components/ui/Feedback';

export default function ReviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customer, profile, showToast } = useStore();

  const [product, setProduct] = useState(null);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchProductById(id)
      .then((res) => setProduct(res?.product || null))
      .catch(console.error);
  }, [id]);

  if (!customer) {
    return (
      <div className="flex-1 flex flex-col bg-[#FAF9F6]">
        <Header title="Write a Review" />
        <EmptyState
          icon={Lock}
          title="Sign in to write a review"
          description="Only authenticated customers can submit product reviews."
          actionLabel="Sign In"
          onAction={() => navigate('/auth', { state: { from: `/product/${id}/review` } })}
        />
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !comment.trim() || !product) return;
    setSubmitting(true);
    try {
      await submitProductReview({
        productId: product.id,
        customerId: customer.id,
        reviewerName: profile?.name || customer.email || 'Customer',
        reviewerEmail: customer.email || null,
        rating,
        title: title.trim(),
        text: comment.trim(),
      });
      showToast('Review submitted for approval!', 'success');
      navigate(-1);
    } catch (err) {
      showToast(err.message || 'Unable to submit review', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#FAF9F6] animate-fade-in">
      <Header title="Write a Review" />

      <form onSubmit={handleSubmit} className="flex-1 px-4 py-4 space-y-4">
        {product && (
          <div className="bg-white rounded-2xl border border-[#ECEAE4] p-3 flex items-center gap-3">
            {product.images?.[0] && (
              <img
                src={product.images[0]}
                alt={product.name}
                className="w-14 h-14 rounded-xl object-cover bg-[#F4F2ED]"
              />
            )}
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                {product.brand}
              </p>
              <h2 className="text-xs font-bold text-[#18181B] truncate">{product.name}</h2>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-[#ECEAE4] p-4 text-center">
          <p className="text-xs font-bold text-[#18181B] mb-2.5">Tap to Rate</p>
          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className="p-1 transition-transform active:scale-90"
              >
                <Star
                  className={`w-7 h-7 ${
                    star <= rating ? 'fill-[#EAB308] text-[#EAB308]' : 'text-[#E4E4E7]'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#52525B] mb-1">Review Title</label>
          <input
            type="text"
            required
            placeholder="Summarize your experience"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#ECEAE4] text-sm text-[#18181B]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#52525B] mb-1">
            Review Description
          </label>
          <textarea
            rows={4}
            required
            placeholder="What did you like or dislike?"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full p-3.5 rounded-xl bg-white border border-[#ECEAE4] text-sm text-[#18181B]"
          />
        </div>

        <div className="pt-2 pb-safe">
          <button
            type="submit"
            disabled={submitting}
            className="w-full h-12 rounded-2xl bg-[#18181B] text-white text-sm font-bold disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Review'}
          </button>
        </div>
      </form>
    </div>
  );
}
