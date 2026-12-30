-- PassAll.ng starter catalogue ONLY.
-- Intentionally contains NO questions and NO answer keys.
-- Import reviewed, rights-cleared content through the admin content workflow later.

insert into public.exams(code, name, is_active) values
  ('JAMB', 'JAMB UTME', true),
  ('WAEC', 'WAEC SSCE', true),
  ('NECO', 'NECO SSCE', true),
  ('GCE', 'WAEC GCE', true),
  ('POST_UTME', 'Post-UTME', true)
on conflict (code) do update set name = excluded.name, is_active = excluded.is_active;

insert into public.subjects(slug, name) values
  ('english-language','English Language'),
  ('mathematics','Mathematics'),
  ('biology','Biology'),
  ('chemistry','Chemistry'),
  ('physics','Physics'),
  ('economics','Economics'),
  ('government','Government'),
  ('literature-in-english','Literature in English'),
  ('geography','Geography'),
  ('agricultural-science','Agricultural Science'),
  ('commerce','Commerce'),
  ('accounting','Financial Accounting'),
  ('civic-education','Civic Education'),
  ('computer-studies','Computer Studies'),
  ('further-mathematics','Further Mathematics'),
  ('technical-drawing','Technical Drawing'),
  ('food-and-nutrition','Food and Nutrition'),
  ('yoruba','Yoruba'),
  ('igbo','Igbo'),
  ('hausa','Hausa'),
  ('christian-religious-studies','Christian Religious Studies'),
  ('islamic-studies','Islamic Studies'),
  ('visual-arts','Visual Arts'),
  ('history','History')
on conflict (slug) do update set name = excluded.name;

-- Broad subject catalogue. Exam-specific combinations can be refined in the CMS.
insert into public.exam_subjects(exam_id, subject_id, is_active)
select e.id, s.id, true
from public.exams e cross join public.subjects s
on conflict (exam_id, subject_id) do update set is_active = true;

-- No topic rows are inserted here. The content team should populate the syllabus
-- structure from verified exam syllabuses before publishing question imports.
