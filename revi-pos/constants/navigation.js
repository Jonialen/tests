const DRAWER_ROUTE_MAP = {
  '/dashboard': { screen: 'dashboard' },
  '/products': { screen: 'products' },
  '/complements': { screen: 'complements' },
  '/users': { screen: 'users' },
  '/sales-report': { screen: 'sales-report' },
};

export const getDrawerRouteByUrl = (url) => {
  if (!url) return null;
  return DRAWER_ROUTE_MAP[url] ?? null;
};

export const getDrawerScreenNameByUrl = (url) => {
  const match = getDrawerRouteByUrl(url);
  return match?.screen ?? null;
};

export const getDrawerPathByUrl = (url) => {
  const screen = getDrawerScreenNameByUrl(url);
  return screen ? `/(drawer)/${screen}` : null;
};

export const getDefaultDrawerPath = () => '/(drawer)/dashboard';
