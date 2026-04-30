"""
Seed realistic content for Torrential Academy tenant.
Run: python manage.py seed_school_content
"""
from django.core.management.base import BaseCommand
from django_tenants.utils import schema_context


SCHEMA = 'torrentialacademy'


class Command(BaseCommand):
    help = 'Seed sample content for Torrential Academy'

    def handle(self, *args, **options):
        with schema_context(SCHEMA):
            self._seed_footer()
            self._seed_homepage()
            self._seed_about()
            self._seed_academics()
            self._seed_news()
            self._seed_events()
            self._seed_gallery()
            self._seed_admission_settings()
            self._seed_testimonials()
        self.stdout.write(self.style.SUCCESS('✅ Torrential Academy content seeded successfully.'))

    # ─────────────────────────────────────────────────────────────
    def _seed_footer(self):
        from core.models import Footer, FooterQuickLink
        footer, _ = Footer.objects.update_or_create(
            school_name='Torrential Academy',
            defaults={
                'description': 'A premier early-childhood-through-JHS institution in Accra, dedicated to academic excellence, character development, and shaping well-rounded global citizens.',
                'address': 'P.O. Box AT 123, Achimota, Accra, Greater Accra Region, Ghana',
                'phone': '+233 30 000 1234',
                'email': 'info@torrentialacademy.com',
                'whatsapp': '+233300001234',
                'facebook': 'https://facebook.com/torrentialacademy',
                'instagram': 'https://instagram.com/torrentialacademy',
                'twitter': '',
                'youtube': '',
                'copyright_text': '© 2026 Torrential Academy. All rights reserved.',
            }
        )
        if not footer.quick_links.exists():
            links = [
                ('Home', '/'),
                ('About Us', '/about'),
                ('Academics', '/academics'),
                ('Admissions', '/admissions'),
                ('News & Events', '/news'),
                ('Gallery', '/gallery'),
                ('Contact Us', '/contact'),
            ]
            for i, (title, url) in enumerate(links):
                FooterQuickLink.objects.get_or_create(footer=footer, title=title, defaults={'url': url, 'order': i})
        self.stdout.write('  Footer ✓')

    # ─────────────────────────────────────────────────────────────
    def _seed_homepage(self):
        from core.models import HomepageSection, HeroSlide
        HomepageSection.objects.update_or_create(
            pk=1,
            defaults={
                'welcome_title': 'Welcome to Torrential Academy',
                'welcome_text': (
                    'Established in 2000, Torrential Academy is one of Accra\'s leading private schools, '
                    'offering a world-class education from Creche through Junior High School. '
                    'We combine rigorous academics with a nurturing environment to help every child '
                    'discover their unique potential and develop the character needed to thrive in a rapidly changing world.'
                ),
                'mission': (
                    'To provide an exceptional, student-centred education that fosters critical thinking, '
                    'creativity, and a love of learning — equipping our graduates to excel in senior high '
                    'school and beyond.'
                ),
                'vision': (
                    'To be the most trusted and transformative school community in Ghana, producing '
                    'confident, compassionate, and globally competitive citizens.'
                ),
                'core_values': 'Excellence, Integrity, Respect, Innovation, Community',
            }
        )

        FALLBACK_IMAGES = [
            'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1400&q=80',
            'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=1400&q=80',
            'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1400&q=80',
        ]

        slides_data = [
            {
                'title': 'Empowering the Next Generation of Leaders',
                'subtitle': 'A premier school in Ghana dedicated to academic excellence, character development, and shaping well-rounded global citizens.',
                'button_text': 'Apply Now',
                'button_link': '/admissions',
                'image_url': FALLBACK_IMAGES[0],
            },
            {
                'title': 'Where Every Child Discovers Their Potential',
                'subtitle': 'From Creche to JHS 3 — nurturing young minds with a curriculum built for the 21st century.',
                'button_text': 'Discover Our School',
                'button_link': '/about',
                'image_url': FALLBACK_IMAGES[1],
            },
            {
                'title': 'Admissions Open \u2014 2025/2026 Academic Year',
                'subtitle': 'Limited spaces available across all levels. Join our growing family of high-achieving students today.',
                'button_text': 'View Requirements',
                'button_link': '/admissions',
                'image_url': FALLBACK_IMAGES[2],
            },
        ]

        # Primary pass: update or create by exact title
        for slide in slides_data:
            HeroSlide.objects.update_or_create(
                title=slide['title'],
                defaults={
                    'subtitle': slide['subtitle'],
                    'button_text': slide['button_text'],
                    'button_link': slide['button_link'],
                    'image_url': slide['image_url'],
                    'image': None,  # always clear stale uploaded file references
                }
            )

        # Safety pass: any slide still missing an image_url gets a fallback.
        # Also clears the image field so the serializer never tries a non-existent file.
        # This handles: title-mismatch slides, CMS-added slides with uploaded files lost on redeploy.
        import os
        for i, slide in enumerate(HeroSlide.objects.order_by('id')):
            needs_save = False
            # Check if the uploaded file is missing from disk
            if slide.image and slide.image.name:
                try:
                    file_missing = not slide.image.storage.exists(slide.image.name)
                except Exception:
                    file_missing = True
                if file_missing:
                    slide.image = None
                    needs_save = True
            # Assign image_url fallback if none set
            if not slide.image_url:
                slide.image_url = FALLBACK_IMAGES[i % len(FALLBACK_IMAGES)]
                needs_save = True
            if needs_save:
                slide.save(update_fields=['image', 'image_url'])

        self.stdout.write('  Homepage + Hero Slides \u2713')

    # ─────────────────────────────────────────────────────────────
    def _seed_about(self):
        from core.models import AboutPage, Testimonial
        AboutPage.objects.update_or_create(
            pk=1,
            defaults={
                'school_background': (
                    'Founded in 2000 by a group of passionate educators and community leaders, '
                    'Torrential Academy began as a small nursery school in Achimota with a single vision: '
                    'to provide the highest quality education to every child, regardless of background.\n\n'
                    'Over the past two decades, we have grown into a full-fledged institution serving over 500 '
                    'students from Creche through Junior High School. Our alumni are represented in the top Senior '
                    'High Schools across Ghana and have consistently achieved outstanding BECE results.\n\n'
                    'We are proud of our diverse school community — students, teachers, parents and alumni — '
                    'who together create a vibrant, supportive and ambitious learning environment.'
                ),
                'mission': (
                    'To provide an exceptional, student-centred education that fosters critical thinking, '
                    'creativity, and a love of learning — equipping our graduates to excel in senior high school and beyond.'
                ),
                'vision': (
                    'To be the most trusted and transformative school community in Ghana, producing confident, '
                    'compassionate, and globally competitive citizens.'
                ),
                'core_values': 'Excellence, Integrity, Respect, Innovation, Community, Discipline',
                'proprietor_name': 'Mrs. Akosua Mensah-Torrential',
                'proprietor_message': (
                    'Education is the most powerful investment a society can make in its future. '
                    'At Torrential Academy, we believe that every child is gifted and capable of extraordinary things '
                    'when placed in the right environment and guided by caring, competent educators.\n\n'
                    'Since founding this school over twenty years ago, my constant prayer has been to see each '
                    'student walk out of our gates not just with certificates, but with character, confidence, '
                    'and a burning desire to make their world better.\n\n'
                    'We invite you to join our family. Together, we will build something extraordinary.'
                ),
                'why_choose_us': (
                    'Consistent top-10 BECE results in the Greater Accra Region|'
                    'Small class sizes (maximum 25 students) ensuring individual attention|'
                    'Experienced and certified teaching staff with continuous professional development|'
                    'Modern ICT lab, science laboratory, and well-stocked library|'
                    'Safe, secure, and nurturing campus environment|'
                    'After-school clubs: robotics, debate, drama, football, and more|'
                    'Regular parent-teacher engagements and transparent communication|'
                    'Strong alumni network with placements in top SHS schools nationwide'
                ),
            }
        )
        self.stdout.write('  About Page ✓')

    # ─────────────────────────────────────────────────────────────
    def _seed_academics(self):
        from core.models import AcademicsPage, AcademicLevel, Subject

        AcademicsPage.objects.update_or_create(
            pk=1,
            defaults={
                'curriculum': (
                    'Torrential Academy follows the Ghana Education Service (GES) curriculum, enriched with '
                    'additional content in STEM, ICT, and critical thinking. Our programmes span from Creche '
                    'through Junior High School (JHS 3), providing a seamless educational journey.\n\n'
                    'We supplement the standard curriculum with international best practices, including project-based '
                    'learning, inquiry-driven lessons, and regular external assessments to benchmark our students '
                    'against national and regional standards.'
                ),
                'teaching_approach': (
                    'Our teachers are trained facilitators, not just instructors. We use a learner-centred '
                    'approach where students actively participate in their own learning through discovery, '
                    'discussion, and doing.\n\n'
                    'Every classroom integrates technology, and our teachers receive ongoing professional '
                    'development to stay current with modern pedagogical practices. We believe in differentiated '
                    'instruction — meeting each student at their level and moving them forward.'
                ),
                'class_structure': (
                    'Creche (Ages 1–2) → Nursery (Ages 2–3) → KG 1 (Ages 3–4) → KG 2 (Ages 4–5) → '
                    'Primary 1–6 (Ages 5–11) → JHS 1–3 (Ages 12–15)'
                ),
            }
        )

        levels = [
            ('Early Childhood (Creche & Nursery)', 0, ['Phonics & Early Reading', 'Number Concepts', 'Creative Arts', 'Motor Skills Development', 'Environmental Studies']),
            ('Kindergarten (KG 1 & KG 2)', 1, ['Literacy & Reading', 'Numeracy', 'Science Exploration', 'Creative Arts & Craft', 'Physical Education', 'Religious & Moral Education']),
            ('Lower Primary (P1 – P3)', 2, ['English Language', 'Mathematics', 'Integrated Science', 'Our World & Our People', 'Creative Arts', 'Physical Education', 'French (Introductory)', 'Religious & Moral Education']),
            ('Upper Primary (P4 – P6)', 3, ['English Language', 'Mathematics', 'Science', 'Social Studies', 'ICT', 'Creative Arts', 'French', 'Religious & Moral Education', 'Physical Education']),
            ('Junior High School (JHS 1 – JHS 3)', 4, ['English Language', 'Core Mathematics', 'Integrated Science', 'Social Studies', 'ICT', 'French', 'Business Studies', 'Visual Arts / Home Economics', 'Physical Education']),
        ]

        for name, order, subjects in levels:
            level, _ = AcademicLevel.objects.get_or_create(name=name, defaults={'order': order})
            for subj in subjects:
                Subject.objects.get_or_create(name=subj, level=level)

        self.stdout.write('  Academics ✓')

    # ─────────────────────────────────────────────────────────────
    def _seed_news(self):
        from core.models import News
        articles = [
            {
                'title': 'Torrential Academy Achieves Outstanding BECE 2024 Results',
                'image_url': 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&q=80',
                'content': (
                    'We are thrilled to announce that our JHS 3 graduating class of 2024 has achieved '
                    'remarkable results in the Basic Education Certificate Examination (BECE). '
                    '98% of our candidates passed with flying colours, with over 70% gaining aggregate 6–15 '
                    '— placing them among the top performers in the Greater Accra Region.\n\n'
                    'A special commendation goes to Master Emmanuel Asante and Miss Abena Frimpong, '
                    'who each achieved perfect aggregate 6 results across all subjects.\n\n'
                    '"This is a testament to the hard work of our students, the dedication of our teachers, '
                    'and the unwavering support of our parent community," said Mrs. Mensah-Torrential, '
                    'the school\'s proprietor.\n\n'
                    'We congratulate all our graduates and wish them the very best as they transition to '
                    'Senior High School.'
                ),
                'is_active': True,
                'is_featured': True,
            },
            {
                'title': 'Inter-School Science & Maths Quiz Championship — 2nd Place!',
                'image_url': 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=800&q=80',
                'content': (
                    'Our talented pupils represented Torrential Academy with distinction at this year\'s '
                    'Greater Accra Inter-School Science and Mathematics Quiz Championship held at Achimota School.\n\n'
                    'Competing against 32 other schools, our team of three — drawn from JHS 2 — fought through '
                    'four rounds to finish as runners-up, answering some of the most challenging mathematics '
                    'and general science questions posed to any year group.\n\n'
                    'The team will receive their silver trophy and certificates at a special assembly next week. '
                    'Training for next year\'s championship begins in January — interested students should speak '
                    'to their class teacher to register for the selection process.'
                ),
                'is_active': True,
                'is_featured': True,
            },
            {
                'title': 'Annual Speech & Prize-Giving Day — Save the Date!',
                'image_url': 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80',
                'content': (
                    'Parents, guardians and students are cordially invited to our Annual Speech and '
                    'Prize-Giving Day Ceremony, scheduled for Saturday, 14th June 2026, at the school\'s '
                    'main assembly ground.\n\n'
                    'This prestigious event will celebrate the outstanding achievements of our students '
                    'across academics, sports, and the arts. Awards will be presented in categories including '
                    'Best Academic Performance, Most Improved Student, Sports Champion, and the '
                    'prestigious Proprietor\'s Award for overall excellence.\n\n'
                    'Gates open at 9:00 AM. The ceremony begins at 10:00 AM sharp. '
                    'Dress code: School uniform for students; smart casual for guests.\n\n'
                    'Kindly collect your invitation cards from the school office by 6th June 2026.'
                ),
                'is_active': True,
                'is_featured': True,
            },
            {
                'title': 'New Computer Lab Officially Commissioned',
                'image_url': 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&q=80',
                'content': (
                    'Torrential Academy is proud to announce the commissioning of our brand-new, '
                    'fully-equipped Computer Laboratory — a major milestone in our commitment to '
                    '21st century education.\n\n'
                    'The lab features 30 high-performance desktop computers, a high-speed fibre internet '
                    'connection, an interactive smartboard, and licensed educational software including '
                    'Microsoft Office 365 Education and coding tools for all levels.\n\n'
                    'The facility was officially opened by the Ghana Education Service District Director '
                    'and is now fully operational for all classes from Primary 4 through JHS 3. '
                    'Younger classes will access dedicated, age-appropriate digital learning tablets '
                    'within their classrooms.\n\n'
                    'ICT is no longer optional — it is a core life skill, and we are committed to '
                    'ensuring every Torrential student is digitally confident.'
                ),
                'is_active': True,
                'is_featured': False,
            },
            {
                'title': 'Admissions Open — 2025/2026 Academic Year',
                'image_url': 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80',
                'content': (
                    'Torrential Academy is now accepting applications for the 2025/2026 academic year '
                    'across all levels from Creche through JHS 3.\n\n'
                    'Spaces are strictly limited — we maintain small class sizes to ensure every child '
                    'receives the attention they deserve. Applications are reviewed on a rolling basis '
                    'and offers will be made to successful candidates as spaces are filled.\n\n'
                    'To apply, visit the Admissions page on our website or collect an application form '
                    'from the school office. Required documents include the child\'s birth certificate, '
                    'most recent school report (if applicable), and a passport photograph.\n\n'
                    'For enquiries, contact us at info@torrentialacademy.com or call +233 30 000 1234.'
                ),
                'is_active': True,
                'is_featured': False,
            },
        ]
        for article in articles:
            obj, created = News.objects.get_or_create(title=article['title'], defaults={
                'content': article['content'],
                'image_url': article.get('image_url', ''),
                'is_active': article['is_active'],
                'is_featured': article['is_featured'],
            })
            if not created and not obj.image_url and article.get('image_url'):
                obj.image_url = article['image_url']
                obj.save(update_fields=['image_url'])
        self.stdout.write('  News ✓')

    # ─────────────────────────────────────────────────────────────
    def _seed_events(self):
        from core.models import Event
        import datetime
        events = [
            {
                'title': 'Annual Speech & Prize-Giving Day',
                'date': datetime.date(2026, 6, 14),
                'time': '10:00 AM – 1:00 PM',
                'location': 'Main Assembly Ground, Torrential Academy',
                'description': (
                    'Our flagship annual ceremony celebrating academic and extra-curricular excellence. '
                    'Awards will be presented in categories including Best Academic Performance, '
                    'Most Improved Student, Sports Champion, and the prestigious Proprietor\'s Award '
                    'for overall excellence.\n\n'
                    'Gates open at 9:00 AM. The ceremony begins at 10:00 AM sharp. '
                    'Dress code: School uniform for students; smart casual for guests.\n\n'
                    'All parents and guardians are warmly invited. '
                    'Kindly collect your invitation cards from the school office by 6th June 2026.'
                ),
                'image_url': 'https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?w=1200&q=80',
            },
            {
                'title': 'Inter-House Sports Day',
                'date': datetime.date(2026, 5, 23),
                'time': '8:00 AM – 4:00 PM',
                'location': 'School Sports Field, Torrential Academy',
                'description': (
                    'A full day of athletic competitions between our four houses — Volta, Densu, Ankobra, and Tano. '
                    'Events include sprints, relay races, long jump, shot put, tug-of-war, and team games.\n\n'
                    'Parents and guardians are encouraged to attend and cheer on their child\'s house. '
                    'Light refreshments will be available for purchase on the field.\n\n'
                    'Students should come dressed in their house colours. '
                    'All students must bring a water bottle and apply sunscreen.'
                ),
                'image_url': 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=1200&q=80',
            },
            {
                'title': 'Parent-Teacher Conference — Term 3',
                'date': datetime.date(2026, 5, 9),
                'time': '9:00 AM – 3:00 PM',
                'location': 'Classrooms, Torrential Academy',
                'description': (
                    'One-on-one consultations between parents and class teachers to discuss academic progress '
                    'and set goals for the final term.\n\n'
                    'Each consultation slot is 15 minutes. Please book your slot at the school office or '
                    'via the school WhatsApp line by 5th May 2026. Walk-in slots may be available but '
                    'are not guaranteed.\n\n'
                    'Parents are encouraged to bring any questions about their child\'s performance, '
                    'behaviour, and social development.'
                ),
                'image_url': 'https://images.unsplash.com/photo-1588072432836-e10032774350?w=1200&q=80',
            },
            {
                'title': 'JHS 3 Mock Examination Begins',
                'date': datetime.date(2026, 4, 14),
                'time': '8:00 AM – 12:00 PM',
                'location': 'Examination Hall, Torrential Academy',
                'description': (
                    'Our JHS 3 students will begin their pre-BECE mock examinations — a critical milestone '
                    'in preparing for the Basic Education Certificate Examination in June.\n\n'
                    'The mock series runs from 14th April to 25th April 2026, covering all core subjects: '
                    'English Language, Mathematics, Integrated Science, Social Studies, RME, and BDT.\n\n'
                    'Parents are advised to ensure students are well-rested, arrive punctually, '
                    'and have all required stationery. No electronic devices are permitted in the examination hall.'
                ),
                'image_url': 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=1200&q=80',
            },
            {
                'title': 'Cultural Arts & Craft Exhibition',
                'date': datetime.date(2026, 7, 5),
                'time': '10:00 AM – 4:00 PM',
                'location': 'School Hall & Corridors, Torrential Academy',
                'description': (
                    'Students across all levels will display creative works in visual arts, music, drama, '
                    'and traditional crafts. A celebration of talent and Ghanaian cultural heritage.\n\n'
                    'Highlights include a live drumming performance by Primary 5 & 6, a drama sketch '
                    'on Ghanaian folklore by JHS students, and an art installation showcasing student '
                    'paintings inspired by the Adinkra symbol tradition.\n\n'
                    'The exhibition is free and open to all parents, guardians, and members of the community.'
                ),
                'image_url': 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=1200&q=80',
            },
        ]
        for ev in events:
            obj, created = Event.objects.get_or_create(
                title=ev['title'],
                defaults={
                    'date': ev['date'],
                    'time': ev['time'],
                    'location': ev['location'],
                    'description': ev['description'],
                    'image_url': ev['image_url'],
                }
            )
            if not created:
                updated = False
                for field in ('time', 'location', 'image_url'):
                    if not getattr(obj, field) and ev.get(field):
                        setattr(obj, field, ev[field])
                        updated = True
                if not obj.description or len(obj.description) < 50:
                    obj.description = ev['description']
                    updated = True
                if updated:
                    obj.save()
        self.stdout.write('  Events ✓')

    # ─────────────────────────────────────────────────────────────
    def _seed_gallery(self):
        from core.models import GalleryCategory, GalleryImage
        categories = [
            ('Campus Life', 'A glimpse into day-to-day life at Torrential Academy.', 0),
            ('Sports & Athletics', 'Our students in action on the field and court.', 1),
            ('Science & Technology', 'Learners exploring the wonders of science and ICT.', 2),
            ('Arts & Culture', 'Creative expression through music, drama, and visual arts.', 3),
            ('Graduation & Awards', 'Celebrating the achievements of our students.', 4),
            ('Community Service', 'Students giving back to the local community.', 5),
        ]
        for name, desc, order in categories:
            GalleryCategory.objects.get_or_create(name=name, defaults={'description': desc, 'order': order})
        self.stdout.write('  Gallery Categories ✓')

        gallery_images = [
            ('Campus Life', 'Morning Assembly', 'https://images.unsplash.com/photo-1588072432836-e10032774350?w=800&q=80', 0),
            ('Campus Life', 'Classroom Learning', 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80', 1),
            ('Campus Life', 'Library Reading Time', 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=800&q=80', 2),
            ('Sports & Athletics', 'Football Match Day', 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&q=80', 0),
            ('Sports & Athletics', 'Athletics Track', 'https://images.unsplash.com/photo-1551958219-acbc595d726d?w=800&q=80', 1),
            ('Sports & Athletics', 'Basketball Practice', 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&q=80', 2),
            ('Science & Technology', 'Science Lab Experiment', 'https://images.unsplash.com/photo-1532094349884-543559be63b4?w=800&q=80', 0),
            ('Science & Technology', 'Computer Class', 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&q=80', 1),
            ('Arts & Culture', 'Cultural Day Celebration', 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&q=80', 0),
            ('Arts & Culture', 'Drama Performance', 'https://images.unsplash.com/photo-1510236842246-f4c87592ec1e?w=800&q=80', 1),
            ('Graduation & Awards', 'Prize Giving Ceremony', 'https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?w=800&q=80', 0),
            ('Community Service', 'School Clean-Up Day', 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800&q=80', 0),
        ]
        for cat_name, title, image_url, order in gallery_images:
            try:
                category = GalleryCategory.objects.get(name=cat_name)
                GalleryImage.objects.get_or_create(
                    title=title,
                    category=category,
                    defaults={'image_url': image_url, 'order': order},
                )
            except GalleryCategory.DoesNotExist:
                pass
        self.stdout.write('  Gallery Images ✓')

    # ─────────────────────────────────────────────────────────────
    def _seed_admission_settings(self):
        from core.models import AdmissionSetting
        import datetime
        settings_data = [
            ('Creche & Nursery', 'Child\'s birth certificate\nParent/guardian ID\nPassport photograph of child\nMedical immunization card', datetime.date(2025, 9, 1), datetime.date(2026, 7, 31)),
            ('Kindergarten (KG 1 & KG 2)', 'Child\'s birth certificate\nPassport photograph\nPrevious nursery school report (if applicable)\nParent/guardian ID', datetime.date(2025, 9, 1), datetime.date(2026, 7, 31)),
            ('Primary 1 – Primary 6', 'Child\'s birth certificate\nMost recent school report (end-of-year)\nPassport photograph\nTransfer certificate from previous school (if transferring)', datetime.date(2025, 9, 1), datetime.date(2026, 7, 31)),
            ('JHS 1 – JHS 3', 'BECE mock results or most recent school report\nBirth certificate\nTransfer certificate\nPassport photograph\nTwo letters of recommendation from previous school', datetime.date(2025, 9, 1), datetime.date(2026, 7, 31)),
        ]
        for class_name, req, start, end in settings_data:
            AdmissionSetting.objects.get_or_create(
                class_name=class_name,
                defaults={'requirements': req, 'term_start': start, 'term_end': end}
            )
        self.stdout.write('  Admission Settings ✓')

    # ─────────────────────────────────────────────────────────────
    def _seed_testimonials(self):
        from core.models import Testimonial
        testimonials = [
            ('Mrs. Abena Ofori', 'P4 & JHS 2 Parent', 'Moving our children to Torrential Academy was the best decision we ever made. The teachers genuinely care — they know each child by name and invest in their growth beyond just academics.'),
            ('Mr. Kwame Asiedu', 'KG 2 Parent', 'From day one, I could see the difference. My daughter went from being shy and reserved to confident and curious. The nurturing environment here is truly exceptional.'),
            ('Emmanuel Boateng', 'Alumnus — BECE 2022', 'I\'m now in Achimota SHS thanks to the foundation I got at Torrential. My teachers here believed in me even when I didn\'t believe in myself. Forever grateful.'),
            ('Mrs. Grace Amponsah', 'Nursery & P1 Parent', 'The communication from the school is outstanding. I always know what\'s happening in my child\'s classroom and the regular progress reports are detailed and helpful.'),
            ('Dr. Samuel Tetteh', 'JHS 3 Parent', 'The academic rigour here is unmatched. My son consistently ranks in the top 5 of his class, and the school\'s preparation for BECE is thorough and strategic. Highly recommend.'),
        ]
        for name, child_class, message in testimonials:
            Testimonial.objects.get_or_create(
                parent_name=name,
                defaults={'child_class': child_class, 'message': message, 'is_active': True}
            )
        self.stdout.write('  Testimonials ✓')
