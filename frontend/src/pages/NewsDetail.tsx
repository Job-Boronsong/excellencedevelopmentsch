import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getNewsDetail } from '../api';
import { useTenant } from '../contexts/TenantContext';
import { ArrowLeft, Calendar } from 'lucide-react';
import type { News } from '../types';

const T = '#c8960c';
const DARK = '#0f1f3d';

function Spinner() {
  return <div className="flex items-center justify-center h-64"><div className="spinner" /></div>;
}

export default function NewsDetail() {
  const { schoolApiBase } = useTenant();
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<News | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    getNewsDetail(schoolApiBase, slug)
      .then(r => { setPost(r.data); setLoading(false); })
      .catch(() => { setNotFound(true); setLoading(false); });
  }, [slug]);

  if (loading) return <Spinner />;

  if (notFound || !post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Article Not Found</h2>
        <Link to="/news" className="inline-flex items-center gap-2 font-semibold" style={{ color: T }}>
          <ArrowLeft className="w-4 h-4" /> Back to News
        </Link>
      </div>
    );
  }

  return (
    <div className="fade-up">
      <div className="py-14 px-4 text-white" style={{ background: `linear-gradient(135deg, ${DARK} 0%, #1a3a3a 100%)` }}>
        <div className="max-w-3xl mx-auto">
          <Link to="/news" className="inline-flex items-center gap-1.5 text-sm mb-6 opacity-75 hover:opacity-100 transition-opacity" style={{ color: '#c8960c' }}>
            <ArrowLeft className="w-4 h-4" /> Back to News
          </Link>
          <h1 className="text-3xl md:text-4xl font-black mb-4">{post.title}</h1>
          <p className="flex items-center gap-1.5 text-sm" style={{ color: T }}>
            <Calendar className="w-4 h-4" />
            {new Date(post.published).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-14">
        <div className="prose prose-gray max-w-none text-gray-600 leading-relaxed space-y-5">
          {post.content.split('\n').filter(p => p.trim()).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div className="mt-12 pt-8 border-t border-gray-100">
          <Link to="/news" className="inline-flex items-center gap-2 font-semibold" style={{ color: T }}>
            <ArrowLeft className="w-4 h-4" /> Back to All News
          </Link>
        </div>
      </div>
    </div>
  );
}
