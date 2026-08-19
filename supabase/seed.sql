-- =====================================================================
-- InterestMatch — seed data: the interests catalogue (Step 2)
-- Run with:  npx supabase db reset   (runs migrations + this seed)
--            or paste into the Supabase SQL editor after migrating.
-- =====================================================================
-- The ids here are stable and match the local demo-mode catalogue so the
-- recommendation logic behaves identically with or without Supabase.

insert into public.interests (id, name, slug, category) values
  (1,  'AI',               'ai',                'Technology'),
  (2,  'Python',           'python',            'Technology'),
  (3,  'Robotics',         'robotics',          'Technology'),
  (4,  'Computer Vision',  'computer-vision',   'Technology'),
  (5,  'Web Development',  'web-development',   'Technology'),
  (6,  'Cybersecurity',    'cybersecurity',     'Technology'),
  (7,  'Space',            'space',             'Science'),
  (8,  'Physics',          'physics',           'Science'),
  (9,  'Biology',          'biology',           'Science'),
  (10, 'Climate',          'climate',           'Science'),
  (11, 'Photography',      'photography',       'Creative'),
  (12, 'Design',           'design',            'Creative'),
  (13, 'Illustration',     'illustration',      'Creative'),
  (14, 'Music',            'music',             'Creative'),
  (15, 'Writing',          'writing',           'Creative'),
  (16, 'Travel',           'travel',            'Lifestyle'),
  (17, 'Cooking',          'cooking',           'Lifestyle'),
  (18, 'Fitness',          'fitness',           'Lifestyle'),
  (19, 'Mindfulness',      'mindfulness',       'Lifestyle'),
  (20, 'Startups',         'startups',          'Business'),
  (21, 'Marketing',        'marketing',         'Business'),
  (22, 'Investing',        'investing',         'Business'),
  (23, 'Gaming',           'gaming',            'Entertainment'),
  (24, 'Gardening',        'gardening',         'Hobby'),
  (25, 'Woodworking',      'woodworking',       'Hobby')
on conflict (id) do nothing;
