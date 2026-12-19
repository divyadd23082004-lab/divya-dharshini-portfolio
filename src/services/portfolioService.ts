import { DEFAULT_PORTFOLIO_DATA } from '../data/defaultPortfolio';
import { isSupabaseConfigured, requireSupabase, supabase } from '../lib/supabase';
import type {
  AboutData,
  AchievementItem,
  CertificationItem,
  ContactMessage,
  ContactSettings,
  EducationItem,
  EnquiryStatus,
  NewEnquiryInput,
  PortfolioData,
  PortfolioEnquiry,
  PortfolioVisit,
  ProfileData,
  ProjectItem,
  SkillItem,
  StorageBucket,
} from '../types/portfolio';

export interface PortfolioFetchResult {
  data: PortfolioData;
  source: 'supabase' | 'default';
  error?: string;
}

/**
 * Fetches published portfolio data for public visitors.
 * Falls back cleanly to verified default data when Supabase is not yet configured.
 */
export async function fetchPublicPortfolio(): Promise<PortfolioFetchResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: DEFAULT_PORTFOLIO_DATA, source: 'default' };
  }

  try {
    const [
      profileRes,
      aboutRes,
      skillsRes,
      projectsRes,
      educationRes,
      certsRes,
      achievementsRes,
      contactRes,
    ] = await Promise.all([
      supabase.from('profiles').select('*').eq('is_published', true).limit(1).maybeSingle(),
      supabase.from('about').select('*').eq('is_published', true).limit(1).maybeSingle(),
      supabase
        .from('skills')
        .select('*')
        .eq('is_published', true)
        .order('display_order', { ascending: true }),
      supabase
        .from('projects')
        .select('*')
        .eq('is_published', true)
        .order('display_order', { ascending: true }),
      supabase
        .from('education')
        .select('*')
        .eq('is_published', true)
        .order('display_order', { ascending: true }),
      supabase
        .from('certifications')
        .select('*')
        .eq('is_published', true)
        .order('display_order', { ascending: true }),
      supabase
        .from('achievements')
        .select('*')
        .eq('is_published', true)
        .order('display_order', { ascending: true }),
      supabase.from('contact_settings').select('*').eq('is_published', true).limit(1).maybeSingle(),
    ]);

    const firstError =
      profileRes.error ||
      aboutRes.error ||
      skillsRes.error ||
      projectsRes.error ||
      educationRes.error ||
      certsRes.error ||
      achievementsRes.error ||
      contactRes.error;

    if (firstError) {
      throw firstError;
    }

    return {
      source: 'supabase',
      data: {
        profile: (profileRes.data as ProfileData | null) ?? DEFAULT_PORTFOLIO_DATA.profile,
        about: (aboutRes.data as AboutData | null) ?? DEFAULT_PORTFOLIO_DATA.about,
        skills: (skillsRes.data as SkillItem[] | null) ?? [],
        projects: (projectsRes.data as ProjectItem[] | null) ?? [],
        education: (educationRes.data as EducationItem[] | null) ?? [],
        certifications: (certsRes.data as CertificationItem[] | null) ?? [],
        achievements: (achievementsRes.data as AchievementItem[] | null) ?? [],
        contact: (contactRes.data as ContactSettings | null) ?? DEFAULT_PORTFOLIO_DATA.contact,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to reach Supabase';
    return {
      data: DEFAULT_PORTFOLIO_DATA,
      source: 'default',
      error: message,
    };
  }
}

/**
 * Fetches all rows (published + unpublished) for the authenticated Admin Dashboard.
 */
export async function fetchAdminPortfolio(): Promise<{
  portfolio: PortfolioData;
  messages: ContactMessage[];
  enquiries: PortfolioEnquiry[];
  visits: PortfolioVisit[];
}> {
  const client = requireSupabase();

  const [
    profileRes,
    aboutRes,
    skillsRes,
    projectsRes,
    educationRes,
    certsRes,
    achievementsRes,
    contactRes,
    messagesRes,
    enquiriesRes,
    visitsRes,
  ] = await Promise.all([
    client.from('profiles').select('*').limit(1).maybeSingle(),
    client.from('about').select('*').limit(1).maybeSingle(),
    client.from('skills').select('*').order('display_order', { ascending: true }),
    client.from('projects').select('*').order('display_order', { ascending: true }),
    client.from('education').select('*').order('display_order', { ascending: true }),
    client.from('certifications').select('*').order('display_order', { ascending: true }),
    client.from('achievements').select('*').order('display_order', { ascending: true }),
    client.from('contact_settings').select('*').limit(1).maybeSingle(),
    client.from('contact_messages').select('*').order('created_at', { ascending: false }),
    client.from('portfolio_enquiries').select('*').order('created_at', { ascending: false }),
    client
      .from('portfolio_visits')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(500),
  ]);

  const errors = [
    profileRes.error,
    aboutRes.error,
    skillsRes.error,
    projectsRes.error,
    educationRes.error,
    certsRes.error,
    achievementsRes.error,
    contactRes.error,
    messagesRes.error,
  ].filter(Boolean);

  if (errors.length > 0 && errors[0]) {
    throw new Error(errors[0].message);
  }

  return {
    portfolio: {
      profile: (profileRes.data as ProfileData | null) ?? { ...DEFAULT_PORTFOLIO_DATA.profile, id: '' },
      about: (aboutRes.data as AboutData | null) ?? { ...DEFAULT_PORTFOLIO_DATA.about, id: '' },
      skills: (skillsRes.data as SkillItem[] | null) ?? [],
      projects: (projectsRes.data as ProjectItem[] | null) ?? [],
      education: (educationRes.data as EducationItem[] | null) ?? [],
      certifications: (certsRes.data as CertificationItem[] | null) ?? [],
      achievements: (achievementsRes.data as AchievementItem[] | null) ?? [],
      contact: (contactRes.data as ContactSettings | null) ?? { ...DEFAULT_PORTFOLIO_DATA.contact, id: '' },
    },
    messages: (messagesRes.data as ContactMessage[] | null) ?? [],
    enquiries: enquiriesRes.error ? [] : ((enquiriesRes.data as PortfolioEnquiry[] | null) ?? []),
    visits: visitsRes.error ? [] : ((visitsRes.data as PortfolioVisit[] | null) ?? []),
  };
}

/**
 * Storage helpers for uploading, replacing, and deleting files in Supabase Storage.
 */
function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
}

