import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getCourse, deleteCourse } from '../api/courses';
import { getUser, canManageCourse } from '../utils/helpers';

//useNavigate lets the code move the user to another page aalatol yaany masalan after deleting back to browsing
//deleteCourse heya el api function el bet call DELETE /api/courses/deleteCourse/:id

function CourseDetails() {
  const { id } = useParams(); //this reads el course id men el address (/courses/:id)
  const navigate = useNavigate(); // to send the user back to browse after deleting
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false); // true while the delete request is being sent

  const user = getUser();

  useEffect(() => {
    getCourse(id) // this gets el course men el backend using /getCourseById/:id
      .then((data) => setCourse(data))
      .catch((err) => setError(err.response?.data?.message || 'Could not reach the server'))
      .finally(() => setLoading(false));
  }, [id]); // when u go from one course to a new one it makes the new one imm reload

  const handleDelete = async () => {
    // asks are you sure  first, if they click Cancel nothing happens
    if (!window.confirm(`Delete "${course.title}"? This can't be undone.`)) return;
    setDeleting(true);
    setError('');
    try {
      await deleteCourse(id); // DELETE /courses/deleteCourse/:id
      navigate('/browse'); //aashan el course khalas doesnt exist anynmore
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server');
      setDeleting(false);
    }
  };

  if (loading) return <div className="page"><p className="muted">Loading course...</p></div>;

  if (!course) { // to avoid app crashing if course not found it gives a response message
    return (
      <div className="box">
        <h1>Course not found</h1>
        {error && <p className="error">{error}</p>}
        <p><Link to="/browse">Back to courses</Link></p>
      </div>
    );
  }

  return (
    <div className="page narrow">
      <p><Link to="/browse">← Back to courses</Link></p>

      <div className="panel">
        <h1>{course.title}</h1>

        <div className="details-meta"> 
          <div className="meta-item"> 
            <span>Educator</span>
            <strong>{course.educator?.name || 'Unknown educator'}</strong>
            <small className="muted">{course.educator?.email}</small>
          </div>
          <div className="meta-item">
            <span>Price</span>
            <strong>{course.price === 0 ? 'Free' : `${course.price} EGP`}</strong>
          </div>
          <div className="meta-item">
            <span>Category</span>
            <strong>{course.educationalCategory?.name || 'Uncategorized'}</strong>
            <small className="muted">{course.educationalCategory?.type}</small>
          </div>
        </div>

        <h2>About this course</h2>
        <p className="description">{course.description}</p>

        {error && <p className="error">{error}</p>}

        {canManageCourse(user, course) && ( //this button only shows if ur an admin or the educator who owns el course
          <div className="btn-row actions">
            <Link to={`/courses/${id}/edit`} className="button-link">Edit course</Link>
            <button type="button" className="btn-danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Delete course'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default CourseDetails;

//The three small boxes (meta-item) show the educator, price, category
// Each has a small grey label (span), the main value (strong), and an extra detail (small), like the educator's email or the category type