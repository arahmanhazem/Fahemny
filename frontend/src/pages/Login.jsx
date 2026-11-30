import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/client';

//el flow beta3 el file dah basically User types email and password → Login page sends it → backend checks it against MongoDB → sends back a token → the page saves it → goes to Home → every later request carries the token.

function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  //form this is what was typed 
  //el different hena en form bas aandaha email w password aaks el registration aashan login bas mehtag email w password 
  //aashan el name w el role already exist f el database
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  //loading dih while sending the typed in data
  const navigate = useNavigate();
//again useState dih betedy el page memory 
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      //this takes us to el backend LoginUser code which finds user by email 
      // w compares el typed password ma3 el hashed one, if they match it creates a token and sends it lel user ma3 el info 
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      //keda 2 things have been saved f el browser token w user
      //token dah proof en u logged in, client.js attaches it automatically l kol el later request, so protected pages work
      //user holds ba info el user name w email w role
      //we used JSON.stringify aashan local storage bet store text bas mesh objects
      //aashan ne2dar l read it back later we use JSON.parse
      //localStorage stays hata law el user afal el tab so they don't have to log in again every time
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server');

     // we show whichever error el backend sends zay masalan invalid email aw wrong pass
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '40px auto', textAlign: 'center' }}>
      <h1>Login</h1>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
        <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required />
        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <p>No account? <Link to="/register">Register here</Link></p>
    </div>
  );
}
// Link to dih fazlaka yaany to switch pages without relaoding

export default Login;