// Centralized route configuration
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Landing from './pages/Landing';
import Farms from './pages/Farms';
import SoilScan from './pages/SoilScan';
import Activities from './pages/Activities';
import Insights from './pages/Insights';
import Badges from './pages/Badges';
import Credits from './pages/Credits';
import Forum from './pages/Forum';
import ForumPost from './pages/ForumPost';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';

export const routes = [
  { path: '/', component: Dashboard, auth: true },
  { path: '/landing', component: Landing, auth: false },
  { path: '/login', component: Login, auth: false },
  { path: '/register', component: Register, auth: false },
  { path: '/farms', component: Farms, auth: true },
  { path: '/soil-scan', component: SoilScan, auth: true },
  { path: '/activities', component: Activities, auth: true },
  { path: '/insights', component: Insights, auth: true },
  { path: '/badges', component: Badges, auth: true },
  { path: '/credits', component: Credits, auth: true },
  { path: '/forum', component: Forum, auth: true },
  { path: '/forum/:id', component: ForumPost, auth: true },
  { path: '/settings', component: Settings, auth: true },
  { path: '*', component: NotFound, auth: false },
];

export default routes;