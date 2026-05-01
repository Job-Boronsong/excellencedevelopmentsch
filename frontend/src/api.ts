import axios from 'axios';

const api = axios.create({ baseURL: '/api', headers: { 'Content-Type': 'application/json' } });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/**
 * Ensure the base URL ends with exactly one slash so axios's combineURLs
 * joins paths correctly: baseURL='…/school/foo/' + 'profile/' → '…/school/foo/profile/'
 */
function normaliseBase(base: string): string {
  return base.endsWith('/') ? base : `${base}/`;
}

export function schoolApi(schoolApiBase: string) {
  const inst = axios.create({ baseURL: normaliseBase(schoolApiBase), headers: { 'Content-Type': 'application/json' } });
  inst.interceptors.request.use((config) => {
    const token = localStorage.getItem('school_access_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });
  return inst;
}

export const getHomepage = (base: string) => schoolApi(base).get('homepage/');
export const getAbout = (base: string) => schoolApi(base).get('about/');
export const getAcademics = (base: string) => schoolApi(base).get('academics/');
export const getSchoolLife = (base: string) => schoolApi(base).get('school-life/');
export const getGallery = (base: string, categoryId?: number) =>
  schoolApi(base).get('gallery/', { params: categoryId ? { category: categoryId } : {} });
export const getNews = (base: string) => schoolApi(base).get('news/');
export const getNewsDetail = (base: string, slug: string) => schoolApi(base).get(`news/${slug}/`);
export const getEventDetail = (base: string, slug: string) => schoolApi(base).get(`events/${slug}/`);
export const getFooter = (base: string) => schoolApi(base).get('footer/');
export const getAdmissions = (base: string) => schoolApi(base).get('admissions/');
export const getHeroSlides = (base: string) => schoolApi(base).get('hero-slides/');

export const submitAdmission = (base: string, data: FormData) =>
  schoolApi(base).post('admissions/', data, { headers: { 'Content-Type': 'multipart/form-data' } });

export const submitContact = (base: string, data: object) => schoolApi(base).post('contact/', data);
export const subscribeNewsletter = (base: string, email: string) =>
  schoolApi(base).post('newsletter/subscribe/', { email });

export const schoolLogin = (base: string, username: string, password: string) =>
  schoolApi(base).post('auth/login/', { username, password });

export const getPlatformOverview = () => api.get('/platform/overview/');
export const getPlatformSchools = () => api.get('/platform/schools/');
export const getPlatformSchoolDetail = (pk: number) => api.get(`/platform/schools/${pk}/`);
export const suspendSchool = (pk: number) => api.post(`/platform/schools/${pk}/suspend/`);
export const activateSchool = (pk: number) => api.post(`/platform/schools/${pk}/activate/`);
export const changeSchoolTier = (pk: number, tier: string) => api.post(`/platform/schools/${pk}/tier/`, { tier });
export const getPlatformRevenue = () => api.get('/platform/revenue/');
export const getPlans = () => api.get('/plans/');
export const registerSchool = (data: object) => api.post('/register/', data);
export const paystackInlineInit = (data: object) => api.post('/billing/inline-init/', data);
export const paystackVerify = (reference: string) => api.post('/billing/verify/', { reference });
export const getPricing = (data: { tier: string; months: number; schema_name?: string }) =>
  api.post('/billing/pricing/', data);
export const getSubscription = () => api.get('/billing/subscription/');
export const cancelSubscription = () => api.post('/billing/cancel/', {});
export const recordManualPayment = (pk: number, data: object) => api.post(`/platform/schools/${pk}/record-payment/`, data);
export const setSpecialDiscount = (pk: number, discount_pct: number, note?: string) =>
  api.post(`/platform/schools/${pk}/set-discount/`, { discount_pct, note });
export const getAdminPlans = () => api.get('/platform/plans/');
export const updateAdminPlan = (pk: number, data: { name?: string; price_ghs?: number; is_active?: boolean; features?: string[] }) =>
  api.patch(`/platform/plans/${pk}/`, data);
export const deleteSchool = (pk: number) => api.delete(`/platform/schools/${pk}/delete/`);
export const platformLogin = (username: string, password: string) =>
  api.post('/auth/login/', { username, password });

export const getSchoolStats = (base: string) => schoolApi(base).get('stats/');
export const getSchoolProfile = (base: string) => schoolApi(base).get('profile/');

// ─── School Admin CMS API ────────────────────────────────────────────────────
export const adminApi = (base: string) => {
  // No default Content-Type — axios will auto-set multipart boundary for FormData
  const inst = axios.create({ baseURL: `${normaliseBase(base)}admin/` });
  inst.interceptors.request.use((config) => {
    const token = localStorage.getItem('school_access_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    if (!(config.data instanceof FormData)) {
      config.headers['Content-Type'] = 'application/json';
    }
    return config;
  });
  return inst;
};

// News
export const adminGetNews = (base: string) => adminApi(base).get('news/');
export const adminCreateNews = (base: string, data: FormData) => adminApi(base).post('news/', data);
export const adminUpdateNews = (base: string, id: number, data: FormData) => adminApi(base).put(`news/${id}/`, data);
export const adminDeleteNews = (base: string, id: number) => adminApi(base).delete(`news/${id}/`);

// Events
export const adminGetEvents = (base: string) => adminApi(base).get('events/');
export const adminCreateEvent = (base: string, data: object) => adminApi(base).post('events/', data);
export const adminUpdateEvent = (base: string, id: number, data: object) => adminApi(base).put(`events/${id}/`, data);
export const adminDeleteEvent = (base: string, id: number) => adminApi(base).delete(`events/${id}/`);

// Hero Slides
export const adminGetHeroSlides = (base: string) => adminApi(base).get('hero-slides/');
export const adminCreateHeroSlide = (base: string, data: FormData) => adminApi(base).post('hero-slides/', data);
export const adminUpdateHeroSlide = (base: string, id: number, data: FormData) => adminApi(base).put(`hero-slides/${id}/`, data);
export const adminDeleteHeroSlide = (base: string, id: number) => adminApi(base).delete(`hero-slides/${id}/`);

// Gallery
export const adminGetGallery = (base: string) => adminApi(base).get('gallery/');
export const adminAddGalleryImage = (base: string, data: FormData) => adminApi(base).post('gallery/', data);
export const adminAddGalleryCategory = (base: string, name: string, description?: string) =>
  adminApi(base).post('gallery/', { action: 'add_category', name, description: description || '' });
export const adminDeleteGalleryImage = (base: string, id: number) => adminApi(base).delete(`gallery/images/${id}/`);

// Footer / Settings
export const adminGetFooter = (base: string) => adminApi(base).get('footer/');
export const adminUpdateFooter = (base: string, data: object) => adminApi(base).put('footer/', data);
export const adminUploadLogo = (base: string, file: File) => {
  const form = new FormData();
  form.append('logo', file);
  return adminApi(base).post('footer/logo/', form, { headers: { 'Content-Type': 'multipart/form-data' } });
};
export const adminDeleteLogo = (base: string) => adminApi(base).delete('footer/logo/');

// Admissions
export const adminGetAdmissions = (base: string) => adminApi(base).get('admissions/');
export const adminUpdateAdmissionStatus = (base: string, id: number, status: string) =>
  adminApi(base).patch(`admissions/${id}/`, { status });

// Contact Messages
export const adminGetContactMessages = (base: string) => adminApi(base).get('contact-messages/');
export const adminDeleteContactMessage = (base: string, id: number) => adminApi(base).delete(`contact-messages/${id}/`);

// Homepage
export const adminGetHomepage = (base: string) => adminApi(base).get('homepage/');
export const adminUpdateHomepage = (base: string, data: object) => adminApi(base).put('homepage/', data);

// About Page
export const adminGetAbout = (base: string) => adminApi(base).get('about/');
export const adminUpdateAbout = (base: string, data: object) => adminApi(base).put('about/', data);

export default api;

// ─── ACADEMIC LEVELS ─────────────────────────────────────────────────────────
export const adminGetAcademicLevels = (base: string) => adminApi(base).get('academic-levels/');
export const adminCreateAcademicLevel = (base: string, data: object) => adminApi(base).post('academic-levels/', data);
export const adminUpdateAcademicLevel = (base: string, id: number, data: object) => adminApi(base).patch(`academic-levels/${id}/`, data);
export const adminDeleteAcademicLevel = (base: string, id: number) => adminApi(base).delete(`academic-levels/${id}/`);

export const adminCreateSubject = (base: string, name: string, levelId: number) =>
  adminApi(base).post('subjects/', { name, level_id: levelId });
export const adminDeleteSubject = (base: string, id: number) => adminApi(base).delete(`subjects/${id}/`);

// ─── ACADEMICS PAGE ───────────────────────────────────────────────────────────
export const adminGetAcademicsPage = (base: string) => adminApi(base).get('academics-page/');
export const adminUpdateAcademicsPage = (base: string, data: object) => adminApi(base).put('academics-page/', data);

// ─── ADMISSION SETTINGS ───────────────────────────────────────────────────────
export const adminGetAdmissionSettings = (base: string) => adminApi(base).get('admission-settings/');
export const adminCreateAdmissionSetting = (base: string, data: object) => adminApi(base).post('admission-settings/', data);
export const adminUpdateAdmissionSetting = (base: string, id: number, data: object) => adminApi(base).patch(`admission-settings/${id}/`, data);
export const adminDeleteAdmissionSetting = (base: string, id: number) => adminApi(base).delete(`admission-settings/${id}/`);
