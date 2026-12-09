import { useEffect, useState } from 'react';
import { getCourses } from '../api/courses';
import { getCategories } from '../api/categories';
import CourseCard from '../components/CourseCard';
import CategoryTree from '../components/CategoryTree';
import { Link, useSearchParams } from 'react-router-dom';
import { getUser, canCreateCourse } from '../utils/helpers';
import { buildTree, getDescendantIds } from '../utils/categoryTree';

function Browse() {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  //courses dih el list from database w it starts empty
  //loading starts dayman b true aashan el page dayman starts by waiting
  //error red message law anyth went wrong
//search dih what el user typed in the search box 

  // the chosen category is kept in the address (?category=...)
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get('category');

const user = getUser();

  useEffect(() => {
    Promise.all([getCourses(), getCategories()])
      .then(([courseList, categoryList]) => {
        setCourses(courseList);
        setCategories(categoryList);
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not reach the server'))
      .finally(() => setLoading(false));
  }, []);

    //getCourses function asks el backend for all courses (and getCategories for the categories, at the same time)
    //then saves them if it worked
    //catch shows an error if failed
    //finally stops "Loading…" either way it worked wala failed
    //[] means do this only once

  const tree = buildTree(categories);

  // if a category is chosen, keep only its courses (including its sub-categories)
  let inCategory = courses;
  if (selectedCategory) {
    const ids = getDescendantIds(categories, selectedCategory);
    inCategory = courses.filter((c) => ids.has(c.educationalCategory?._id));
  }

  const q = search.trim().toLowerCase();
  // q is what was typed w trim to lowecase aashan masalan math w Math y match
  const visibleCourses = inCategory.filter((c) =>
    // filter betkeep el courses el bet match bas
    [c.title, c.description, c.educator?.name].some((text) => text?.toLowerCase().includes(q))
  );
  //.some means law el title aw description aw esm el educator contains q, keep the course.
  //this part runs over and over again ma3 kol letter el user bey type f el search bar and keeps updating w react redraws el page

  const selectCategory = (id) => setSearchParams(id ? { category: id } : {});
  const selectedName = categories.find((c) => c._id === selectedCategory)?.name;

  if (loading) return <div className="page"><p className="muted">Loading courses...</p></div>;
  //this shows loading courses lehad ma el data arrives and stops when it does

  return (
    <div className="page">
      <div className="page-header">
        <h1>Browse courses</h1>
        {canCreateCourse(user) && <Link to="/courses/new" className="button-link">+ New course</Link>}
      </div>
      {error && <p className="error">{error}</p>}

      <div className="browse-layout">
        <aside className="panel">
          <h2>Categories</h2>
          <div className={`tree-row ${!selectedCategory ? 'selected' : ''}`}>
            <button type="button" className="link-btn tree-name" onClick={() => selectCategory(null)}>
              All categories
            </button>
          </div>
          {tree.length > 0 ? (
            <CategoryTree nodes={tree} selectedId={selectedCategory} onSelect={selectCategory} />
          ) : (
            <p className="muted">No categories yet.</p>
          )}
        </aside>

        <section>
          <input
            className="search"
            placeholder="Search by title, description or educator"
            value={search}
            onChange={(e) => setSearch(e.target.value)} //every letter el user types updates search
          />

          <p className="muted results-count">
            {visibleCourses.length} courses{selectedName ? ` in ${selectedName}` : ''}
          </p> 

          {visibleCourses.length === 0 ? ( 
            <div className="panel empty"><p>No courses found.</p></div>
          ) : (
            <div className="course-grid">
              {visibleCourses.map((course) => (
                <CourseCard key={course._id} course={course} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

//law search didnt match ay haga fa no course found Otherwise map() goes through the list and makes one <CourseCard> for each course, passing that course in as the prop.
// w key gives each card a unique name, which React needs for lists.

export default Browse;