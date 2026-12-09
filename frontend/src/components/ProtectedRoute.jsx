import { Navigate, Link } from 'react-router-dom';
import { getUser } from '../utils/helpers';

function ProtectedRoute({ roles, children }) {
  const user = getUser();

  if (!user) return <Navigate to="/login" replace />;

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="box">
        <h1>Not allowed</h1>
        <p>Your account doesn't have access to this page.</p>
        <p><Link to="/">Back to Home</Link></p>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;