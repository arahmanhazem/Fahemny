import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getCategories } from '../api/categories';
import CategoryTree from './CategoryTree';
import { buildTree } from '../utils/categoryTree';

function CategoryMenu({ open, onClose }) { //open whether to show el menu aw la w onClose function bete2felo
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  //It reads ?category=... from the address so the current category is highlighted in the menu
  const navigate = useNavigate();

  // runs every time open changes
  // if the menu is closed  do nothing w If it just opened, load the categories fresh so ones an admin just added appear
  useEffect(() => { 
    if (!open) return;
    getCategories()
      .then((list) => setCategories(list))
      .catch((err) => setError(err.response?.data?.message || 'Could not reach the server'));
  }, [open]);

  const goTo = (id) => {
    navigate(id ? `/browse?category=${id}` : '/browse'); //lama bendoos aala category it takes us to browse w bete2fel el menu
    onClose();
  };

  return (
    <>
      <div className={`menu-overlay ${open ? 'show' : ''}`} onClick={onClose} />

      <aside className={`category-menu ${open ? 'open' : ''}`}>
        <div className="menu-header">
          <span>Categories</span>
          <button type="button" className="link-btn" onClick={onClose} aria-label="Close menu">✕</button>
        </div>

        {error && <p className="error">{error}</p>}

        <div className="tree-row">
          <button type="button" className="link-btn tree-name" onClick={() => goTo(null)}>
            All courses
          </button>
        </div>

        <CategoryTree //it reuses the same tree component bas with branches closed at first
          nodes={buildTree(categories)}
          selectedId={searchParams.get('category')}
          onSelect={goTo}
          startOpen={false}
        />
      </aside>
    </>
  );
}

export default CategoryMenu;