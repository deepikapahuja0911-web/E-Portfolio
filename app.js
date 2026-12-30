/* =====================================================================
   Dr. Deepika Pahuja — Editorial Interactions & Motion
   All details synced with Deepika_Pahuja _resume.docx
===================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------------------------------------------------------
     1. Sticky Header Hairline & Active Navigation Link Tracking
  ------------------------------------------------------------------- */
  const header = document.getElementById('site-header');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = ['about', 'skills', 'research', 'credentials', 'impact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function updateHeaderState() {
    if (!header) return;
    if (window.scrollY > 12) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }

  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const matches = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('is-active', matches);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  /* -------------------------------------------------------------------
     2. Mobile Navigation Toggle
  ------------------------------------------------------------------- */
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconMenu = mobileToggle ? mobileToggle.querySelector('.icon-menu') : null;
  const iconClose = mobileToggle ? mobileToggle.querySelector('.icon-close') : null;

  function setMobileMenu(open) {
    if (!mobileToggle || !mobileMenu) return;
    mobileToggle.setAttribute('aria-expanded', String(open));
    mobileMenu.hidden = !open;
    if (iconMenu) iconMenu.classList.toggle('hidden', open);
    if (iconClose) iconClose.classList.toggle('hidden', !open);
  }

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenu(!isOpen);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false));
    });
  }

  /* -------------------------------------------------------------------
     3. Scroll-Triggered Reveals & Hairline Draw (IntersectionObserver)
  ------------------------------------------------------------------- */
  const revealItems = Array.from(document.querySelectorAll('.reveal-up, [data-reveal-line]'));

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* -------------------------------------------------------------------
     4. Animated Editorial Stat Counters (runs once on scroll into view)
  ------------------------------------------------------------------- */
  const counters = Array.from(document.querySelectorAll('.js-counter'));
  const statsTrigger = document.getElementById('stats-trigger');
  let countersStarted = false;

  function animateCounter(el) {
    const target = parseInt(el.dataset.target || '0', 10);
    const suffix = el.dataset.suffix || '';

    if (prefersReducedMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 1100;
    const startTime = performance.now();

    function frame(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${current}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        el.textContent = `${target}${suffix}`;
      }
    }

    requestAnimationFrame(frame);
  }

  function runCounters() {
    if (countersStarted) return;
    countersStarted = true;
    counters.forEach(animateCounter);
  }

  if (counters.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window) || !statsTrigger) {
      runCounters();
    } else {
      const statsObserver = new IntersectionObserver(
        (entries, observer) => {
          if (entries.some((e) => e.isIntersecting)) {
            runCounters();
            observer.disconnect();
          }
        },
        { threshold: 0.25 }
      );
      statsObserver.observe(statsTrigger);
    }
  }

  /* -------------------------------------------------------------------
     5. Subtle Clamped Image Parallax (CSS custom property composes hover)
  ------------------------------------------------------------------- */
  const parallaxEls = Array.from(document.querySelectorAll('.js-parallax'));

  if (!prefersReducedMotion && parallaxEls.length) {
    let ticking = false;

    function updateParallax() {
      const viewportH = window.innerHeight || 800;
      parallaxEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > viewportH + 120) return;
        const speed = parseFloat(el.dataset.parallaxSpeed || '0.05');
        const centerOffset = rect.top + rect.height / 2 - viewportH / 2;
        const shift = Math.max(-16, Math.min(16, -centerOffset * speed));
        el.style.setProperty('--parallax-y', `${shift.toFixed(2)}px`);
      });
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateParallax);
        }
      },
      { passive: true }
    );
    updateParallax();
  }

  /* -------------------------------------------------------------------
     6. Interactive Skills Switcher (01–05) + Paired Image Crossfade
  ------------------------------------------------------------------- */
  const skillMeta = [
    { num: 'PLATE 01 / 05', label: 'Optical Precision & Segmentation' },
    { num: 'PLATE 02 / 05', label: 'Satellite Imagery & Urban Analysis' },
    { num: 'PLATE 03 / 05', label: 'Quantum-Assisted Federated Systems' },
    { num: 'PLATE 04 / 05', label: 'OBE Pedagogy & Curriculum Design' },
    { num: 'PLATE 05 / 05', label: 'Scopus Publishing & Design IP' },
  ];

  const skillRows = Array.from(document.querySelectorAll('.skill-row'));
  const skillPhotos = Array.from(document.querySelectorAll('.skill-photo'));
  const plateNumEl = document.getElementById('skill-plate-num');
  const plateLabelEl = document.getElementById('skill-plate-label');
  let activeSkill = 0;

  function selectSkill(index) {
    if (index === activeSkill || index < 0 || index >= skillRows.length) return;
    activeSkill = index;

    skillRows.forEach((row, i) => {
      const isActive = i === index;
      row.classList.toggle('is-active', isActive);
      row.setAttribute('aria-selected', String(isActive));
    });

    skillPhotos.forEach((photo, i) => {
      photo.classList.toggle('is-active', i === index);
    });

    if (plateNumEl && skillMeta[index]) {
      plateNumEl.textContent = skillMeta[index].num;
    }
    if (plateLabelEl && skillMeta[index]) {
      plateLabelEl.textContent = skillMeta[index].label;
    }
  }

  skillRows.forEach((row) => {
    const idx = parseInt(row.dataset.skillIndex || '0', 10);
    row.addEventListener('mouseenter', () => selectSkill(idx));
    row.addEventListener('focus', () => selectSkill(idx));
    row.addEventListener('click', () => selectSkill(idx));
    row.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = (idx + 1) % skillRows.length;
        selectSkill(next);
        skillRows[next].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = (idx - 1 + skillRows.length) % skillRows.length;
        selectSkill(prev);
        skillRows[prev].focus();
      }
    });
  });

  /* -------------------------------------------------------------------
     7. Scholarly Record Category Filters
  ------------------------------------------------------------------- */
  const filterPills = Array.from(document.querySelectorAll('.filter-pill'));
  const ledgerRows = Array.from(document.querySelectorAll('.ledger-row'));

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const filter = pill.dataset.filter || 'all';
      filterPills.forEach((p) => p.classList.toggle('is-active', p === pill));

      ledgerRows.forEach((row) => {
        const category = row.dataset.category || '';
        const show = filter === 'all' || category === filter;
        row.classList.toggle('is-filtered-out', !show);
      });
    });
  });

  /* -------------------------------------------------------------------
     8. Voices & Impact Horizontal Carousel
  ------------------------------------------------------------------- */
  const carousel = document.getElementById('impact-carousel');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const progressFill = document.getElementById('carousel-progress-fill');

  function getScrollStep() {
    if (!carousel) return 380;
    const firstCard = carousel.querySelector('.impact-card');
    if (!firstCard) return 380;
    return firstCard.getBoundingClientRect().width + 20;
  }

  function updateCarouselState() {
    if (!carousel) return;
    const maxScroll = Math.max(0, carousel.scrollWidth - carousel.clientWidth);
    const current = carousel.scrollLeft;

    if (prevBtn) prevBtn.disabled = current <= 4;
    if (nextBtn) nextBtn.disabled = current >= maxScroll - 4;

    if (progressFill) {
      const ratio = maxScroll > 0 ? current / maxScroll : 0;
      const widthPct = 28 + ratio * 72;
      progressFill.style.width = `${Math.min(100, Math.max(28, widthPct)).toFixed(1)}%`;
    }
  }

  if (carousel) {
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        carousel.scrollBy({ left: -getScrollStep(), behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        carousel.scrollBy({ left: getScrollStep(), behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }
    carousel.addEventListener('scroll', updateCarouselState, { passive: true });
    window.addEventListener('resize', updateCarouselState);
    updateCarouselState();
  }

  /* -------------------------------------------------------------------
     9. Editorial Brief & Publication Dossier Modal (real resume data)
  ------------------------------------------------------------------- */
  const briefs = {
    overview: {
      eyebrow: 'Academic Dossier · PhD (IT) 2026',
      title: 'Dr. Deepika Pahuja — Academic & Research Profile',
      meta: 'Assistant Professor · Department of Computer Science & Technology, Manav Rachna University',
      body: 'NET-qualified Assistant Professor with over 11 years of teaching and research experience in Artificial Intelligence, Machine Learning, Computer Vision, and Remote Sensing. Completed PhD in Information Technology from Amity University, Noida (July 2026) with thesis titled “Satellite Image Analysis Using Artificial Intelligence Techniques.”',
      highlights: [
        'Career Objective: Contribute to quality teaching, impactful research, and academic innovation in AI, ML, and Remote Sensing',
        'Google Scholar: 57 Citations | h-index: 3 | i10-index: 3',
        '3 Design Registrations (1 Indian Design Patent, 2 UK Design Registrations)',
        '3 Best Paper Awards: ICNDSA 2025, AICCoNS 2025, IMS Ghaziabad 2024',
        'IEEE Computer Society Member · UGC-NET Qualified (Dec 2019)',
        'University Rank Holder: B.Sc. (Hons.) CS (MDU) & M.Tech (CS) (Banasthali Vidyapith)',
      ],
      url: 'https://www.linkedin.com/in/dr-deepika-pahuja-3a03135b/',
      urlLabel: 'View LinkedIn Profile',
    },
    etasr2026: {
      eyebrow: 'Journal Publication · Q2 · Dec 2026',
      title: 'ChatGPT in Indian Higher Education: Student Perceptions, Benefits, and Ethical Concerns',
      meta: 'P. Nagi, D. Pahuja, and R. Gupta · Eng. Technol. Appl. Sci. Res., vol. 16, no. 6, pp. 40781–40788',
      body: 'Examines how students in Indian higher education perceive generative AI tools such as ChatGPT, balancing learning productivity and academic support against ethical concerns and responsible classroom adoption.',
      highlights: [
        'Journal: Engineering, Technology & Applied Science Research (ETASR) — Q2',
        'Publication Date: December 2026',
        'Authors: P. Nagi, D. Pahuja, and R. Gupta',
      ],
      url: 'https://etasr.com/index.php/ETASR/article/view/21036',
      urlLabel: 'Open Journal Article',
    },
    omnidet2026: {
      eyebrow: 'Journal Publication · Q1 · 2026',
      title: 'YOLOv8-OmniDet: Enhancing Object Detection in Remote Sensing with Improved Localization and Multi-Scale Feature Extraction',
      meta: 'D. Pahuja, S. Jain, and S. Kumar · Engineered Science, 2026, 40, 2105, pp. 1–15',
      body: 'Introduces YOLOv8-OmniDet, tailored for remote sensing imagery with improved localization accuracy and multi-scale feature extraction to handle dense, varied-scale geospatial objects.',
      highlights: [
        'Journal: Engineered Science (Q1) · Article 2105, pp. 1–15',
        'Authors: D. Pahuja, S. Jain, and S. Kumar',
        'Core focus: Remote sensing object detection & localization',
      ],
      url: 'https://www.espublisher.com/journals/articledetails/2105/',
      urlLabel: 'Open Journal Article',
    },
    yolov11sam: {
      eyebrow: 'Manuscript Under Review',
      title: 'YOLOv11n-SEG with Segment Anything Model for Real-Time Object Detection and Segmentation in Satellite Imagery',
      meta: 'Under Review · Multimedia Tools and Applications',
      body: 'Explores integrating lightweight YOLOv11n-SEG detection with the Segment Anything Model (SAM) for real-time object detection and pixel-level segmentation across satellite scenes.',
      highlights: [
        'Venue: Multimedia Tools and Applications (Under Review)',
        'Focus: Real-time satellite object detection & semantic segmentation',
      ],
    },
    etasr2025: {
      eyebrow: 'Journal Publication · Q2 · Oct 2025',
      title: 'Evidence-based Inference and Quantification of Urban Expansion Using YOLOv8 and High-Resolution Satellite Imagery',
      meta: 'D. Pahuja, S. Jain, and S. Kumar · Eng. Technol. Appl. Sci. Res., vol. 15, no. 5, pp. 26626–26631',
      body: 'Presents an evidence-based methodology applying YOLOv8 to high-resolution satellite imagery to detect, infer, and quantify urban expansion trends.',
      highlights: [
        'Journal: Engineering, Technology & Applied Science Research (ETASR) — Q2',
        'Publication Date: October 2025 · pp. 26626–26631',
        'Authors: D. Pahuja, S. Jain, and S. Kumar',
      ],
      url: 'https://etasr.com/index.php/ETASR/article/view/12235',
      urlLabel: 'Open Journal Article',
    },
    ijisae2024: {
      eyebrow: 'Journal Publication · Q3 · Jun 2024',
      title: 'Leveraging Deep Hierarchies in CNNs for Enhanced Satellite Image Classification',
      meta: 'D. Pahuja, S. Jain, and S. Kumar · Int. J. Intell. Syst. Appl. Eng., vol. 12, no. 4, pp. 2239–2253',
      body: 'Investigates deep hierarchical convolutional neural network representations to strengthen multi-class satellite image classification performance.',
      highlights: [
        'Journal: IJISAE (Q3) · vol. 12, no. 4, pp. 2239–2253',
        'Publication Date: June 2024',
        'Authors: D. Pahuja, S. Jain, and S. Kumar',
      ],
      url: 'https://www.ijisae.org/index.php/IJISAE/article/view/6590',
      urlLabel: 'Open Journal Article',
    },
    viirj2021: {
      eyebrow: 'Journal Publication · UGC Care · Oct 2021',
      title: 'Satellite Imagery in Various Domains: Review',
      meta: 'D. Pahuja and S. Jain · Vidyabharati Int. Interdisciplinary Research Journal (Special Issue), pp. 2633–2644',
      body: 'A comprehensive interdisciplinary review examining satellite imagery applications across urban monitoring, environmental assessment, agriculture, and defense domains.',
      highlights: [
        'Special Issue on Emerging Techniques in Interdisciplinary Sciences (Oct 2021)',
        'ISSN: 2319-4979 · UGC Care listed',
      ],
      url: 'https://www.viirj.org/specialissues/2021/SP2110/Part%2012.pdf',
      urlLabel: 'Open PDF',
    },
    aiccons2025: {
      eyebrow: 'Conference · Taylor & Francis · 2025',
      title: 'Enhanced Object Detection in Military Surveillance using YOLOv8',
      meta: 'D. Pahuja and S. Jain · AICCoNS 2025, University of Wollongong, Dubai, pp. 538–543',
      body: 'Presented at the 1st International Conference on Artificial Intelligence, Computation, Communication, and Network Security (AICCoNS 2025), demonstrating enhanced YOLOv8 object detection for military surveillance imagery.',
      highlights: [
        'Publisher: Taylor & Francis · pp. 538–543',
        'DOI: 10.1201/9781003739791',
        'Recognized with Best Paper Award — AICCoNS 2025',
      ],
      url: 'https://doi.org/10.1201/9781003739791',
      urlLabel: 'Open DOI',
    },
    icrito2022: {
      eyebrow: 'Conference · IEEE · 2022',
      title: 'An Automatic Detection of Military Weapons Using Multi-Level CNN Architecture',
      meta: 'D. Pahuja and S. Jain · 10th ICRITO, Noida, India, pp. 1–4',
      body: 'Proposes a multi-level convolutional neural network pipeline for automated military weapon detection.',
      highlights: [
        'Venue: 2022 10th International Conference on Reliability, Infocom Technologies and Optimization (ICRITO)',
        'DOI: 10.1109/ICRITO56286.2022.9964878',
      ],
      url: 'https://doi.org/10.1109/ICRITO56286.2022.9964878',
      urlLabel: 'Open IEEE DOI',
    },
    icrito2020: {
      eyebrow: 'Conference · IEEE · 2020',
      title: 'Recognition of Sign Language Symbols using Templates',
      meta: 'D. Pahuja and S. Jain · 8th ICRITO, Noida, India, pp. 1157–1160',
      body: 'Explores template-based pattern recognition methods for identifying sign language symbols in assistive computer vision workflows.',
      highlights: [
        'Venue: 2020 8th International Conference on Reliability, Infocom Technologies and Optimization (ICRITO)',
        'DOI: 10.1109/ICRITO48877.2020.9198001',
      ],
      url: 'https://doi.org/10.1109/ICRITO48877.2020.9198001',
      urlLabel: 'Open IEEE DOI',
    },
    earlyjournals: {
      eyebrow: 'Foundational Publications · 2013–2014',
      title: 'Outlier Detection & Educational Data Mining Reviews',
      meta: 'IJSR (2014) & IJERT (2013)',
      body: 'Early peer-reviewed survey papers examining statistical and computational outlier detection methods alongside educational data mining applications.',
      highlights: [
        'P. Rana, D. Pahuja, & R. Gautam — "A Critical Review on Outlier Detection Techniques," IJSR, vol. 3, no. 12, Dec 2014, pp. 2394–2403',
        'R. Gautam & D. Pahuja — "A Review on Educational Data Mining," IJSR, vol. 3, no. 11, Nov 2014, pp. 2929–2932',
        'D. Pahuja & R. Yadav — "Outlier Detection for Different Applications: Review," IJERT, vol. 2, no. 3, Mar 2013, pp. 1–13',
      ],
      url: 'https://www.ijert.org/research/outlier-detection-for-different-applications-review-IJERTV2IS3508.pdf',
      urlLabel: 'Open IJERT Review PDF',
    },
    patent_uk2: {
      eyebrow: 'UK Design Registration · 2026',
      title: 'Quantum-Assisted Federated Learning Visualization Console',
      meta: 'UK Design Registration No. 6533227 · IPO United Kingdom (Co-Inventor)',
      body: 'Registered industrial design for an interface console supporting visualization of quantum-assisted federated learning workflows and distributed model insights.',
      highlights: [
        'Registration No.: 6533227',
        'Authority: Intellectual Property Office (IPO), United Kingdom',
        'Year: 2026 · Role: Co-Inventor',
      ],
    },
    patent_uk1: {
      eyebrow: 'UK Design Registration · 2026',
      title: 'Real-Time Lip Detection and Speech Prediction Computer Terminal Using Machine Learning Device',
      meta: 'UK Design Registration No. 6525561 · IPO United Kingdom (Co-Inventor)',
      body: 'Registered design for a dedicated machine-learning computer terminal engineered for real-time lip detection and assistive speech prediction.',
      highlights: [
        'Registration No.: 6525561',
        'Authority: Intellectual Property Office (IPO), United Kingdom',
        'Year: 2026 · Role: Co-Inventor',
      ],
    },
    patent_in: {
      eyebrow: 'Indian Design Patent · 2025',
      title: 'Generative AI-Powered Smart Content Creation Tablet',
      meta: 'Design Patent No. 477821-001 · Intellectual Property India (Co-Inventor)',
      body: 'Registered Indian design patent covering a smart tablet device conceived for generative AI-assisted content creation workflows.',
      highlights: [
        'Design Patent No.: 477821-001',
        'Authority: Intellectual Property India, Government of India',
        'Year: 2025 · Role: Co-Inventor',
      ],
    },
    awards: {
      eyebrow: 'Awards & Academic Distinctions',
      title: 'Best Paper Awards & University Rank Honors',
      meta: '2009 – 2025 · National & International Recognition',
      body: 'Consistent recognition across international research conferences and university academic merit lists.',
      highlights: [
        'Best Paper Award — ICNDSA 2025, CHRIST University',
        'Best Paper Award — AICCoNS 2025, University of Wollongong, Dubai',
        'Best Paper Award — IMS Ghaziabad International Conference, 2024',
        'University Rank Holder — M.Tech (Computer Science), Banasthali Vidyapith (2013)',
        'University Rank Holder — B.Sc. (Hons.) Computer Science, M.D. University (2009)',
      ],
    },
  };

  const modal = document.getElementById('brief-modal');
  const modalScrim = document.getElementById('modal-scrim');
  const modalClose = document.getElementById('modal-close');
  const modalCloseSecondary = document.getElementById('modal-close-secondary');
  const modalEyebrow = document.getElementById('modal-eyebrow');
  const modalTitle = document.getElementById('modal-title');
  const modalMeta = document.getElementById('modal-meta');
  const modalBody = document.getElementById('modal-body');
  const modalHighlights = document.getElementById('modal-highlights');
  const modalPrimaryLink = document.getElementById('modal-primary-link');
  const modalPrimaryLabel = document.getElementById('modal-primary-label');
  let lastFocusedEl = null;

  function openBrief(key) {
    const data = briefs[key];
    if (!data || !modal) return;

    lastFocusedEl = document.activeElement;
    if (modalEyebrow) modalEyebrow.textContent = data.eyebrow;
    if (modalTitle) modalTitle.textContent = data.title;
    if (modalMeta) modalMeta.textContent = data.meta;
    if (modalBody) modalBody.textContent = data.body;
    if (modalHighlights) {
      modalHighlights.innerHTML = data.highlights
        .map((item) => `<div class="modal-highlight-item"><span>${item}</span></div>`)
        .join('');
    }
    if (modalPrimaryLink && modalPrimaryLabel) {
      if (data.url) {
        modalPrimaryLink.setAttribute('href', data.url);
        modalPrimaryLink.setAttribute('target', '_blank');
        modalPrimaryLink.setAttribute('rel', 'noopener noreferrer');
        modalPrimaryLabel.textContent = data.urlLabel || 'Open Publication';
      } else {
        modalPrimaryLink.setAttribute('href', 'mailto:deepikapahuja.0911@gmail.com');
        modalPrimaryLink.removeAttribute('target');
        modalPrimaryLink.removeAttribute('rel');
        modalPrimaryLabel.textContent = 'Request Details via Email';
      }
    }

    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('is-open'));
    document.body.style.overflow = 'hidden';
    if (modalClose) modalClose.focus();
  }

  function closeBrief() {
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    const finish = () => {
      modal.hidden = true;
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus();
      }
    };
    if (prefersReducedMotion) {
      finish();
    } else {
      setTimeout(finish, 320);
    }
  }

  const openOverviewBtn = document.getElementById('open-overview-modal');
  if (openOverviewBtn) {
    openOverviewBtn.addEventListener('click', () => openBrief('overview'));
  }

  document.querySelectorAll('.js-open-brief').forEach((btn) => {
    btn.addEventListener('click', () => openBrief(btn.dataset.brief || 'overview'));
  });

  if (modalScrim) modalScrim.addEventListener('click', closeBrief);
  if (modalClose) modalClose.addEventListener('click', closeBrief);
  if (modalCloseSecondary) modalCloseSecondary.addEventListener('click', closeBrief);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.hidden) {
      closeBrief();
    }
  });

  /* -------------------------------------------------------------------
     10. Footer Copy Email Utility
  ------------------------------------------------------------------- */
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const copyEmailText = document.getElementById('copy-email-text');
  const emailAddress = 'deepikapahuja.0911@gmail.com';

  if (copyEmailBtn && copyEmailText) {
    copyEmailBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(emailAddress);
        copyEmailText.textContent = 'Copied to clipboard';
        setTimeout(() => {
          copyEmailText.textContent = emailAddress;
        }, 2000);
      } catch {
        const temp = document.createElement('input');
        temp.value = emailAddress;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        copyEmailText.textContent = 'Copied to clipboard';
        setTimeout(() => {
          copyEmailText.textContent = emailAddress;
        }, 2000);
      }
    });
  }
})();
