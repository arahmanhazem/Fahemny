import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyEnrollments, deleteEnrollment } from '../api/enrollments';

function MyEnrollments() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    getMyEnrollments()
    //asks for the enrollment w el backend only returns beto3 el student
    //because it reads who u are men el token So there's no filtering on the frontend zay ma aamalna f el courses
      .then((list) => setEnrollments(list))
      .catch((err) => setError(err.response?.data?.message || 'Could not reach the server'))
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (enrollment) => {
    //awel haga asks if u are sure 
    //it removes el enrollment id mesh el course
    //sends DELETE /api/enrollments/:id
    //removes el row ba men el screen and keeps the others using .filter

    const title = enrollment.course?.title || 'this course';
    //awel haga we check law el course mawgood aashan law el educator/admin removed course u are enrolled in yegeelak error messahe
    //w el page mayehsalahash crashing
    if (!window.confirm(`Remove your enrollment in "${title}"?`)) return;
    setError('');
    setMessage('');
    try {
      await deleteEnrollment(enrollment._id);
      setEnrollments((prev) => prev.filter((e) => e._id !== enrollment._id));
      setMessage(`You're no longer enrolled in "${title}"`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server');
    }
  };

  if (loading) return <div className="page"><p className="muted">Loading your enrollments...</p></div>;

  return (
    <div className="page">
      <h1>My enrollments</h1>

      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      {enrollments.length === 0 ? (
        <div className="panel empty">
          <p>You haven't enrolled in any courses yet.</p>
          <p><Link to="/browse">Browse courses</Link></p>
        </div>
      ) : (
        <div className="panel table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Enrolled on</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {enrollments.map((enrollment) => (
                <tr key={enrollment._id}>
                  <td>
                    {enrollment.course ? (
                      <Link to={`/courses/${enrollment.course._id}`}>{enrollment.course.title}</Link>
                    ) : (
                      <span className="muted">This course was removed</span>
                    )}
                  </td>
                  <td>{new Date(enrollment.enrolledAt).toLocaleDateString()}</td>
                  <td className="status">{enrollment.status}</td>
                  <td>
                    <button type="button" className="btn-danger btn-small" onClick={() => handleRemove(enrollment)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default MyEnrollments;