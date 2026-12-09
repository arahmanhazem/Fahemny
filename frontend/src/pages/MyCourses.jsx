import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCourses, deleteCourse } from '../api/courses';
import { getUser } from '../utils/helpers';

function MyCourses() {
  const user = getUser();
  const isAdmin = user.role === 'admin';
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getCourses()
      .then((list) => {
        setCourses(isAdmin ? list : list.filter((c) => c.educator?._id === user.id));
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not reach the server'))
      .finally(() => setLoading(false));
  }, [isAdmin, user.id]);

  const handleDelete = async (course) => {
    if (!window.confirm(`Delete "${course.title}"? This can't be undone.`)) return;
    setError('');
    try {
      await deleteCourse(course._id);
      setCourses((prev) => prev.filter((c) => c._id !== course._id));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server');
    }
  };

  if (loading) return <div className="page"><p className="muted">Loading courses...</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>{isAdmin ? 'Manage courses' : 'My courses'}</h1>
        <Link to="/courses/new" className="button-link">+ New course</Link>
      </div>

      {error && <p className="error">{error}</p>}

      {courses.length === 0 ? (
        <div className="panel empty">
          <p>{isAdmin ? 'There are no courses yet.' : "You haven't created any courses yet."}</p>
        </div>
      ) : (
        <div className="panel table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                {isAdmin && <th>Educator</th>}
                <th>Price</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course._id}>
                  <td><Link to={`/courses/${course._id}`}>{course.title}</Link></td>
                  <td>{course.educationalCategory?.name || 'Uncategorized'}</td>
                  {isAdmin && <td>{course.educator?.name || 'Unknown'}</td>}
                  <td>{course.price === 0 ? 'Free' : `${course.price} EGP`}</td>
                  <td>
                    <div className="btn-row">
                      <Link to={`/courses/${course._id}/edit`} className="button-link btn-small">Edit</Link>
                      <button type="button" className="btn-danger btn-small" onClick={() => handleDelete(course)}>
                        Delete
                      </button>
                    </div>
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

export default MyCourses;