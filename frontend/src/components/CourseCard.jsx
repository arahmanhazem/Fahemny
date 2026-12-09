import { Link } from 'react-router-dom';
//a link that changes the page without reloading the whole website (Navbar, CourseCard)

function CourseCard({ course }) {
  return (
    //this makes the whole course card a link w lama bendoos aaleh it opens the courses page using the course id given by mongoDb
    //uncategorized dah response law el course maloosh category
    <Link to={`/courses/${course._id}`} className="course-card"> 
      <span className="badge">{course.educationalCategory?.name || 'Uncategorized'}</span>
      <h3>{course.title}</h3>
      <p className="muted">{course.description}</p>
      <div className="course-card-footer">
        <span className="muted">by {course.educator?.name || 'Unknown educator'}</span> 
        <span className="price">{course.price === 0 ? 'Free' : `${course.price} EGP`}</span>
      </div>
    </Link>
  );
}

// benshoof el educators name w el price

export default CourseCard;
// el export allows other files to use it 