export async function uploadStorageFile(
  bucket: StorageBucket,
  file: File,
  folder = 'uploads',
  previousPath?: string | null
): Promise<{ publicUrl: string; path: string }> {
  const client = requireSupabase();
  const safeName = sanitizeFilename(file.name);
  const path = `${folder}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await client.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || undefined,
  });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  if (previousPath) {
    await client.storage.from(bucket).remove([previousPath]);
  }

  const { data } = client.storage.from(bucket).getPublicUrl(path);
  return { publicUrl: data.publicUrl, path };
}

export async function removeStorageFile(bucket: StorageBucket, path?: string | null): Promise<void> {
  if (!path) return;
  const client = requireSupabase();
  const { error } = await client.storage.from(bucket).remove([path]);
  if (error) {
    throw new Error(error.message);
  }
}

/**
 * Singleton Upserts (Profile, About, Contact Settings)
 */
export async function saveProfile(payload: Partial<ProfileData> & { id?: string }): Promise<ProfileData> {
  const client = requireSupabase();
  const cleanPayload = {
    full_name: payload.full_name,
    headline: payload.headline,
    availability_text: payload.availability_text,
    intro: payload.intro,
    profile_image_url: payload.profile_image_url,
    profile_image_path: payload.profile_image_path,
    email: payload.email,
    linkedin_url: payload.linkedin_url,
    github_url: payload.github_url,
    location: payload.location,
    resume_url: payload.resume_url,
    resume_path: payload.resume_path,
    resume_filename: payload.resume_filename,
    stat_1_value: payload.stat_1_value,
    stat_1_label: payload.stat_1_label,
    stat_2_value: payload.stat_2_value,
    stat_2_label: payload.stat_2_label,
    stat_3_value: payload.stat_3_value,
    stat_3_label: payload.stat_3_label,
    is_published: payload.is_published ?? true,
  };

  if (payload.id && !payload.id.startsWith('default-')) {
    const { data, error } = await client
      .from('profiles')
      .update(cleanPayload)
      .eq('id', payload.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ProfileData;
  }

  const { data, error } = await client.from('profiles').insert(cleanPayload).select().single();
  if (error) throw new Error(error.message);
  return data as ProfileData;
}

export async function saveAbout(payload: Partial<AboutData> & { id?: string }): Promise<AboutData> {
  const client = requireSupabase();
  const cleanPayload = {
    profile_id: payload.profile_id && !payload.profile_id.startsWith('default-') ? payload.profile_id : null,
    bio_primary: payload.bio_primary,
    bio_secondary: payload.bio_secondary,
    profile_image_url: payload.profile_image_url,
    profile_image_path: payload.profile_image_path,
    education_summary: payload.education_summary,
    career_interests: payload.career_interests,
    core_stack: payload.core_stack,
    location_note: payload.location_note,
    is_published: payload.is_published ?? true,
  };

  if (payload.id && !payload.id.startsWith('default-')) {
    const { data, error } = await client
      .from('about')
      .update(cleanPayload)
      .eq('id', payload.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as AboutData;
  }

  const { data, error } = await client.from('about').insert(cleanPayload).select().single();
  if (error) throw new Error(error.message);
  return data as AboutData;
}

export async function saveContactSettings(
  payload: Partial<ContactSettings> & { id?: string }
): Promise<ContactSettings> {
  const client = requireSupabase();
  const cleanPayload = {
    intro_text: payload.intro_text,
    email: payload.email,
    linkedin_url: payload.linkedin_url,
    github_url: payload.github_url,
    location: payload.location,
    availability_note: payload.availability_note,
    form_enabled: payload.form_enabled ?? true,
    is_published: payload.is_published ?? true,
  };

  if (payload.id && !payload.id.startsWith('default-')) {
    const { data, error } = await client
      .from('contact_settings')
      .update(cleanPayload)
      .eq('id', payload.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ContactSettings;
  }

  const { data, error } = await client.from('contact_settings').insert(cleanPayload).select().single();
  if (error) throw new Error(error.message);
  return data as ContactSettings;
}

/**
 * Collection CRUD helpers
 */
export async function upsertSkill(item: Omit<SkillItem, 'id'> & { id?: string }): Promise<SkillItem> {
  const client = requireSupabase();
  const payload = {
    name: item.name,
    category: item.category,
    display_order: item.display_order,
    is_published: item.is_published,
  };
  if (item.id) {
    const { data, error } = await client.from('skills').update(payload).eq('id', item.id).select().single();
    if (error) throw new Error(error.message);
    return data as SkillItem;
  }
  const { data, error } = await client.from('skills').insert(payload).select().single();
  if (error) throw new Error(error.message);
  return data as SkillItem;
}

export async function deleteSkill(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('skills').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function upsertProject(item: Omit<ProjectItem, 'id'> & { id?: string }): Promise<ProjectItem> {
  const client = requireSupabase();
  const payload = {
    title: item.title,
    category: item.category,
    category_label: item.category_label,
    description: item.description,
    metric_badge: item.metric_badge,
    highlights: item.highlights,
    technologies: item.technologies,
    image_url: item.image_url,
    image_path: item.image_path,
    github_url: item.github_url,
    demo_url: item.demo_url,
    display_order: item.display_order,
    is_published: item.is_published,
  };
  if (item.id) {
    const { data, error } = await client.from('projects').update(payload).eq('id', item.id).select().single();
    if (error) throw new Error(error.message);
    return data as ProjectItem;
  }
  const { data, error } = await client.from('projects').insert(payload).select().single();
  if (error) throw new Error(error.message);
  return data as ProjectItem;
}

export async function deleteProject(item: ProjectItem): Promise<void> {
  const client = requireSupabase();
  if (item.image_path) {
    await removeStorageFile('project-images', item.image_path);
  }
  const { error } = await client.from('projects').delete().eq('id', item.id);
  if (error) throw new Error(error.message);
}

export async function upsertEducation(
  item: Omit<EducationItem, 'id'> & { id?: string }
): Promise<EducationItem> {
  const client = requireSupabase();
  const payload = {
    level: item.level,
    degree: item.degree,
    institution: item.institution,
    period: item.period,
    score: item.score,
    highlights: item.highlights,
    is_brief: item.is_brief,
    display_order: item.display_order,
    is_published: item.is_published,
  };
  if (item.id) {
    const { data, error } = await client.from('education').update(payload).eq('id', item.id).select().single();
    if (error) throw new Error(error.message);
    return data as EducationItem;
  }
  const { data, error } = await client.from('education').insert(payload).select().single();
  if (error) throw new Error(error.message);
  return data as EducationItem;
}

export async function deleteEducation(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('education').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function upsertCertification(
  item: Omit<CertificationItem, 'id'> & { id?: string }
): Promise<CertificationItem> {
  const client = requireSupabase();
  const payload = {
    title: item.title,
    issuer: item.issuer,
    year: item.year,
    description: item.description,
    certificate_url: item.certificate_url,
    certificate_path: item.certificate_path,
    display_order: item.display_order,
    is_published: item.is_published,
  };
  if (item.id) {
    const { data, error } = await client
      .from('certifications')
      .update(payload)
      .eq('id', item.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as CertificationItem;
  }
  const { data, error } = await client.from('certifications').insert(payload).select().single();
  if (error) throw new Error(error.message);
  return data as CertificationItem;
}

export async function deleteCertification(item: CertificationItem): Promise<void> {
  const client = requireSupabase();
  if (item.certificate_path) {
    await removeStorageFile('certificates', item.certificate_path);
  }
  const { error } = await client.from('certifications').delete().eq('id', item.id);
  if (error) throw new Error(error.message);
}

export async function upsertAchievement(
  item: Omit<AchievementItem, 'id'> & { id?: string }
): Promise<AchievementItem> {
  const client = requireSupabase();
  const payload = {
    metric_value: item.metric_value,
    title: item.title,
    description: item.description,
    display_order: item.display_order,
    is_published: item.is_published,
  };
  if (item.id) {
    const { data, error } = await client
      .from('achievements')
      .update(payload)
      .eq('id', item.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as AchievementItem;
  }
  const { data, error } = await client.from('achievements').insert(payload).select().single();
  if (error) throw new Error(error.message);
  return data as AchievementItem;
}

export async function deleteAchievement(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('achievements').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

/**
 * Contact message submission (public) & moderation (admin)
 */
export async function submitContactMessage(payload: {
  sender_name: string;
  sender_email: string;
  message: string;
}): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('contact_messages').insert({
    sender_name: payload.sender_name.trim(),
    sender_email: payload.sender_email.trim(),
    message: payload.message.trim(),
  });
  if (error) throw new Error(error.message);
}

export async function markMessageRead(id: string, isRead: boolean): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('contact_messages').update({ is_read: isRead }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteContactMessage(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('contact_messages').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

/**
 * Professional Opportunity Enquiries (Public submit + Admin management & Edge Function reply)
 */
export async function submitPortfolioEnquiry(input: NewEnquiryInput): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('portfolio_enquiries').insert({
    full_name: input.full_name.trim(),
    email: input.email.trim(),
    company_name: input.company_name?.trim() || null,
    opportunity_title: input.opportunity_title.trim(),
    opportunity_type: input.opportunity_type,
    message: input.message.trim(),
    website_url: input.website_url?.trim() || null,
    status: 'New',
  });
  if (error) throw new Error(error.message);
}

export async function fetchPortfolioEnquiries(): Promise<PortfolioEnquiry[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('portfolio_enquiries')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as PortfolioEnquiry[] | null) ?? [];
}

export async function updatePortfolioEnquiry(
  id: string,
  updates: { status?: EnquiryStatus; admin_notes?: string | null }
): Promise<PortfolioEnquiry> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('portfolio_enquiries')
    .update(updates)
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as PortfolioEnquiry;
}

export async function deletePortfolioEnquiry(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('portfolio_enquiries').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function sendEnquiryReply(payload: {
  enquiryId: string;
  subject: string;
  replyMessage: string;
}): Promise<PortfolioEnquiry> {
  const client = requireSupabase();
  const { data, error } = await client.functions.invoke('reply-enquiry', {
    body: payload,
  });

  if (error) {
    // Extract detailed error message from Edge Function HTTP response when available
    let detailed = error.message;
    const maybeContext = (error as { context?: Response }).context;
    if (maybeContext && typeof maybeContext.json === 'function') {
      try {
        const body = (await maybeContext.json()) as { error?: string };
        if (body?.error) detailed = body.error;
      } catch {
        // Keep fallback error.message
      }
    }
    throw new Error(detailed);
  }

  const res = data as { success?: boolean; error?: string; enquiry?: PortfolioEnquiry } | null;
  if (!res?.success || !res.enquiry) {
    throw new Error(res?.error || 'Email service did not confirm reply delivery.');
  }

  return res.enquiry;
}
