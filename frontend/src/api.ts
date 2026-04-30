import axios from 'axios';

const api = axios.create({ baseURL: '/api', headers: { 'Content-Type': 'application/json' } });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function schoolApi(schoolApiBase: string) {
  const inst = axios.create({ baseURL: schoolApiBase, headers: { 'Content-Type': 'application/json' } });
  inst.interceptors.request.use((config) => {
    const token = localStorage.getItem('school_access_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });
  return inst;
}

export const getHomepage = (base: string) => schoolApi(base).get('/homepage/');
export const getAbout = (base: string) => schoolApi(base).get('/about/');
export const getAcademics = (base: string) => schoolApi(base).get('/academics/');
export const getSchoolLife = (base: string) => schoolApi(base).get('/school-life/');
export const getGallery = (base: string, categoryId?: number) =>
  schoolApi(base).get('/gallery/', { params: categoryId ? { category: categoryId } : {} });
export const getNews = (base: string) => schoolApi(base).get('/news/');
export const getNewsDetail = (base: string, slug: string) => schoolApi(base).get(`/news/${slug}/`);
export const getEventDetail = (base: string, slug: string) => schoolApi(base).get(`/events/${slug}/`);
export const getFooter = (base: string) => schoolApi(base).get('/footer/');
export const getAdmissions = (base: string) => schoolApi(base).get('/admissions/');
export const getHeroSlides = (base: string) => schoolApi(base).get('/hero-slides/');

export const submitAdmission = (base: string, data: FormData) =>
  schoolApi(base).post('/admissions/', data, { headers: { 'Content-Type': 'multipart/form-data' } });

export const submitContact = (base: string, data: object) => schoolApi(base).post('/contact/', data);
export const subscribeNewsletter = (base: string, email: string) =>
  schoolApi(base).post('/newsletter/subscribe/', { email });

export const schoolLogin = (base: string, username: string, password: string) =>
  schoolApi(base).post('/auth/login/', { username, password });

export const getPlatformOverview = () => api.get('/platform/overview/');
export const getPlatformSchools = () => api.get('/platform/schools/');
export const getPlatformSchoolDetail = (pk: number) => api.get(`/platform/schools/${pk}/`);
export const suspendSchool = (pk: number) => api.post(`/platform/schools/${pk}/suspend/`);
export const activateSchool = (pk: number) => api.post(`/platform/schools/${pk}/activate/`);
export const changeSchoolTier = (pk: number, tier: string) => api.post(`/platform/schools/${pk}/tier/`, { tier });
export const getPlatformRevenue = () => api.get('/platform/revenue/');
export const getPlans = () => api.get('/plans/');
export const registerSchool = (data: object) => api.post('/register/', data);
export const platformLogin = (username: string, password: string) =>
  api.post('/auth/login/', { username, password });

export const getSchoolStats = (base: string) => schoolApi(base).get('/stats/');
export const getSchoolProfile = (base: string) => schoolApi(base).get('/profile/');

export default api;
