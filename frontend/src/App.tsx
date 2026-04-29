import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Academics from './pages/Academics';
import Admissions from './pages/Admissions';
import News from './pages/News';
import NewsDetail from './pages/NewsDetail';
import SchoolLife from './pages/SchoolLife';
import Gallery from './pages/Gallery';

function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-32 px-4 text-center">
      <h1 className="font-black text-6xl mb-4" style={{ color: '#6fbfb8' }}>404</h1>
      <h2 className="text-2xl font-bold mb-3" style={{ color: '#1e2a2a' }}>Page Not Found</h2>
      <p className="text-base mb-8" style={{ color: '#555' }}>The page you are looking for doesn't exist.</p>
      <a href="/" className="px-8 py-3 rounded-full font-bold text-sm" style={{ background: '#6fbfb8', color: '#1e2a2a' }}>
        Go Home
      </a>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/academics" element={<Academics />} />
          <Route path="/admissions" element={<Admissions />} />
          <Route path="/news" element={<News />} />
          <Route path="/news/:slug" element={<NewsDetail />} />
          <Route path="/school-life" element={<SchoolLife />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
