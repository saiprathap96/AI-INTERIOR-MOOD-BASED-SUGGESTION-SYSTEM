import { useState } from 'react'
import { ThumbsUp, ThumbsDown, MessageSquare, CheckCircle, Loader2 } from 'lucide-react'
import axios from 'axios'
import { useToast } from './ToastProvider'

export default function FeedbackWidget({ generationId }) {
  const addToast = useToast()
  const [thumbs, setThumbs] = useState(null)
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!thumbs && !rating && !comment.trim()) {
      addToast('Please provide at least a thumbs or a star rating.', 'error')
      return
    }
    setLoading(true)
    try {
      await axios.post('/api/feedback', {
        generationId,
        thumbs,
        rating: rating || null,
        comment: comment.trim() || null,
      })
      setSubmitted(true)
      addToast('Thank you for your feedback!', 'success')
    } catch (err) {
      addToast('Failed to submit feedback. Please try again.', 'error')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="feedback-widget">
        <div className="feedback-submitted">
          <div className="check-icon">✅</div>
          <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--clr-success)' }}>
            Thank you for your feedback!
          </h3>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--clr-text-muted)', marginTop: 'var(--space-sm)' }}>
            Your rating helps us improve our AI suggestions for Sri Venkata Sai Furniture Works customers.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="feedback-widget">
      <h3>
        <MessageSquare size={20} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 8 }} />
        Rate this Suggestion
      </h3>

      {/* Thumbs */}
      <div style={{ marginBottom: 'var(--space-md)' }}>
        <p style={{ fontSize: 'var(--text-sm)', fontWeight: 600, marginBottom: 'var(--space-sm)', color: 'var(--clr-text-secondary)' }}>
          Overall Impression
        </p>
        <div className="thumbs-row">
          <button
            className={`thumb-btn${thumbs === 'up' ? ' active-up' : ''}`}
            onClick={() => setThumbs(thumbs === 'up' ? null : 'up')}
            id="thumb-up-btn"
          >
            <ThumbsUp size={16} /> Helpful
          </button>
          <button
            className={`thumb-btn${thumbs === 'down' ? ' active-down' : ''}`}
            onClick={() => setThumbs(thumbs === 'down' ? null : 'down')}
            id="thumb-down-btn"
          >
            <ThumbsDown size={16} /> Not Helpful
          </button>
        </div>
      </div>

      {/* Stars */}
      <div style={{ marginBottom: 'var(--space-lg)' }}>
        <p style={{ fontSize: 'var(--text-sm)', fontWeight: 600, marginBottom: 'var(--space-sm)', color: 'var(--clr-text-secondary)' }}>
          Quality Rating
        </p>
        <div className="star-row" role="group" aria-label="Star rating">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              className={`star-btn${star <= (hoverRating || rating) ? ' filled' : ''}`}
              onClick={() => setRating(rating === star ? 0 : star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
              id={`star-${star}-btn`}
            >
              ★
            </button>
          ))}
          {rating > 0 && (
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--clr-text-muted)', marginLeft: 8, alignSelf: 'center' }}>
              {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][rating]}
            </span>
          )}
        </div>
      </div>

      {/* Comment */}
      <div className="form-group">
        <label className="form-label" htmlFor="feedback-comment">
          Additional Comments <span style={{ fontWeight: 400, color: 'var(--clr-text-muted)' }}>(optional)</span>
        </label>
        <textarea
          id="feedback-comment"
          className="form-textarea"
          placeholder="Tell us how we can improve the suggestions..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          maxLength={500}
        />
        <div className="char-counter">{comment.length}/500</div>
      </div>

      <button
        className="btn btn-primary"
        onClick={handleSubmit}
        disabled={loading}
        id="submit-feedback-btn"
      >
        {loading ? <Loader2 size={16} style={{ animation: 'spin 0.8s linear infinite' }} /> : <CheckCircle size={16} />}
        {loading ? 'Submitting...' : 'Submit Feedback'}
      </button>
    </div>
  )
}
