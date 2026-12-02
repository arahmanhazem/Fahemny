import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <div className="box">
      <h1>Page not found</h1>
      <p>The page you're looking for doesn't exist.</p>
      <p><Link to="/">Back to Home</Link></p>
    </div>
  );
}

export default NotFound;