export interface ProfileData {
  id: string;
  full_name: string;
  headline: string;
  availability_text: string;
  intro: string;
  profile_image_url: string | null;
  profile_image_path: string | null;
  email: string;
  linkedin_url: string | null;
  github_url: string | null;
  location: string | null;
  resume_url: string | null;
  resume_path: string | null;
  resume_filename: string | null;
  stat_1_value: string | null;
  stat_1_label: string | null;
  stat_2_value: string | null;
  stat_2_label: string | null;
  stat_3_value: string | null;
  stat_3_label: string | null;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface AboutData {
  id: string;
  profile_id: string | null;
  bio_primary: string;
  bio_secondary: string | null;
  profile_image_url: string | null;
  profile_image_path: string | null;
  education_summary: string | null;
  career_interests: string | null;
  core_stack: string | null;
  location_note: string | null;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  display_order: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export type ProjectCategory = 'ml' | 'bigdata' | 'analytics';

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  category_label: string;
  description: string | null;
  metric_badge: string | null;
  highlights: string[];
  technologies: string[];
  image_url: string | null;
  image_path: string | null;
  github_url: string | null;
  demo_url: string | null;
  display_order: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface EducationItem {
  id: string;
  level: string;
  degree: string;
  institution: string;
  period: string;
  score: string | null;
  highlights: string | null;
  is_brief: boolean;
  display_order: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  year: string | null;
  description: string | null;
  certificate_url: string | null;
  certificate_path: string | null;
  display_order: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface AchievementItem {
  id: string;
  metric_value: string;
  title: string;
  description: string;
  display_order: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ContactSettings {
  id: string;
  intro_text: string;
  email: string;
  linkedin_url: string | null;
  github_url: string | null;
  location: string | null;
  availability_note: string | null;
  form_enabled: boolean;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ContactMessage {
  id: string;
  sender_name: string;
  sender_email: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export type OpportunityType =
  | 'Full-time Job'
  | 'Job'
  | 'Internship'
  | 'Freelance'
  | 'Collaboration'
  | 'Other';

export type EnquiryStatus =
  | 'New'
  | 'Reviewed'
  | 'Interested'
  | 'Replied'
  | 'Closed';

export interface PortfolioEnquiry {
  id: string;
  full_name: string;
  email: string;
  company_name: string | null;
  opportunity_title: string;
  opportunity_type: OpportunityType;
  message: string;
  website_url: string | null;
  status: EnquiryStatus;
  admin_notes: string | null;
  admin_reply: string | null;
  reply_subject: string | null;
  replied_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface NewEnquiryInput {
  full_name: string;
  email: string;
  company_name?: string;
  opportunity_title: string;
  opportunity_type: OpportunityType;
  message: string;
  website_url?: string;
}

export type DeviceType = 'Desktop' | 'Tablet' | 'Mobile';

export interface PortfolioVisit {
  id: string;
  visitor_id: string;
  session_id: string;
  page_path: string;
  referrer: string | null;
  device_type: DeviceType;
  browser: string | null;
  screen_width: number | null;
  created_at: string;
}

export interface PortfolioData {
  profile: ProfileData;
  about: AboutData;
  skills: SkillItem[];
  projects: ProjectItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  achievements: AchievementItem[];
  contact: ContactSettings;
}

export type StorageBucket =
  | 'profile-images'
  | 'project-images'
  | 'certificates'
  | 'resumes';
