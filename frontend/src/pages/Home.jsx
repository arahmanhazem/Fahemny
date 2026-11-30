import { Link } from 'react-router-dom';
import './Home.css';

function Home() {
  const user = JSON.parse(localStorage.getItem('user'));
  // user? says ur name if ur logged in and a general welcome law ur not

  return (
    <div className="home">
      <div className="hero">
        <h1>{user ? `Welcome back, ${user.name}!` : 'Welcome to Fahemny فهمني'}</h1>
        <p>Find the right course for your school, university and year.</p>
        <Link to="/browse">Browse courses</Link>
      </div>

      <div className="cards">
        <div className="card">🎓 <h3>All systems</h3><p>National, IGCSE, American and university.</p></div>
        <div className="card">👩‍🏫 <h3>Trusted educators</h3><p>Every educator is approved first.</p></div>
        <div className="card">📈 <h3>Track progress</h3><p>Enroll, learn and leave reviews.</p></div>
      </div>
    </div>
  );
}

export default Home;

//home.css bet connect el styles to this page 
//classname is how react says eno haga is a  class