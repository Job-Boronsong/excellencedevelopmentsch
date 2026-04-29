import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getHomepage = () => api.get('/homepage/');
export const getAbout = () => api.get('/about/');
export const getAcademics = () => api.get('/academics/');
export const getSchoolLife = () => api.get('/school-life/');
export const getGallery = (categoryId?: number) =>
  api.get('/gallery/', { params: categoryId ? { category: categoryId } : {} });
export const getNews = () => api.get('/news/');
export const getNewsDetail = (slug: string) => api.get(`/news/${slug}/`);
export const getFooter = () => api.get('/footer/');
export const getAdmissions = () => api.get('/admissions/');

export const submitAdmission = (data: FormData) =>
  axios.post('/api/admissions/', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const submitContact = (data: {
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}) => api.post('/contact/', data);

export const subscribeNewsletter = (email: string) =>
  api.post('/newsletter/subscribe/', { email });

export default api;
