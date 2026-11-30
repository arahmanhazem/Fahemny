import { Link } from 'react-router-dom';
import './Home.css';
import logo from '../assets/fahemny logo.svg';

function Home() {
  return (
    <div className="home">
      <img src={logo} alt="Fahemny" className="home-logo" />
      <p>Find the right course for your school, university and year.</p>
      <Link to="/browse" className="home-button">Browse courses</Link>
    </div>
  );
}

export default Home;

//home.css bet connect el styles to this page 
//classname is how react says eno haga is a  class