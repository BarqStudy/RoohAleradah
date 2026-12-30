create table if not exists public.services (
 id integer primary key check(id between 1 and 8),
 title text not null,
 description text not null
);
alter table public.services enable row level security;
revoke all on public.services from anon, authenticated;
grant select on public.services to anon, authenticated;
drop policy if exists published_services on public.services;
create policy published_services on public.services for select to anon, authenticated using(true);
insert into public.services(id,title,description) values
(1,'العلاج الطبيعي','تمارين لدعم التوازن والحركة وتقوية العضلات بما يناسب قدرات المستفيد.'),
(2,'العلاج الوظيفي','تدريب على مهارات الحياة اليومية مثل ارتداء الملابس وتناول الطعام واستخدام الأدوات.'),
(3,'النطق والتخاطب','أنشطة لتطوير فهم اللغة والتعبير عن الاحتياجات والتواصل مع الآخرين.'),
(4,'المتابعة الأسرية','متابعة تقدّم المستفيد مع أسرته ومشاركة طرق تطبيق المهارات في المنزل.'),
(5,'الخدمات النفسية','دعم المستفيد لفهم مشاعره والتعبير عنها والتعامل مع المواقف اليومية.'),
(6,'الخدمات المهنية','تدريب على مهارات عملية مثل ترتيب الأدوات وإنجاز المهام على خطوات.'),
(7,'التأهيل والترفيه','أنشطة تجمع بين اللعب والتأهيل لتنمية المشاركة والتفاعل الاجتماعي.'),
(8,'تعديل السلوك','فهم أسباب السلوك وتدريب المستفيد على بدائل إيجابية تناسب احتياجاته.')
on conflict(id) do nothing;
