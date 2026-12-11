import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCourseReviews, createReview, deleteReview } from '../api/reviews';
import { getUser } from '../utils/helpers';

// beybayen el rating as stars
function Stars({ value }) {
  return (
    <span className="stars" aria-label={`${value} out of 5`}>
      {'★'.repeat(value)}{'☆'.repeat(5 - value)}
    </span>
  );
}

function ReviewSection({ courseId, isEnrolled }) { //courseId beyolo which reviews to load
    //w isEnrolled lazem tekoon true aashan lazem bas the people who enrolled yekono adreen ye3melo review aw admin
  const user = getUser();
  const isStudent = user?.role === 'student';
  const isAdmin = user?.role === 'admin';

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    //Loading uses the same useEffect pattern zay dayman
    // calling GET /api/reviews/course/:courseId kol review maah el student name w dah thanks to el function populate
    getCourseReviews(courseId)
      .then((list) => setReviews(list))
      .catch((err) => setError(err.response?.data?.message || 'Could not reach the server'))
      .finally(() => setLoading(false));
  }, [courseId]);

  const reload = async () => {
    setReviews(await getCourseReviews(courseId));
  };

  const myReview = reviews.find((r) => r.user?._id === user?.id);
  //.find this looks l review that has ur studentID aashan a student can only review once
  const average = reviews.length
  //.reduce dih sums all ratings then its divided by aadad el reviews 
  //.toFixed dih keeps just one decimal 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  const handleSubmit = async (e) => {
    //dih checks eno a star was chosen aashan rating is required bas el comments optional
    //Sends { courseId, rating, comment }.rating is already a whole num
    e.preventDefault();
    setError('');
    setMessage('');

    if (rating === 0) {
      setError('Choose a rating from 1 to 5 stars');
      return;
    }

    setSaving(true);
    try {
      await createReview({ courseId, rating, comment: comment.trim() });
      setRating(0);
      setComment('');
      setMessage('Thanks! Your review was posted.');
      await reload();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (review) => {
    //uses the same confirm delete remove men el list pattern
    if (!window.confirm('Delete this review?')) return;
    setError('');
    setMessage('');
    try {
      await deleteReview(review._id);
      setReviews((prev) => prev.filter((r) => r._id !== review._id));
      setMessage('Review deleted');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server');
    }
  };

  // what appears where the form goes, depending on who is looking
  //picks one thing to show depending on who is looking
  let formArea = null;
  if (!user) {
    formArea = <p className="muted"><Link to="/login">Log in</Link> as a student to leave a review.</p>;
  } else if (isStudent && !isEnrolled) {
    formArea = <p className="muted">Enroll in this course to leave a review.</p>;
  } else if (isStudent && myReview) {
    formArea = <p className="muted">You've already reviewed this course. Delete your review below to write a new one.</p>;
  } else if (isStudent) {
    formArea = (
      <form onSubmit={handleSubmit} className="form-grid review-form">
        <div className="star-input" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              className={`star-btn ${n <= rating ? 'on' : ''}`}
              onClick={() => setRating(n)}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
            >
              ★
            </button>
          ))}
        </div>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={200}
          placeholder="What did you think of this course? (optional)"
        />
        <small className="muted">{comment.length}/200</small>
        <button type="submit" disabled={saving}>
          {saving ? 'Posting...' : 'Post review'}
        </button>
      </form>
    );
  }

  return (
    <section>
      <h2>
        Reviews{' '}
        {average && (
          <span className="average muted">
            <Stars value={Math.round(Number(average))} /> {average} ({reviews.length})
          </span>
        )}
      </h2>

      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      {formArea}

      {loading ? (
        <p className="muted">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p className="muted">No reviews yet.</p>
      ) : (
        <ul className="review-list">
          {reviews.map((review) => {
            const mine = review.user?._id === user?.id;
            return (
              <li key={review._id} className="review-item">
                <div className="review-head">
                  <strong>{review.user?.name || 'Former student'}{mine && ' (you)'}</strong>
                  <Stars value={review.rating} />
                </div>
                {review.comment && <p>{review.comment}</p>}
                <div className="review-foot">
                  <small className="muted">{new Date(review.createdAt).toLocaleDateString()}</small>
                  {(mine || isAdmin) && (
                    <button type="button" className="link-btn danger-link" onClick={() => handleDelete(review)}>
                      Delete
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default ReviewSection;