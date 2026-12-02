import { useEffect, useState } from 'react';
import api from '../api/client';

function Profile() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/profile')
      .then((res) => setUser(res.data.user || res.data))
      .catch((err) => {
        if (err.response?.status === 401) {
          setError(`Authentication error: ${err.response.data.message}`);
        } else {
          setError(err.response?.data?.message || 'Could not reach the server');
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div style={{ maxWidth: 400, margin: '40px auto' }}>
      <h1>My Profile</h1>
      <p><strong>Name:</strong> {user.name}</p>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Role:</strong> {user.role}</p>
    </div>
  );
}

export default Profile;