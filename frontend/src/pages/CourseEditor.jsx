import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getCourse, createCourse, updateCourse } from '../api/courses';
import { getCategories } from '../api/categories';
import CourseForm from '../components/CourseForm';
import { getUser, canManageCourse } from '../utils/helpers';

function CourseEditor() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const user = getUser();

  const [categories, setCategories] = useState([]);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const requests = [getCategories()];
    if (isEdit) requests.push(getCourse(id));

    Promise.all(requests)
      .then(([categoryList, courseData]) => {
        setCategories(categoryList);
        if (courseData) setCourse(courseData);
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not reach the server'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleSubmit = async (data) => {
    setSaving(true);
    setError('');
    try {
      const saved = isEdit ? await updateCourse(id, data) : await createCourse(data);
      navigate(`/courses/${saved._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server');
      setSaving(false);
    }
  };

  if (loading) return <div className="page"><p className="muted">Loading...</p></div>;

  if (isEdit && !course) {
    return (
      <div className="box">
        <h1>Course not found</h1>
        {error && <p className="error">{error}</p>}
        <p><Link to="/browse">Back to courses</Link></p>
      </div>
    );
  }

  if (isEdit && !canManageCourse(user, course)) {
    return (
      <div className="box">
        <h1>Not allowed</h1>
        <p>You can only edit your own courses.</p>
      </div>
    );
  }

  return (
    <div className="page narrow">
      <p><Link to={isEdit ? `/courses/${id}` : '/browse'}>← Back</Link></p>
      <div className="panel">
        <h1>{isEdit ? 'Edit course' : 'New course'}</h1>
        {error && <p className="error">{error}</p>}

        {categories.length === 0 ? (
          <p className="muted">There are no categories yet. An admin needs to create one first.</p>
        ) : (
          <CourseForm
            initial={course}
            categories={categories}
            showEducatorField={!isEdit && user.role === 'admin'}
            onSubmit={handleSubmit}
            saving={saving}
            submitLabel={isEdit ? 'Save changes' : 'Create course'}
          />
        )}
      </div>
    </div>
  );
}

export default CourseEditor;