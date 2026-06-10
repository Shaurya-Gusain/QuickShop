import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

// Retrieve the base URL from the Vite environment variable
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Star icon used for ratings (display + interactive selection)
function StarIcon({ filled, className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.562.562 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.562.562 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
    </svg>
  );
}

// Read-only row of stars representing a rating value
function StarRating({ rating, size = 'w-4 h-4' }) {
  return (
    <div className="flex items-center gap-0.5 text-black">
      {[1, 2, 3, 4, 5].map((star) => (
        <StarIcon key={star} filled={star <= Math.round(rating)} className={size} />
      ))}
    </div>
  );
}

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adding, setAdding] = useState(false);
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { user, authenticatedFetch } = useAuth();
  const { theme } = useTheme();

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState(null);
  const [reviewRating, setReviewRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewFormError, setReviewFormError] = useState(null);
  const [deletingReviewId, setDeletingReviewId] = useState(null);

  const isWishlisted = product ? isInWishlist(product.id) : false;
  const userReview = reviews.find((review) => review.username === user?.username);
  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  const handleAddToCart = async () => {
    setAdding(true);
    await addToCart(product.id);
    setTimeout(() => {
      setAdding(false);
    }, 1000);
  };

  const handleWishlistToggle = async () => {
    if (!product) return;
    const result = await toggleWishlist(product.id);
    if (result?.requireAuth) {
      navigate('/login');
    }
  };

  useEffect(() => {
    // Fetch the single product details directly from the backend
    fetch(`${API_BASE_URL}/api/products/${id}/`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Product not found');
        }
        return response.json();
      })
      .then((data) => {
        setProduct(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching product details:', error);
        setError('Failed to load product details from catalog');
        setLoading(false);
      });
  }, [id]);

  // Fetch reviews for this product
  const fetchReviews = () => {
    setReviewsLoading(true);
    fetch(`${API_BASE_URL}/api/products/${id}/reviews/`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to load reviews');
        }
        return response.json();
      })
      .then((data) => {
        setReviews(data);
        setReviewsError(null);
      })
      .catch((error) => {
        console.error('Error fetching reviews:', error);
        setReviewsError('Failed to load reviews for this product');
      })
      .finally(() => {
        setReviewsLoading(false);
      });
  };

  useEffect(() => {
    fetchReviews();
  }, [id]);

  // Format a review timestamp for display
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options).toUpperCase();
  };

  // Submit a new review for this product
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (reviewRating === 0) {
      setReviewFormError('Please select a rating before submitting.');
      return;
    }

    try {
      setSubmittingReview(true);
      setReviewFormError(null);

      const response = await authenticatedFetch(`${API_BASE_URL}/api/products/${id}/reviews/add/`, {
        method: 'POST',
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment }),
      });

      const data = await response.json();

      if (!response.ok) {
        let errorMsg = 'Failed to submit review.';
        if (data.error) {
          errorMsg = data.error;
        } else if (typeof data === 'object') {
          errorMsg = Object.entries(data)
            .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(' ') : val}`)
            .join('\n');
        }
        throw new Error(errorMsg);
      }

      setReviewRating(0);
      setReviewComment('');
      fetchReviews();
    } catch (err) {
      console.error('Error submitting review:', err);
      setReviewFormError(err.message || 'Failed to submit review. Please try again.');
    } finally {
      setSubmittingReview(false);
    }
  };

  // Delete one of the current user's reviews
  const handleDeleteReview = async (reviewId) => {
    try {
      setDeletingReviewId(reviewId);
      const response = await authenticatedFetch(`${API_BASE_URL}/api/reviews/${reviewId}/delete/`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete review');
      }

      setReviews((prev) => prev.filter((review) => review.id !== reviewId));
    } catch (err) {
      console.error('Error deleting review:', err);
    } finally {
      setDeletingReviewId(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left">
        <p className={`text-xl font-bold uppercase tracking-wider text-black ${theme === 'retro' ? 'retro-blink font-mono' : 'animate-pulse'}`}>Loading Product Details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-left">
        <div className="dynamic-card p-1 mb-8 max-w-md">
          {theme === 'retro' && (
            <div className="bg-[#ff0000] px-2 py-0.5 flex justify-between items-center text-white text-[11px] font-bold tracking-tight mb-1 select-none">
              <span>ERROR</span>
              <div className="w-3.5 h-3.5 bg-[#c0c0c0] border border-t-white border-l-white border-r-[#808080] border-b-[#808080] flex items-center justify-center text-black text-[9px]">X</div>
            </div>
          )}
          <div className="dynamic-card-inner p-6 bg-white text-left select-none">
            <p className="text-lg font-black uppercase text-black">Error loading product</p>
            <p className="text-sm font-semibold uppercase text-black mt-1 font-mono">{error}</p>
          </div>
        </div>
        <Link to="/" className="dynamic-btn-primary text-sm px-4 py-2 no-underline">
          &larr; Back to Catalog
        </Link>
      </div>
    );
  }

  if (!product) return null;

  // Format the image source dynamically by prepending API_BASE_URL if it is relative
  const imageUrl = product.image && !product.image.startsWith('http')
    ? `${API_BASE_URL}${product.image}`
    : product.image;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
      <Link to="/" className="dynamic-btn-secondary text-xs px-4 py-2.5 no-underline inline-block mb-8">
        &larr; Back to Catalog
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Product Image */}
        <div className={`overflow-hidden flex items-center justify-center aspect-square ${
          theme === 'retro'
            ? 'border-2 [border-color:#808080_#fff_#fff_#808080] [box-shadow:inset_1px_1px_0_#404040,inset_-1px_-1px_0_#dfdfdf] bg-white p-2'
            : 'border-4 border-black bg-gray-50 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]'
        }`}>
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs font-bold uppercase select-none font-mono">
              No Image Available
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col justify-between">
          <div>
            <h1 className="text-3xl font-black text-black uppercase tracking-tight mb-2 leading-tight">{product.name}</h1>
            
            {product.category && (
              <span className="dynamic-badge mb-4">
                {product.category.name}
              </span>
            )}

            <div className={`text-2xl font-extrabold text-black mt-2 font-mono ${theme === 'retro' ? '' : 'border-b-2 border-black pb-4 mb-6'}`}>
              ₹{parseFloat(product.price).toFixed(2)}
            </div>
            {theme === 'retro' && <div className="hr-groove mt-2 mb-6" />}
            
            <div className={`p-5 shadow-[4px_4px_0px_0px_#000] border-2 ${theme === 'retro' ? 'bg-[#FFFFCC] border-[#fff_#808080_#808080_#fff] [box-shadow:inset_-1px_-1px_0_#404040,inset_1px_1px_0_#dfdfdf]' : 'border-black bg-white'}`}>
              <h2 className={`text-sm font-black text-black uppercase tracking-wider mb-2 pb-1 ${theme === 'retro' ? 'border-b border-[#808080] font-sans' : 'border-b border-black'}`}>Description</h2>
              <p className={`text-sm font-semibold leading-relaxed uppercase ${theme === 'retro' ? 'text-black font-sans' : 'text-gray-700'}`}>
                {product.description || "No description available for this product."}
              </p>
            </div>
          </div>

          <div className="flex gap-4 mt-8">
            <button
              onClick={handleAddToCart}
              disabled={adding}
              className="dynamic-btn-primary flex-1 py-4 px-6 text-sm font-bold"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <span>{adding ? '✓ Added!' : 'Add to Cart'}</span>
            </button>
            <button
              onClick={handleWishlistToggle}
              className={`p-4 dynamic-btn-secondary ${
                isWishlisted && theme !== 'retro' ? 'bg-black text-white hover:bg-white hover:text-black' : ''
              } ${
                isWishlisted && theme === 'retro' ? 'border-[#808080_#fff_#fff_#808080] [box-shadow:inset_1px_1px_0_#404040,inset_-1px_-1px_0_#dfdfdf] bg-[#ffff00]' : ''
              }`}
              title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            >
              <svg
                className={`w-5 h-5 transition-transform duration-100 ${
                  isWishlisted ? 'fill-current' : 'fill-none'
                }`}
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-14">
        <div className={`flex flex-wrap items-center justify-between gap-4 pb-4 select-none ${theme === 'retro' ? '' : 'border-b-4 border-black mb-8'}`}>
          <h2 className="text-2xl font-black text-black uppercase tracking-tight flex items-center gap-3">
            <StarIcon filled className="w-6 h-6 shrink-0" />
            <span>Customer Reviews</span>
          </h2>
          {reviews.length > 0 && (
            <div className="dynamic-badge-black flex items-center gap-1.5">
              <StarIcon filled className="w-3 h-3" />
              <span>{averageRating.toFixed(1)} / 5 &middot; {reviews.length} review{reviews.length !== 1 ? 's' : ''}</span>
            </div>
          )}
        </div>
        {theme === 'retro' && <div className="hr-groove mb-8" />}

        {/* Write a review */}
        {user ? (
          !userReview && (
            <form onSubmit={handleSubmitReview} className={`p-6 mb-8 border-3 ${
              theme === 'retro'
                ? 'bg-[#c0c0c0] border-[#fff_#808080_#808080_#fff] [box-shadow:inset_-1px_-1px_0_#404040,inset_1px_1px_0_#dfdfdf]'
                : 'bg-white border-black shadow-[4px_4px_0px_0px_#000]'
            }`}>
              <h3 className="text-sm font-black text-black uppercase tracking-wider mb-4">Write a Review</h3>

              {reviewFormError && (
                <div className={`mb-4 p-3 font-semibold text-xs uppercase whitespace-pre-line ${
                  theme === 'retro' ? 'border-2 border-red-600 bg-white text-red-650 font-mono' : 'border-4 border-black bg-white text-black'
                }`}>
                  <span className="font-black">Error:</span> {reviewFormError}
                </div>
              )}

              <div className="mb-4">
                <label className="block text-xs font-black text-black uppercase tracking-wider mb-2 font-sans">
                  Your Rating <span className="text-red-600">*</span>
                </label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="cursor-pointer p-0.5 text-black"
                      title={`${star} star${star > 1 ? 's' : ''}`}
                    >
                      <StarIcon filled={star <= (hoverRating || reviewRating)} className="w-7 h-7" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <label htmlFor="review-comment" className="block text-xs font-black text-black uppercase tracking-wider mb-2 font-sans">
                  Your Review
                </label>
                <textarea
                  id="review-comment"
                  rows="3"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your thoughts about this product..."
                  className="w-full dynamic-input text-sm resize-none"
                ></textarea>
              </div>

              <button type="submit" disabled={submittingReview} className="dynamic-btn-primary py-3 px-6 text-xs font-bold">
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )
        ) : (
          <div className={`p-5 mb-8 border-3 flex flex-col sm:flex-row items-center justify-between gap-4 ${
            theme === 'retro'
              ? 'bg-[#c0c0c0] border-[#fff_#808080_#808080_#fff] [box-shadow:inset_-1px_-1px_0_#404040,inset_1px_1px_0_#dfdfdf]'
              : 'bg-white border-black shadow-[4px_4px_0px_0px_#000]'
          }`}>
            <p className="text-xs font-bold uppercase text-black">Log in to share your experience with this product.</p>
            <Link to="/login" className="dynamic-btn-primary py-2.5 px-6 text-xs font-bold no-underline shrink-0">
              Log In to Review
            </Link>
          </div>
        )}

        {/* Reviews list */}
        {reviewsLoading ? (
          <p className={`text-sm font-bold uppercase text-black ${theme === 'retro' ? 'retro-blink font-mono' : 'animate-pulse'}`}>Loading reviews...</p>
        ) : reviewsError ? (
          <p className="text-sm font-bold uppercase text-black font-mono">{reviewsError}</p>
        ) : reviews.length === 0 ? (
          <div className="dynamic-card p-1 max-w-md">
            {theme === 'retro' && (
              <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] px-2 py-0.5 flex items-center text-white text-[11px] font-bold tracking-tight mb-1 select-none font-sans">
                <span>REVIEWS STATUS</span>
              </div>
            )}
            <div className="dynamic-card-inner p-6 bg-white text-left select-none">
              <p className="text-sm font-bold uppercase text-black">No reviews yet. Be the first to review this product!</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="dynamic-card p-1">
                {theme === 'retro' && (
                  <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] px-2 py-0.5 flex items-center justify-between text-white text-[11px] font-bold tracking-tight mb-1 select-none font-sans">
                    <span className="truncate uppercase font-black">{review.username}</span>
                  </div>
                )}
                <div className="dynamic-card-inner p-4 bg-white">
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                    <div>
                      {theme !== 'retro' && (
                        <p className="text-sm font-black text-black uppercase tracking-tight">{review.username}</p>
                      )}
                      <div className="flex items-center gap-2 mt-1">
                        <StarRating rating={review.rating} />
                        <span className="text-[10px] font-bold uppercase text-gray-500 font-mono">{formatDate(review.added_at)}</span>
                      </div>
                    </div>
                    {user?.username === review.username && (
                      <button
                        onClick={() => handleDeleteReview(review.id)}
                        disabled={deletingReviewId === review.id}
                        className="dynamic-btn-secondary py-1.5 px-3 text-[10px] font-bold"
                        title="Delete your review"
                      >
                        {deletingReviewId === review.id ? 'Deleting...' : 'Delete'}
                      </button>
                    )}
                  </div>
                  {review.comment && (
                    <p className="text-sm font-semibold text-gray-700 leading-relaxed mt-2">{review.comment}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductDetails;
