export interface HeroSlide {
  id: number;
  title: string;
  subtitle: string;
  image: string;
  button_text: string;
  button_link: string;
}

export interface HomepageSection {
  id: number;
  welcome_title: string;
  welcome_text: string;
  mission: string;
  vision: string;
  core_values: string;
  core_values_list: string[];
}

export interface News {
  id: number;
  title: string;
  slug: string;
  content: string;
  published: string;
  is_featured: boolean;
  image?: string;
}

export interface Event {
  id: number;
  title: string;
  slug: string;
  date: string;
  time: string;
  location: string;
  description: string;
  image_url: string;
}

export interface GalleryCategory {
  id: number;
  name: string;
  description: string;
  order: number;
  images: GalleryImage[];
}

export interface GalleryImage {
  id: number;
  title: string;
  image: string;
  order: number;
  created_at: string;
  category?: number;
}

export interface Testimonial {
  id: number;
  parent_name: string;
  message: string;
  child_class: string;
}

export interface AboutPage {
  id: number;
  school_background: string;
  mission: string;
  vision: string;
  core_values: string;
  core_values_list: string[];
  proprietor_name: string;
  proprietor_message: string;
  proprietor_photo: string | null;
  why_choose_us: string;
  reasons_list: string[];
}

export interface AcademicLevel {
  id: number;
  name: string;
  order: number;
  subjects: { id: number; name: string }[];
}

export interface AcademicsPage {
  id: number;
  curriculum: string;
  teaching_approach: string;
  class_structure: string;
}

export interface AdmissionSetting {
  id: number;
  class_name: string;
  requirements: string;
  term_start: string;
  term_end: string;
}

export interface FooterData {
  id: number;
  school_name: string;
  description: string;
  address: string;
  phone: string;
  email: string;
  map_embed: string;
  facebook: string;
  instagram: string;
  twitter: string;
  youtube: string;
  whatsapp: string;
  copyright_text: string;
  quick_links: { id: number; title: string; url: string; order: number }[];
}
