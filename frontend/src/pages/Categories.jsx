import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../api/categories';
import { getCourses } from '../api/courses';
import CategoryTree from '../components/CategoryTree';
import { buildTree, flattenTree, getDescendantIds } from '../utils/categoryTree';
import { getUser } from '../utils/helpers';

const TYPES = ['System', 'University', 'Faculty', 'Major', 'Year', 'Grade']; //constants outside the component 
const emptyForm = { name: '', type: 'System', parentCategory: '' };

//TYPES matches the enum in the backend's EducationalCategory model exactly
//  because the backend rejects anything else. emptyForm is the blank form, reused for resetting.
//el enum is a list of fixed accepted values the filed can only be one of them and nth else is accepted

function Categories() {
  const user = getUser();
  const isAdmin = user?.role === 'admin';
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState(''); //the green success message masalan engineering added
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchData = () => Promise.all([getCategories(), getCourses()]);
  //it loads categories and courses w courses are needed to count how many are in each category
//reload runs after every add, edit or delete, so the tree shows what's really in the database.

  useEffect(() => {
    fetchData()
      .then(([categoryList, courseList]) => {
        setCategories(categoryList);
        setCourses(courseList);
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not reach the server'))
      .finally(() => setLoading(false));
  }, []);

  const reload = async () => {
    const [categoryList, courseList] = await fetchData();
    setCategories(categoryList);
    setCourses(courseList);
  };

  const tree = useMemo(() => buildTree(categories), [categories]);
  //useMemo remembers a calculated result and only recalculates lama el input beyetghayar
  //  mengherha the tree would be rebuilt on every keystroke in the form

  const courseCounts = useMemo(() => {
    const counts = {};
    courses.forEach((c) => {
      const id = c.educationalCategory?._id;
      if (id) counts[id] = (counts[id] || 0) + 1; //this counts el courses per category
    });
    return counts;
  }, [courses]);

  const parentOptions = useMemo(() => {
    const blocked = editingId ? getDescendantIds(categories, editingId) : new Set();
    return flattenTree(tree).filter(({ node }) => !blocked.has(node._id));
  }, [tree, categories, editingId]);
//these are the parent dropdown options 
// it removes the category itself law its edited and its children, because moving "GUC" under "Engineering" (its own child) would create a loop
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const startEdit = (node) => { //editing/cancelling edit
    setEditingId(node._id);
    setForm({ name: node.name, type: node.type, parentCategory: node.parentCategory || '' });
    setMessage('');
    setError('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!form.name.trim()) {
      setError('Enter a category name');
      return;
    }

    const data = {
      name: form.name.trim(),
      type: form.type,
      parentCategory: form.parentCategory || null,
    };
//or null,None (top level) has an empty value but the backend expects null for "no parent". Sending '' would cause an error.
//depending on editingId, it calls PUT (update) or POST (create).
//then it resets the form and reloads.
//Errors show the backend's message, e.g. 409 "This category already exists under this parent."
    setSaving(true);
    try {
      if (editingId) {
        await updateCategory(editingId, data);
        setMessage(`"${data.name}" updated`);
      } else {
        await createCategory(data);
        setMessage(`"${data.name}" added`);
      }
      cancelEdit();
      await reload();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (node) => {
    setError('');
    setMessage('');

    if (courseCounts[node._id]) { //1st method pf protection en u cant delete a category that has courses aashan keda they will point to nothing
      //when that category is removed
      setError(`"${node.name}" still has ${courseCounts[node._id]} course(s). Move or delete them first.`);
      return;
    }
    if (!window.confirm(`Delete the category "${node.name}"?`)) return;//dih 2nd method of protection gaya men el backend en 
    //it blocks deleting a category that has subcategories

    try {
      await deleteCategory(node._id);
      if (editingId === node._id) cancelEdit();
      setMessage(`"${node.name}" deleted`);
      await reload();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server');
    }
  };

  const renderExtra = (node) => (
    <>
      {courseCounts[node._id] > 0 && <span className="muted count">{courseCounts[node._id]}</span>}
      {isAdmin && (
        <span className="row-actions">
          <button type="button" className="link-btn" onClick={() => startEdit(node)}>Edit</button>
          <button type="button" className="link-btn danger-link" onClick={() => handleDelete(node)}>Delete</button>
        </span>
      )}
    </>
  );

  if (loading) return <div className="page"><p className="muted">Loading categories...</p></div>;

  return (
    <div className="page">
      <h1>Categories</h1>

      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      <div className={isAdmin ? 'categories-layout' : ''}>
        <section className="panel">
          <p className="muted hint">Click a category to see its courses.</p>
          {tree.length > 0 ? (
            <CategoryTree
              nodes={tree}
              selectedId={editingId}
              onSelect={(id) => navigate(`/browse?category=${id}`)}
              renderExtra={renderExtra}
            />
          ) : (
            <p className="muted">No categories yet.</p>
          )}
        </section>

        {isAdmin && (
          <aside className="panel">
            <h2>{editingId ? 'Edit category' : 'Add a category'}</h2>
            <form onSubmit={handleSubmit} className="form-grid">
              <label>
                Name
                <input name="name" value={form.name} onChange={handleChange} placeholder="Engineering" />
              </label>
              <label>
                Type
                <select name="type" value={form.type} onChange={handleChange}>
                  {TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label>
                Parent category
                <select name="parentCategory" value={form.parentCategory} onChange={handleChange}>
                  <option value="">None (top level)</option>
                  {parentOptions.map(({ node, depth }) => (
                    <option key={node._id} value={node._id}>
                      {'\u00A0\u00A0'.repeat(depth * 2)}{node.name} ({node.type})
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add category'}
              </button>
              {editingId && (
                <button type="button" className="btn-secondary" onClick={cancelEdit}>Cancel</button>
              )}
            </form>
          </aside>
        )}
      </div>
    </div>
  );
}

export default Categories;