-- 002_seed_verified_data.sql
-- Verified portfolio seed data for Divya Dharshini V.
-- Contains only verified qualifications, skills, projects, certifications, and achievements.
-- Missing details (such as SSLC or extra project descriptions) can be added via /admin.

-- Insert Profile if empty
INSERT INTO public.profiles (
  full_name,
  headline,
  availability_text,
  intro,
  profile_image_url,
  email,
  linkedin_url,
  github_url,
  location,
  stat_1_value,
  stat_1_label,
  stat_2_value,
  stat_2_label,
  stat_3_value,
  stat_3_label,
  is_published
)
SELECT
  'Divya Dharshini V.',
  'Data Science | Data Analytics | AI/ML | Python',
  'Open to entry-level opportunities',
  'M.Sc. Data Science postgraduate skilled in Python, SQL, Machine Learning, and Big Data technologies. I turn raw data into predictive models, customer insights, and clear business dashboards.',
  '/images/profile-photo.png',
  'divyadd23082004@gmail.com',
  'https://linkedin.com/in/divya-dharshini-v-a429863ab',
  'https://github.com/divyadd23082004-lab',
  'Chennai, India',
  '8.39 CGPA',
  'M.Sc. Data Science',
  '90%+',
  'ML Model Accuracy',
  '7th Rank',
  'of 1,000+ Students',
  true
WHERE NOT EXISTS (SELECT 1 FROM public.profiles);

-- Insert About if empty
INSERT INTO public.about (
  bio_primary,
  bio_secondary,
  profile_image_url,
  education_summary,
  career_interests,
  core_stack,
  location_note,
  is_published
)
SELECT
  'I am an M.Sc. Data Science postgraduate at VIT Chennai with strong foundations in Python, SQL, Machine Learning, Statistics, and Data Analysis, along with hands-on exposure to Big Data technologies such as Hadoop and Spark.',
  'My work focuses on data cleaning, exploratory data analysis, visualization, predictive modeling, and customer analytics. I am seeking entry-level opportunities across Data Science, Data Analytics, AI/ML, Python Development, and Business Analytics.',
  '/images/profile-photo.png',
  'M.Sc. Data Science, VIT Chennai (2025–2027) • B.Sc. Computer Science (2022–2025)',
  'Data Science, Data Analytics, AI/ML & Business Analytics',
  'Python, SQL, Scikit-learn, TensorFlow, Hadoop, Spark, Power BI',
  'Chennai, India • Open to Relocation',
  true
WHERE NOT EXISTS (SELECT 1 FROM public.about);

-- Insert Skills if empty
INSERT INTO public.skills (name, category, display_order, is_published)
SELECT v.name, v.category, v.display_order, true
FROM (
  VALUES
    ('Python', 'Programming & Databases', 1),
    ('SQL', 'Programming & Databases', 2),
    ('Java', 'Programming & Databases', 3),
    ('MySQL', 'Programming & Databases', 4),
    ('GitHub', 'Programming & Databases', 5),
    ('Scikit-learn', 'Machine Learning & AI', 6),
    ('TensorFlow', 'Machine Learning & AI', 7),
    ('NLP', 'Machine Learning & AI', 8),
    ('OpenCV', 'Machine Learning & AI', 9),
    ('Hadoop', 'Big Data & Data Processing', 10),
    ('Spark', 'Big Data & Data Processing', 11),
    ('Pandas', 'Big Data & Data Processing', 12),
    ('NumPy', 'Big Data & Data Processing', 13),
    ('Power BI', 'Analytics & Tools', 14),
    ('Excel', 'Analytics & Tools', 15),
    ('Matplotlib', 'Analytics & Tools', 16),
    ('Jupyter Notebook', 'Analytics & Tools', 17)
) AS v(name, category, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.skills);

