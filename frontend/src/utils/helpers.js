// the logged-in user saved at login ({ id, name, email, role }), or null
export function getUser() {
  return JSON.parse(localStorage.getItem('user'));
}

// educators and admins can create courses
export function canCreateCourse(user) {
  return user?.role === 'educator' || user?.role === 'admin';
}

// admins can manage every course, educators only their own
export function canManageCourse(user, course) {
  if (!user || !course) return false;
  if (user.role === 'admin') return true;
  return user.role === 'educator' && course.educator?._id === user.id;
}