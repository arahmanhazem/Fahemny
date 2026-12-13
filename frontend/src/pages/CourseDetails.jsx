import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getCourse, deleteCourse } from '../api/courses';
import { createEnrollment, getMyEnrollments } from '../api/enrollments';
import { getUser, canManageCourse } from '../utils/helpers';
import ReviewSection from '../components/ReviewSection';
import LiveSessions from '../components/LiveSessions'; // the live sessions box

//useNavigate lets the code move the user to another page aalatol yaany masalan after deleting back to browsing
//deleteCourse heya el api function el bet call DELETE /api/courses/deleteCourse/:id

function CourseDetails() {
  const { id } = useParams(); //this reads el course id men el address (/courses/:id)
  const navigate = useNavigate(); // to send the user back to browse after deleting
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false); // true while the delete request is being sent
  const [enrollment, setEnrollment] = useState(null); // the student's enrollment in this course, or null if not enrolled
  const [enrolling, setEnrolling] = useState(false); // true while the enroll request is being sent

  const user = getUser();
  const isStudent = user?.role === 'student'; // only students can enroll

  useEffect(() => {
    // students also load their enrollments, to know if they're already enrolled in this course
    const requests = [getCourse(id)];
    if (isStudent) requests.push(getMyEnrollments());

    Promise.all(requests)
      .then(([courseData, myEnrollments]) => {
        setCourse(courseData);
        if (myEnrollments) {
          setEnrollment(myEnrollments.find((e) => e.course?._id === id) || null);
        }
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not reach the server'))
      .finally(() => setLoading(false));
  }, [id, isStudent]); // when u go from one course to a new one it makes the new one imm reload

  const handleEnroll = async () => {
    setEnrolling(true);
    setError('');
    try {
      const newEnrollment = await createEnrollment(id); // POST /enrollments/createEnrollment
      setEnrollment(newEnrollment);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server'); // e.g. "User is already enrolled in this course."
    } finally {
      setEnrolling(false);
    }
  };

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

  if (!course) { // to avoid app crashing law course isnt found
    return (
      <div className="box">
        <h1>Course not found</h1>
        {error && <p className="error">{error}</p>}
        <p><Link to="/browse">Back to courses</Link></p>
      </div>
    );
  }

  const canManage = canManageCourse(user, course); // the course's educator or an admin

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

        {/* students: Enroll button, or a message if they're already enrolled */}
        {isStudent && (
          <div className="enroll-box">
            {enrollment ? (
              <p className="success">
                ✓ You're enrolled in this course. <Link to="/my-enrollments">See my enrollments</Link>
              </p>
            ) : (
              <button type="button" onClick={handleEnroll} disabled={enrolling}>
                {enrolling ? 'Enrolling...' : 'Enroll in this course'}
              </button>
            )}
          </div>
        )}

        {/* visitors who aren't logged in */}
        {!user && (
          <p className="enroll-box muted"><Link to="/login">Log in</Link> as a student to enroll.</p>
        )}

        {error && <p className="error">{error}</p>}

        {canManage && ( //this button only shows if ur an admin or the educator who owns el course
          <div className="btn-row actions">
            <Link to={`/courses/${id}/edit`} className="button-link">Edit course</Link>
            <button type="button" className="btn-danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Delete course'}
            </button>
          </div>
        )}
      </div>

      {/* live sessions: the course's educator/admin can schedule and delete, students see them */}
      {(canManage || isStudent) && (
        <div className="panel sessions-panel">
          <LiveSessions courseId={id} canManage={canManage} isEnrolled={Boolean(enrollment)} />
        </div>
      )}

      {/* reviews get their own white box under the course */}
      <div className="panel reviews-panel">
        <ReviewSection courseId={id} isEnrolled={Boolean(enrollment)} />
      </div>
    </div>
  );
}

export default CourseDetails;

//The three small boxes (meta-item) show the educator, price, category
// Each has a small grey label (span), the main value (strong), and an extra detail (small), like the educator's email or the category type