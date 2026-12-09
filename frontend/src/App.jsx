import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Browse from './pages/Browse';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';
import Profile from './pages/Profile';
import CourseDetails from './pages/CourseDetails';
import CourseEditor from './pages/CourseEditor';
import ProtectedRoute from './components/ProtectedRoute';
import MyCourses from './pages/MyCourses';
import Categories from './pages/Categories';

//el file dah decides eh beyban aala el screen w aala anhy address
//dah bey decide which page now shows


function App() {
  return (
    <>
      <Navbar />
      <main style={{ padding: 16 }}>
        <Routes>
          <Route path="/" element={<Home />} /> 
          <Route path="/browse" element={<Browse />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/courses/new" element={<ProtectedRoute roles={['educator', 'admin']}><CourseEditor /></ProtectedRoute>} />
          <Route path="/courses/:id" element={<CourseDetails />} />
          <Route path="/courses/:id/edit" element={<ProtectedRoute roles={['educator', 'admin']}><CourseEditor /></ProtectedRoute>} />
          <Route path="/my-courses" element={<ProtectedRoute roles={['educator', 'admin']}><MyCourses /></ProtectedRoute>} />
          <Route path="/categories" element={<Categories />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}

export default App;