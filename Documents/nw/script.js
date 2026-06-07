document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize AOS.js
    AOS.init({
        duration: 800,
        once: true,
        offset: 50,
        easing: 'ease-out-cubic'
    });

    let globalData = null;
    let testimonialSwiper = null;

    // 2. Fetch Data
    async function fetchData() {
        try {
            const response = await fetch('data.json');
            globalData = await response.json();
            
            renderScholarships(globalData.scholarships);
            renderTestimonials(globalData.testimonials);
            renderEvents(globalData.events);
            renderGallery(globalData.gallery);
            renderContactInfo(globalData.contact);
            
            if (globalData.about) {
                renderAboutSection(globalData.about);
            }
            
            if (globalData.heroImages) {
                initHeroSlideshow(globalData.heroImages);
            }
            
            setupFilters();
        } catch (error) {
            console.error('Error loading foundation data:', error);
        }
    }

    // 3. Render Functions
    function renderScholarships(scholarships, filter = 'all') {
        const container = document.getElementById('scholarships-container');
        if (!container) return;
        container.innerHTML = '';

        const filtered = filter === 'all' 
            ? scholarships 
            : scholarships.filter(s => s.category === filter);

        filtered.forEach(s => {
            const card = document.createElement('div');
            card.className = `card program-card ${s.featured ? 'featured' : ''}`;
            card.setAttribute('data-aos', 'fade-up');
            
            card.innerHTML = `
                <div class="card-icon">
                    <i class="fa-solid ${s.icon}"></i>
                </div>
                <div class="card-content">
                    <h3>${s.title}</h3>
                    <p>${s.desc}</p>
                    <ul class="program-features">
                        ${s.features.map(f => `<li><i class="fa-solid fa-check text-emerald"></i> ${f}</li>`).join('')}
                    </ul>
                </div>
            `;
            container.appendChild(card);
        });
        AOS.refresh();
    }

    function renderTestimonials(testimonials) {
        const container = document.getElementById('testimonials-container');
        if (!container) return;
        container.innerHTML = '';

        testimonials.forEach(t => {
            const slide = document.createElement('div');
            slide.className = 'swiper-slide';
            slide.innerHTML = `
                <div class="card story-card">
                    <div class="story-img ${t.bgClass}">
                        <i class="fa-solid ${t.icon} fa-4x text-white"></i>
                    </div>
                    <div class="story-content">
                        <div class="quote-icon"><i class="fa-solid fa-quote-left"></i></div>
                        <p class="story-text">"${t.text}"</p>
                        <div class="story-author">
                            <h4>${t.author}</h4>
                            <span>${t.role}</span>
                        </div>
                    </div>
                </div>
            `;
            container.appendChild(slide);
        });
        initSwiper();
    }

    function renderEvents(events) {
        const container = document.getElementById('events-container');
        if (!container) return;
        container.innerHTML = '';

        events.forEach(e => {
            const card = document.createElement('div');
            card.className = 'event-card';
            card.setAttribute('data-aos', 'fade-up');
            
            card.innerHTML = `
                <div class="event-date">
                    <span class="day">${e.date.day}</span>
                    <span class="month">${e.date.month}</span>
                </div>
                <div class="event-details">
                    <h3>${e.title}</h3>
                    <p class="event-meta">
                        <i class="fa-regular fa-clock"></i> ${e.time} | 
                        <i class="fa-solid ${e.icon}"></i> ${e.location}
                    </p>
                    <p>${e.shortDesc}</p>
                </div>
                <div class="event-action">
                    <button class="btn btn-outline open-modal-btn" data-id="${e.id}">More Info</button>
                </div>
            `;
            container.appendChild(card);
        });

        document.querySelectorAll('.open-modal-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.getAttribute('data-id'));
                openModal(id);
            });
        });
    }

    function renderGallery(images) {
        const container = document.getElementById('gallery-container');
        if (!container) return;
        container.innerHTML = '';

        images.forEach((img, index) => {
            const item = document.createElement('div');
            item.className = `gallery-item ${img.span || ''}`;
            item.setAttribute('data-aos', 'fade-up');
            item.setAttribute('data-index', index);
            
            item.innerHTML = `
                <img src="${img.src}" alt="${img.alt}" loading="lazy">
                <div class="gallery-overlay">
                    <i class="fa-solid fa-expand"></i>
                    <span>${img.alt}</span>
                </div>
            `;
            
            item.addEventListener('click', () => openLightbox(index));
            container.appendChild(item);
        });

        initLightbox(images);
    }

    // Lightbox Logic
    let currentGalleryIndex = 0;
    let galleryImages = [];

    function initLightbox(images) {
        galleryImages = images;
        const lightbox = document.getElementById('lightboxModal');
        const closeBtn = document.getElementById('closeLightbox');
        const overlay = document.getElementById('lightboxOverlay');
        const prevBtn = document.getElementById('prevLightbox');
        const nextBtn = document.getElementById('nextLightbox');

        if (!lightbox) return;

        closeBtn.addEventListener('click', closeLightbox);
        overlay.addEventListener('click', closeLightbox);
        prevBtn.addEventListener('click', (e) => { e.stopPropagation(); navigateLightbox(-1); });
        nextBtn.addEventListener('click', (e) => { e.stopPropagation(); navigateLightbox(1); });

        // Keyboard Navigation
        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('active')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') navigateLightbox(-1);
            if (e.key === 'ArrowRight') navigateLightbox(1);
        });
    }

    function openLightbox(index) {
        currentGalleryIndex = index;
        updateLightboxContent();
        document.getElementById('lightboxModal').classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        document.getElementById('lightboxModal').classList.remove('active');
        document.body.style.overflow = 'auto';
    }

    function navigateLightbox(step) {
        currentGalleryIndex = (currentGalleryIndex + step + galleryImages.length) % galleryImages.length;
        updateLightboxContent();
    }

    function updateLightboxContent() {
        const img = document.getElementById('lightboxImg');
        const caption = document.getElementById('lightboxCaption');
        const data = galleryImages[currentGalleryIndex];

        img.style.opacity = '0';
        setTimeout(() => {
            img.src = data.src;
            img.alt = data.alt;
            caption.innerText = data.alt;
            img.style.opacity = '1';
        }, 200);
    }

    function renderContactInfo(contact) {
        document.getElementById('contact-address').innerText = contact.address;
        document.getElementById('contact-phones').innerHTML = `${contact.phone_bangalore}<br>${contact.phone_dharwad}`;
        document.getElementById('contact-bank').innerText = contact.bank_info;
    }

    function renderAboutSection(about) {
        const missionEl = document.getElementById('about-mission');
        const visionEl = document.getElementById('about-vision');
        const valuesGrid = document.getElementById('about-values');

        if (missionEl) missionEl.innerText = about.mission;
        if (visionEl) visionEl.innerText = about.vision;

        if (valuesGrid && about.values) {
            valuesGrid.innerHTML = about.values.map(v => `
                <div class="value-card" data-aos="fade-up">
                    <i class="fa-solid ${v.icon}"></i>
                    <h4>${v.title}</h4>
                    <p>${v.desc}</p>
                </div>
            `).join('');
        }
    }

    // Hero Slideshow
    function initHeroSlideshow(images) {
        const container = document.getElementById('heroSlideshow');
        if (!container) return;

        images.forEach((src, index) => {
            const slide = document.createElement('div');
            slide.className = `hero-slide ${index === 0 ? 'active' : ''}`;
            slide.style.backgroundImage = `url('${src}')`;
            container.appendChild(slide);
        });

        let currentSlide = 0;
        setInterval(() => {
            const slides = document.querySelectorAll('.hero-slide');
            slides[currentSlide].classList.remove('active');
            currentSlide = (currentSlide + 1) % slides.length;
            slides[currentSlide].classList.add('active');
        }, 8000);
    }

    // 4. Initialization
    function initSwiper() {
        if (testimonialSwiper) testimonialSwiper.destroy();
        testimonialSwiper = new Swiper('.story-carousel', {
            slidesPerView: 1,
            spaceBetween: 30,
            loop: true,
            autoplay: { delay: 4000, disableOnInteraction: false },
            pagination: { el: '.swiper-pagination', clickable: true },
            navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
            breakpoints: {
                768: { slidesPerView: 2 },
                1024: { slidesPerView: 3 }
            }
        });
    }

    function setupFilters() {
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const filter = btn.getAttribute('data-filter');
                renderScholarships(globalData.scholarships, filter);
            });
        });
    }

    // Modal
    const modal = document.getElementById('eventModal');
    const closeModal = document.getElementById('closeModal');

    function openModal(id) {
        const event = globalData.events.find(e => e.id === id);
        if (!event) return;

        document.getElementById('modalTitle').innerText = event.title;
        document.getElementById('modalType').innerText = event.type;
        document.getElementById('modalDate').innerText = `${event.date.month} ${event.date.day}`;
        document.getElementById('modalTime').innerText = event.time;
        document.getElementById('modalLocation').innerText = event.location;
        document.getElementById('modalDesc').innerText = event.fullDesc;

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    if (closeModal) {
        closeModal.addEventListener('click', () => {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        });
    }

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });

    // Scroll Effects
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-links a');
    const scrollProgress = document.getElementById('scrollProgress');
    const backToTop = document.getElementById('backToTop');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) navbar.classList.add('scrolled');
        else navbar.classList.remove('scrolled');

        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        if (scrollProgress) scrollProgress.style.width = scrolled + "%";

        if (window.scrollY > 500) backToTop.classList.add('visible');
        else backToTop.classList.remove('visible');
        
        let current = '';
        const sections = document.querySelectorAll('section');
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (pageYOffset >= (sectionTop - 150)) current = section.getAttribute('id');
        });
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').includes(current)) link.classList.add('active');
        });
    });

    if (backToTop) backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // Mobile Menu
    const mobileToggle = document.getElementById('mobile-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            mobileMenu.classList.toggle('active');
            const icon = mobileToggle.querySelector('i');
            if (mobileMenu.classList.contains('active')) {
                icon.classList.replace('fa-bars', 'fa-xmark');
                document.body.style.overflow = 'hidden';
            } else {
                icon.classList.replace('fa-xmark', 'fa-bars');
                document.body.style.overflow = 'auto';
            }
        });
    }

    document.querySelectorAll('.mobile-link').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('active');
            mobileToggle.querySelector('i').classList.replace('fa-xmark', 'fa-bars');
            document.body.style.overflow = 'auto';
        });
    });

    // Stats Counter
    const stats = document.querySelectorAll('.stat-number');
    const statSection = document.getElementById('impact');
    let counterStarted = false;

    const startCount = () => {
        stats.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-target'));
            let current = 0;
            const duration = 1500;
            const increment = target / (duration / 16);
            const updateCount = () => {
                if (current < target) {
                    current += increment;
                    stat.innerText = Math.ceil(current);
                    requestAnimationFrame(updateCount);
                } else {
                    stat.innerText = target + (stat.getAttribute('data-target') === '4' ? 'M' : '+');
                }
            };
            updateCount();
        });
    };

    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !counterStarted) {
                startCount();
                counterStarted = true;
            }
        });
    }, { threshold: 0.5 });

    if (statSection) statsObserver.observe(statSection);

    // Initial Load
    fetchData();

    // Year
    const yearSpan = document.getElementById('currentYear');
    if (yearSpan) yearSpan.innerText = new Date().getFullYear();

    // 12. Preloader Removal
    window.addEventListener('load', () => {
        const preloader = document.getElementById('preloader');
        if (preloader) {
            // Stay for a cinematic duration
            setTimeout(() => {
                preloader.classList.add('fade-out');
                setTimeout(() => {
                    preloader.style.display = 'none';
                }, 1200); // Duration of the fade-out animation
            }, 3500); // 3.5 seconds cinematic intro
        }
    });
});
