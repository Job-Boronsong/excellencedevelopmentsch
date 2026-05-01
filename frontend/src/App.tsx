import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { TenantProvider, useTenant } from './contexts/TenantContext';

import Layout from './components/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Academics from './pages/Academics';
import Admissions from './pages/Admissions';
import News from './pages/News';
import NewsDetail from './pages/NewsDetail';
import Gallery from './pages/Gallery';
import Contact from './pages/Contact';
import SchoolLife from './pages/SchoolLife';
import EventDetail from './pages/EventDetail';

import PlatformHome from './pages/platform/PlatformHome';
import Pricing from './pages/platform/Pricing';
import Register from './pages/platform/Register';

import SuperAdminLogin from './pages/superadmin/SuperAdminLogin';
import SuperAdminApp from './pages/superadmin/SuperAdminApp';

import SchoolAdminLogin from './pages/schooladmin/SchoolAdminLogin';
import SchoolDashboard from './pages/schooladmin/SchoolDashboard';
import SchoolCMS from './pages/schooladmin/SchoolCMS';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function NotFound() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', textAlign: 'center', padding: '2rem' }}>
      <div style={{ fontSize: 72, fontWeight: 900, color: '#0096c7' }}>404</div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1f2937', margin: '0.75rem 0' }}>Page Not Found</h1>
      <p style={{ color: '#6b7280', marginBottom: '2rem' }}>The page you are looking for does not exist.</p>
      <a href="/" style={{ backgroundColor: '#0096c7', color: '#fff', padding: '12px 28px', borderRadius: 9, fontWeight: 700, textDecoration: 'none', fontSize: 14 }}>Go to Home</a>
    </div>
  );
}

function AppRoutes() {
  const { mode } = useTenant();

  return (
    <Routes>
      {/* Super admin (always available) */}
      <Route path="/superadmin/login" element={<SuperAdminLogin />} />
      <Route path="/superadmin/*" element={<SuperAdminApp />} />

      {/* School admin (always available) */}
      <Route path="/school-admin/login" element={<SchoolAdminLogin />} />
      <Route path="/school-admin" element={<SchoolDashboard />} />
      <Route path="/school-admin/dashboard" element={<SchoolDashboard />} />
      <Route path="/school-admin/content" element={<SchoolCMS />} />

      {/* Platform routes */}
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/register" element={<Register />} />

      {mode === 'platform' ? (
        <>
          <Route path="/" element={<PlatformHome />} />
          <Route path="*" element={<PlatformHome />} />
        </>
      ) : (
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/academics" element={<Academics />} />
          <Route path="/admissions" element={<Admissions />} />
          <Route path="/news" element={<News />} />
          <Route path="/news/:slug" element={<NewsDetail />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/school-life" element={<SchoolLife />} />
          <Route path="/school-life/events/:slug" element={<EventDetail />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      )}
    </Routes>
  );
}

export default function App() {
  return (
    <TenantProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AppRoutes />
      </BrowserRouter>
    </TenantProvider>
  );
}