-- Insert Projects if empty (strictly verified details only)
INSERT INTO public.projects (
  title,
  category,
  category_label,
  description,
  metric_badge,
  highlights,
  technologies,
  display_order,
  is_published
)
SELECT v.title, v.category, v.category_label, v.description, v.metric_badge, v.highlights, v.technologies, v.display_order, true
FROM (
  VALUES
    (
      'Smart Retail Demand Forecasting & Inventory Optimization System',
      'ml',
      'Forecasting & ML',
      NULL,
      NULL,
      ARRAY[]::text[],
      ARRAY['Python']::text[],
      1
    ),
    (
      'Retail Customer Analytics Using Hadoop and Spark',
      'bigdata',
      'Big Data Analytics',
      NULL,
      NULL,
      ARRAY[]::text[],
      ARRAY['Hadoop', 'Spark']::text[],
      2
    ),
    (
      'Real-Time Term Deposit Prediction Using Machine Learning',
      'analytics',
      'Predictive Analytics',
      'Machine learning pipeline identifying customers likely to subscribe to term deposits, paired with customer analysis and visualization techniques to improve marketing efficiency.',
      '90%+ Accuracy',
      ARRAY[
        'Achieved over 90% prediction accuracy in identifying customers likely to subscribe to term deposits using machine learning.',
        'Implemented customer analysis and visualization techniques, reducing manual targeting efforts by 75% and improving marketing efficiency.'
      ]::text[],
      ARRAY['Python', 'Pandas', 'NumPy', 'Scikit-learn', 'Random Forest', 'Matplotlib', 'Excel']::text[],
      3
    )
) AS v(title, category, category_label, description, metric_badge, highlights, technologies, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.projects);

-- Insert Education if empty (SSLC intentionally omitted until verified via Admin Dashboard)
INSERT INTO public.education (
  level,
  degree,
  institution,
  period,
  score,
  highlights,
  is_brief,
  display_order,
  is_published
)
SELECT v.level, v.degree, v.institution, v.period, v.score, v.highlights, v.is_brief, v.display_order, true
FROM (
  VALUES
    (
      'Postgraduate',
      'M.Sc. Data Science',
      'Vellore Institute of Technology (VIT), Chennai',
      '2025 – 2027 (Pursuing)',
      'CGPA: 8.39/10',
      'Machine Learning, Big Data Analytics, Statistical Modeling & Python',
      false,
      1
    ),
    (
      'Undergraduate',
      'B.Sc. Computer Science',
      'Arumugham Palaniguru Arts and Science College for Women',
      '2022 – 2025',
      'CGPA: 8.36/10',
      'Core Computer Science, Database Systems, Programming & Mathematics',
      false,
      2
    ),
    (
      'HSC',
      'Higher Secondary Certificate (HSC)',
      'TNPMMAN Girls Higher Secondary School',
      '2021 – 2022',
      '78.8%',
      NULL,
      true,
      3
    )
) AS v(level, degree, institution, period, score, highlights, is_brief, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.education);

-- Insert Certifications if empty (verified from resume)
INSERT INTO public.certifications (title, issuer, year, description, display_order, is_published)
SELECT v.title, v.issuer, v.year, v.description, v.display_order, true
FROM (
  VALUES
    ('Software Testing', 'Besant Technologies', NULL, 'Certification in software testing methodologies and quality assurance.', 1),
    ('Frontend Development (Industrial Visit)', 'Abserve Tech', NULL, 'Industrial visit certification covering frontend web development practices.', 2),
    ('Software Development (Industrial Visit)', 'G2G Technologies', NULL, 'Industrial visit certification covering software development workflows.', 3),
    ('Workshop on AI in Daily Life, ChatGPT, and Top Programming Languages', 'U Can Solution & Tech Fever Tablet', NULL, 'Hands-on technical workshop on practical AI tools and programming languages.', 4)
) AS v(title, issuer, year, description, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.certifications);

-- Insert Achievements if empty (verified from resume)
INSERT INTO public.achievements (metric_value, title, description, display_order, is_published)
SELECT v.metric_value, v.title, v.description, v.display_order, true
FROM (
  VALUES
    ('7th Rank', 'Top 1% Assessment Ranking', 'Secured 7th Rank out of 1,000+ students.', 1),
    ('2nd & 3rd', 'Quiz Competition Prizes', 'Won 2nd and 3rd prizes in Quiz Competitions.', 2)
) AS v(metric_value, title, description, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.achievements);

-- Insert Contact Settings if empty
INSERT INTO public.contact_settings (
  intro_text,
  email,
  linkedin_url,
  github_url,
  location,
  availability_note,
  form_enabled,
  is_published
)
SELECT
  'Actively seeking entry-level opportunities in Data Science, Data Analytics, AI/ML, Python Development, and Business Analytics.',
  'divyadd23082004@gmail.com',
  'https://linkedin.com/in/divya-dharshini-v-a429863ab',
  'https://github.com/divyadd23082004-lab',
  'Chennai, India',
  'Open to internships & full-time entry-level roles',
  true,
  true
WHERE NOT EXISTS (SELECT 1 FROM public.contact_settings);
