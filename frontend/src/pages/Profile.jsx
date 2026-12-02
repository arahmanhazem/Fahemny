import { useEffect, useState } from 'react';
import api from '../api/client';

function Profile() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  //3 pieces of memory user aando profile data error holds el red message law haga ghalat w loading starts as true aashan el page begins by waiting for data w f el Login and Register it started false because they only load lama bendoos aala el button


  useEffect(() => {
    // this fetches el data lama el page opens 
    //useEffect runs el code baad ma el page appears on screen
    //this is how data loads automatically without a button clivk 
    api.get('/users/profile')
      .then((res) => setUser(res.data.user || res.data))
      //f the backend accepts el token,save el user. The || res.data makes it work whether the backend sends wala el user directly , el backend code sends el user directly
      .catch((err) => {
        if (err.response?.status === 401) {
          setError(`Authentication error: ${err.response.data.message}`);
          //law el backend refused check why  401 yaany not authenticated mafeesh token aw a fake/expired one
          //anything ele shows a general error
        } else {
          setError(err.response?.data?.message || 'Could not reach the server');
        }
      })
      .finally(() => setLoading(false));
  }, []);
  //[] at the end means run only once

  if (loading) return <p>Loading...</p>;
  //law still waiting -> loading
  //refused -> el red error 
  //success -> el name w email w role 
  if (error) return <div className="box"><p className="error">{error}</p></div>;
  // el page only shows one of these at a time 

  return (
    <div className="box">
      <h1>My Profile</h1>
      <p><strong>Name:</strong> {user.name}</p>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Role:</strong> {user.role}</p>
    </div>
  );
}

export default Profile;