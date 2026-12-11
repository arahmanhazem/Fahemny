import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import CategoryMenu from './CategoryMenu';
//el file dah react component a reusable page you write it once w it appears f kol page 

function Navbar() {
  const navigate = useNavigate();
  useLocation(); // makes the menu refresh whenever the page changes
  const [menuOpen, setMenuOpen] = useState(false); //el navbar remembers whether the menu is open wala la ||| opens it w passes onclose 
 // down so the menu can close itself


  const user = JSON.parse(localStorage.getItem('user'));
  //reads el user data el saved in browser men el local storage
  //if no one logged in its empty

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav style={{ display: 'flex', gap: 16, padding: 16, borderBottom: '1px solid #ccc', alignItems: 'center' }}>
      <button type="button" className="menu-btn" onClick={() => setMenuOpen(true)} aria-label="Open categories">☰</button>
      <CategoryMenu open={menuOpen} onClose={() => setMenuOpen(false)} />

      <Link to="/">Home</Link>
      <Link to="/browse">Browse</Link>
      {user?.role === 'admin' && <Link to="/categories">Manage categories</Link>}
      {(user?.role === 'educator' || user?.role === 'admin') && (
        <Link to="/my-courses">{user.role === 'admin' ? 'Manage courses' : 'My courses'}</Link>
      )}
      {user?.role === 'student' && <Link to="/my-enrollments">My enrollments</Link>}
      <div style={{ marginLeft: 'auto', display: 'flex', gap: 16, alignItems: 'center' }}>
        {user ? (
          <>
            <Link to="/profile" className="avatar" title={user.name}>{user.name.charAt(0).toUpperCase()}</Link>
            <button onClick={handleLogout}>Logout</button>
          </>
          //law logged in show the user initial and Logout w if not show Login and Register
          // charAt(0) dih el betgeblena el initial w title betbayen el full name lama we hover over el initial
          //handle logout bet delete el user token men el browser
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
// link to browse dih works like a normal link bas it switches el pages without making the whole website reload 
// fa it makes el website asra3 It comes from react-router-dom, one of the toolsinstalled.
export default Navbar