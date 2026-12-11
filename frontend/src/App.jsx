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
import MyEnrollments from './pages/MyEnrollments';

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
          <Route path="/my-enrollments" element={<ProtectedRoute roles={['student']}><MyEnrollments /></ProtectedRoute>} />
          <Route path="/categories" element={<Categories />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}

export default App;


//ProtectedRoute guards it: not logged in → Login, student → Not allowed

//leh kol el routes f app.jsx?

//aashan App.jsx dah el main component the one main.jsx puts on the screen first w every other page just lives inside it

//Keeping all routes in one place makes it the map of your whole website one file tells you every address and which page it shows

//jsx
//<Route path="/browse" element={<Browse />} />
//<Route path="/courses/:id" element={<CourseDetails />} />



//You can see every page at a glance. Want to know what /my-courses shows? Look in App.jsx.
//Shared layout: the <Navbar /> sits above <Routes>, so it appears on every page, and only the part inside <Routes> changes.
//Protection in one place: you can see which pages are wrapped in ProtectedRoute and which roles are allowed.

//When the address changes, <Routes> looks through the list and shows only the one page that matches.