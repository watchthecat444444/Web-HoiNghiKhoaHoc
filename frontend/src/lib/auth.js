export function routeForUser(user) {
  const role = (user?.roles && user.roles[0]) || user?.role || 'author';
  const normalized = role === 'user' ? 'author' : role;
  switch (normalized) {
    case 'admin':
      return '/admin';
    case 'secretary':
      return '/secretary';
    case 'organizer':
      return '/organizer';
    case 'reviewer':
      return '/reviewer';
    case 'author':
    default:
      return '/author';
  }
}
