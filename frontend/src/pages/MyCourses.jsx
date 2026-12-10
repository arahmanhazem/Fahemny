import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCourses, deleteCourse } from '../api/courses';
import { getUser } from '../utils/helpers';

function MyCourses() {
  const user = getUser(); // reads el logged in user and checks if they are an admin
  const isAdmin = user.role === 'admin';
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getCourses() //gets all the courses from the backend 
      .then((list) => {
        setCourses(isAdmin ? list : list.filter((c) => c.educator?._id === user.id)); //admins keep all the list
        // educator keeps only courses where the educator id equals their id
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not reach the server'))
      .finally(() => setLoading(false));
  }, [isAdmin, user.id]); //the values the effect depends on which react needs

  const handleDelete = async (course) => {
    if (!window.confirm(`Delete "${course.title}"? This can't be undone.`)) return; //mafs el delete zay el coursedetails handledlete
    //however hena instead of going back to another page el list betefdal odamna zay ma heya
    //filter keeps every course except the deleted one. prev means "the current list"
    setError('');
    try {
      await deleteCourse(course._id);
      setCourses((prev) => prev.filter((c) => c._id !== course._id));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server');
    }
  };

  if (loading) return <div className="page"><p className="muted">Loading courses...</p></div>;

  return ( //pnly if im an admin i can manage el courses
    <div className="page">
      <div className="page-header">
        <h1>{isAdmin ? 'Manage courses' : 'My courses'}</h1> 
        <Link to="/courses/new" className="button-link">+ New course</Link>
      </div>

      {error && <p className="error">{error}</p>}

      {courses.length === 0 ? ( //law mafeesh courses beyedy friendly message badal blank table
        <div className="panel empty">
          <p>{isAdmin ? 'There are no courses yet.' : "You haven't created any courses yet."}</p>
        </div>
      ) : (
        //dih ba el courses table el feeha el educators courses
        //only admins get the educators columns siunce the educator already knows himself
        //.map creates one row per course + el edit button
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