import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import {
  CERTIFICATES,
  CREDENTIALS,
  LABS,
  OPPORTUNITY_TYPES,
  PROFILE,
  PROJECTS,
  SKILLS,
} from './data/portfolioData';
import { BLOG_POSTS } from './data/blogData';
import { ArrowIcon, BrandMark, GlobeIcon, TickIcon } from './components/Glyph';
import { KineticLetters } from './components/KineticText';
import { Roller } from './components/Roller';
import { isSafeHref, parseRoute, sanitizeText } from './utils/security';

const ThreeStage = lazy(() =>
  import('./components/ThreeStage').then((m) => ({ default: m.ThreeStage }))
);
const BlogPage = lazy(() =>
  import('./components/BlogPage').then((m) => ({ default: m.BlogPage }))
);
const NotFoundPage = lazy(() =>
  import('./components/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const CertificateModal = lazy(() =>
  import('./components/CertificateModal').then((m) => ({ default: m.CertificateModal }))
);

const CHAPTERS = ['hero', 'services', 'work', 'process', 'plans', 'contact'];

export default function App() {
  const [route, setRoute] = useState(() => parseRoute(window.location.pathname));
  const [activeChapter, setActiveChapter] = useState('hero');
  const [activeSkillIdx, setActiveSkillIdx] = useState(0);
  const [skillProgress, setSkillProgress] = useState(0);
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);
  const [activeLabIdx, setActiveLabIdx] = useState(0);
  const [activeCredIdx, setActiveCredIdx] = useState(1);
  const [selectedCertIdx, setSelectedCertIdx] = useState(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Contact form & quick-copy state
  const [oppType, setOppType] = useState('Internship');
  const [formState, setFormState] = useState({ name: '', email: '', about: '' });
  const [formError, setFormError] = useState('');
  const [submittedText, setSubmittedText] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  const servicesRef = useRef(null);
  const lenisRef = useRef(null);
  const pendingSectionRef = useRef(null);

  const activeSkill = SKILLS[activeSkillIdx];
  const activeProject = PROJECTS[activeProjectIdx];
  const activeLab = LABS[activeLabIdx];
  const activeCred = CREDENTIALS[activeCredIdx];

  const activeAccent =
    route.view === 'home' && activeChapter === 'work'
      ? activeProject.accent
      : activeSkill.accent;

  const stageChapter =
    route.view === 'blog'
      ? 'blog'
      : route.view === 'notfound'
      ? 'notfound'
      : activeChapter;

  // Sync CSS --acc variable on root ground
  useEffect(() => {
    document.documentElement.style.setProperty('--acc', activeAccent);
  }, [activeAccent]);

  // Dynamic document title and robots meta per route
  useEffect(() => {
    const robotsMeta = document.querySelector('meta[name="robots"]');
    if (route.view === 'blog') {
      const post = route.slug ? BLOG_POSTS.find((p) => p.slug === route.slug) : null;
      const missingSlug = Boolean(route.slug && !post);
      document.title = post
        ? `${post.title} · Azroril`
        : missingSlug
        ? '404 · Article Not Found · Azroril'
        : 'Cybersecurity & Networking Blog · Azroril';
      if (robotsMeta) {
        robotsMeta.setAttribute('content', missingSlug ? 'noindex, nofollow' : 'index, follow');
      }
    } else if (route.view === 'notfound') {
      document.title = '404 · Page Not Found · Azroril';
      if (robotsMeta) {
        robotsMeta.setAttribute('content', 'noindex, nofollow');
      }
    } else {
      document.title = 'Azroril · Sanjeev Khatri';
      if (robotsMeta) {
        robotsMeta.setAttribute('content', 'index, follow');
      }
    }
  }, [route.view, route.slug]);

  // Listen for browser back/forward navigation
  useEffect(() => {
    const onPop = () => {
      setRoute(parseRoute(window.location.pathname));
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((path) => {
    setDrawerOpen(false);
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(parseRoute(path));
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, []);

  // Smooth Lenis scrolling + scroll progress + pinned Services progression
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = prefersReducedMotion
      ? null
      : new Lenis({
          duration: 1.1,
          smoothWheel: true,
        });
    lenisRef.current = lenis;

    let rafId = 0;
    if (lenis) {
      const raf = (time) => {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    const onScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, Math.max(0, scrollTop / maxScroll)));
      setIsScrolled(scrollTop > 32);

      if (route.view !== 'home') return;

      const mid = window.innerHeight * 0.45;
      for (const id of CHAPTERS) {
        const el = document.querySelector(`[data-chapter="${id}"]`);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= mid && rect.bottom >= mid) {
          setActiveChapter(id);
          break;
        }
      }

      if (servicesRef.current) {
        const rect = servicesRef.current.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - window.innerHeight);
        if (rect.top <= 0 && rect.bottom >= window.innerHeight) {
          const p = Math.min(0.9999, Math.max(0, -rect.top / scrollable));
          const exact = p * SKILLS.length;
          const idx = Math.min(SKILLS.length - 1, Math.floor(exact));
          setActiveSkillIdx(idx);
          setSkillProgress(exact - idx);
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      lenis?.destroy();
    };
  }, [route.view]);

  // Handle pending scroll after navigating back to home
  useEffect(() => {
    if (route.view === 'home' && pendingSectionRef.current) {
      const targetId = pendingSectionRef.current;
      pendingSectionRef.current = null;
      requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(el, { duration: 1.0 });
          } else {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        }
      });
    }
  }, [route.view]);

  const handleGlowMove = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }, []);

  const scrollToSection = useCallback(
    (id) => {
      setDrawerOpen(false);
      if (route.view !== 'home') {
        pendingSectionRef.current = id;
        navigate('/');
        return;
      }
      const el = document.getElementById(id);
      if (!el) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el, { duration: 1.0 });
      } else {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [route.view, navigate]
  );

  const copyValue = async (key, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2200);
    } catch {
      setCopiedKey('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = sanitizeText(formState.name, 100);
    const email = sanitizeText(formState.email, 150);
    const about = sanitizeText(formState.about, 1200, true);

    if (!name) {
      setFormError('Please enter your name so I know who to reply to.');
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (!about) {
      setFormError('Please add a short message about your role or project.');
      return;
    }

    setFormError('');
    const fullMessage = `Name: ${name}\nEmail: ${email}\nOpportunity Type: ${oppType}\n\nMessage:\n${about}`;
    const subject = encodeURIComponent(`[Portfolio · ${oppType}] from ${name}`);
    const body = encodeURIComponent(fullMessage);

    setSubmittedText(fullMessage);
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
  };

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <div className="ground" aria-hidden="true" />

      <Suspense fallback={null}>
        <ThreeStage
          skills={SKILLS}
          activeChapter={stageChapter}
          activeSkillIndex={activeSkillIdx}
          activeAccent={activeAccent}
        />
      </Suspense>

      {/* Sticky Header */}
      <header className={`nav ${isScrolled || route.view !== 'home' ? 'is-scrolled' : ''}`}>
        <i
          className="nav-prog"
          aria-hidden="true"
          style={{ transform: `scaleX(${scrollProgress.toFixed(4)})` }}
        />
        <div className="nav-in">
          <a
            className="brand"
            href="/"
            aria-label="Sanjeev Khatri, back to the top"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('top');
            }}
          >
            <BrandMark size={28} />
            <span>{PROFILE.brand}</span>
          </a>

          <nav className="nav-links" aria-label="Sections">
            <button
              type="button"
              className={route.view === 'home' && activeChapter === 'services' ? 'is-on' : ''}
              onClick={() => scrollToSection('services')}
            >
              Skills
            </button>
            <button
              type="button"
              className={route.view === 'home' && activeChapter === 'work' ? 'is-on' : ''}
              onClick={() => scrollToSection('work')}
            >
              Projects
            </button>
            <button
              type="button"
              className={route.view === 'home' && activeChapter === 'process' ? 'is-on' : ''}
              onClick={() => scrollToSection('process')}
            >
              Labs
            </button>
            <button
              type="button"
              className={route.view === 'home' && activeChapter === 'plans' ? 'is-on' : ''}
              onClick={() => scrollToSection('plans')}
            >
              Certificates
            </button>
            <button
              type="button"
              className={route.view === 'blog' ? 'is-on' : ''}
              onClick={() => navigate('/blog')}
            >
              Blog
            </button>
          </nav>

          <button
            type="button"
            className="btn btn-pill nav-cta"
            onClick={() => scrollToSection('contact')}
          >
            Get in touch
          </button>

          <button
            type="button"
            className="burger"
            aria-label="Menu"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((v) => !v)}
          >
            <i />
            <i />
          </button>
        </div>

        <div className={`drawer ${drawerOpen ? 'is-open' : ''}`} aria-hidden={!drawerOpen}>
          <button type="button" onClick={() => scrollToSection('services')}>
            Skills
          </button>
          <button type="button" onClick={() => scrollToSection('work')}>
            Projects
          </button>
          <button type="button" onClick={() => scrollToSection('process')}>
            Labs
          </button>
          <button type="button" onClick={() => scrollToSection('plans')}>
            Certificates &amp; Credentials
          </button>
          <button type="button" onClick={() => navigate('/blog')}>
            Security &amp; Networking Blog
          </button>
          <button type="button" onClick={() => scrollToSection('contact')}>
            Get in touch
          </button>
        </div>
      </header>

      <main className="page" id="main-content" tabIndex={-1}>
        {route.view === 'blog' ? (
          <Suspense fallback={null}>
            <BlogPage activeSlug={route.slug} onNavigate={navigate} />
          </Suspense>
        ) : route.view === 'notfound' ? (
          <Suspense fallback={null}>
            <NotFoundPage pathname={route.pathname} onNavigate={navigate} />
          </Suspense>
        ) : (
          <>
            {/* Chapter 1: Hero */}
            <section className="ch hero" data-chapter="hero" id="top" aria-label={PROFILE.fullName}>
              <div className="hero-in">
                <h1 className="hero-h" aria-label="Sanjeev Khatri. Code, systems & craft.">
                  <span className="hero-lines" aria-hidden="true">
                    <span className="hero-ln">
                      <KineticLetters text="Sanjeev Khatri." />
                    </span>
                    <span className="hero-ln">
                      <KineticLetters text="Code, systems & craft." />
                    </span>
                  </span>
                  <span className="hero-sweep" aria-hidden="true">
                    <span className="hero-ln">Sanjeev Khatri.</span>
                    <span className="hero-ln">Code, systems &amp; craft.</span>
                  </span>
                </h1>

                <p className="hero-sub">{PROFILE.summary}</p>

                <p className="hero-hint" aria-hidden="true">
                  <i aria-hidden="true" />
                  <span>Hold &amp; drag near the hand to rotate · Hover or click any card</span>
                </p>
              </div>

              <div className="hero-foot">
                <a className="hero-mail" href={`mailto:${PROFILE.email}`}>
                  <GlobeIcon />
                  <span>{PROFILE.email}</span>
                </a>

                <div className="hero-cta">
                  <button
                    type="button"
                    className="btn btn-glass"
                    onClick={() => scrollToSection('work')}
                  >
                    Explore projects
                    <ArrowIcon />
                  </button>
                </div>

                <BrandMark size={52} className="hero-mark" />
              </div>
            </section>

            {/* Chapter 2: Skills & Disciplines */}
            <section
              ref={servicesRef}
              className="ch services"
              data-chapter="services"
              id="services"
              aria-label="Technical Skills"
              style={{ '--acc': activeSkill.accent }}
            >
              <div className="pin">
                <div className="sv-copy">
                  <p className="kick">
                    <span>Technical Skills</span>
                    <span className="kick-n">
                      <span>{activeSkill.num}</span>
                      <span> / 09</span>
                    </span>
                  </p>

                  <h2 className="sv-name" key={activeSkill.id}>
                    <KineticLetters text={activeSkill.name} />
                  </h2>

                  <div className="sv-body">
                    <p className="sv-line">{activeSkill.line}</p>
                    <ul className="sv-gets" aria-label="Capabilities">
                      {activeSkill.gets.map((item, idx) => (
                        <li key={`${activeSkill.id}-${idx}`} style={{ '--i': idx }}>
                          <TickIcon />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <dl className="sv-meta">
                      <div>
                        <dt>{activeSkill.metaLeftLabel}</dt>
                        <dd>{activeSkill.metaLeftValue}</dd>
                      </div>
                      <div>
                        <dt>{activeSkill.metaRightLabel}</dt>
                        <dd>
                          <Roller value={activeSkill.metaRightRoller} triggerKey={activeSkill.id} />
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                <nav className="sv-idx" aria-label="Skills index">
                  {SKILLS.map((skill, idx) => {
                    const isOn = idx === activeSkillIdx;
                    const barScale = isOn ? Math.max(0.18, skillProgress) : idx < activeSkillIdx ? 1 : 0;
                    return (
                      <button
                        key={skill.id}
                        type="button"
                        className={`sv-step ${isOn ? 'is-on' : ''}`}
                        aria-current={isOn ? 'true' : undefined}
                        onClick={() => {
                          setActiveSkillIdx(idx);
                          setSkillProgress(0.5);
                        }}
                      >
                        <span className="sv-n">{skill.num}</span>
                        <span className="sv-tip">{skill.name}</span>
                        <span className="sv-bar">
                          <i style={{ transform: `scaleX(${barScale.toFixed(3)})` }} />
                        </span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </section>

            {/* Chapter 3: Projects & Assignments */}
            <section
              className="ch work"
              data-chapter="work"
              id="work"
              aria-label="Projects and Assignments"
              style={{ '--acc': activeProject.accent }}
            >
              <div className="pin">
                <div className="wk-head">
                  <h2 className="wk-title">
                    Projects built
                    <br />
                    from scratch.
                  </h2>
                  <ol className="wk-list">
                    {PROJECTS.map((proj, idx) => {
                      const isOn = idx === activeProjectIdx;
                      return (
                        <li key={proj.id}>
                          <button
                            type="button"
                            className={isOn ? 'is-on' : ''}
                            aria-current={isOn ? 'true' : undefined}
                            onClick={() => setActiveProjectIdx(idx)}
                          >
                            <span>{proj.name}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                <div className="wk-case">
                  <div className="glow wk-panel glass" onMouseMove={handleGlowMove}>
                    <p className="wk-top">
                      <span className="wk-n">{activeProject.num}</span>
                      <span>{activeProject.category}</span>
                      <span>{activeProject.year}</span>
                    </p>

                    <p className="wk-client">
                      {activeProject.fullTitle}
                      <span>{activeProject.subtitle}</span>
                    </p>

                    <p className="wk-fig">
                      <Roller
                        value={activeProject.figure}
                        triggerKey={activeProject.id}
                        className="wk-num"
                      />
                      <span className="wk-fl">{activeProject.figureLabel}</span>
                    </p>

                    <p className="wk-story">{activeProject.story}</p>

                    <a
                      className="wk-link"
                      href={isSafeHref(activeProject.url) ? activeProject.url : '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>{activeProject.urlLabel}</span>
                      <ArrowIcon />
                    </a>
                  </div>
                </div>
              </div>
            </section>

            {/* Chapter 4: Practical Lab Experience */}
            <section className="ch process" data-chapter="process" id="process" aria-label="Practical Lab Experience">
              <div className="pin">
                <h2 className="pr-title">
                  Four labs.
                  <br />
                  Hands-on.
                </h2>

                <div className="pr-copy">
                  <p className="pr-time">{activeLab.context}</p>
                  <h3 className="pr-name">{activeLab.name}</h3>
                  <p className="pr-body">{activeLab.body}</p>
                </div>

                <ol className="pr-nums" aria-label="Practical Labs">
                  {LABS.map((lab, idx) => {
                    const isOn = idx === activeLabIdx;
                    return (
                      <li key={lab.num}>
                        <button
                          type="button"
                          className={`pr-n ${isOn ? 'is-on' : ''}`}
                          aria-current={isOn ? 'true' : undefined}
                          aria-label={`Lab ${lab.num}: ${lab.name}`}
                          onClick={() => setActiveLabIdx(idx)}
                        >
                          <span className="pr-n-line" aria-hidden="true">
                            {lab.num}
                          </span>
                          <span className="pr-n-fill" aria-hidden="true">
                            {lab.num}
                          </span>
                          <span className="pr-n-name" aria-hidden="true">
                            {lab.name}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>

            {/* Chapter 5: Visible Certificates + Education & References */}
            <section
              className="ch plans"
              data-chapter="plans"
              id="plans"
              aria-label="Certifications, Education and References"
            >
              <div className="pl-in">
                <header className="pl-head">
                  <p className="kick">
                    <span>Verified Credentials</span>
                    <span className="kick-n">10 Certificates</span>
                  </p>
                  <h2 className="pl-title">Certificates &amp; academic profile.</h2>
                </header>

                {/* Always-visible Certifications Grid */}
                <div className="cert-grid" aria-label="All Certifications">
                  {CERTIFICATES.map((cert, idx) => (
                    <button
                      key={cert.id}
                      type="button"
                      className="cert-card glass glow"
                      style={{ '--acc': cert.accent }}
                      onMouseMove={handleGlowMove}
                      onClick={() => setSelectedCertIdx(idx)}
                    >
                      <div className="cert-top">
                        <span className="cert-cat" style={{ color: cert.accent }}>
                          {cert.category}
                        </span>
                        <span className="cert-badge">{cert.badge}</span>
                      </div>
                      <h3 className="cert-title">{cert.title}</h3>
                      <p className="cert-issuer">{cert.issuer}</p>
                      <div className="cert-foot">
                        <span>{cert.date}</span>
                        <span className="cert-arrow">View →</span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Education, Certifications Summary & References Switcher */}
                <div className="pl-tix" role="radiogroup" aria-label="Choose a credential section">
                  {CREDENTIALS.map((item, idx) => {
                    const isOn = idx === activeCredIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={isOn}
                        className={`pl-tk ${isOn ? 'is-on' : ''}`}
                        onClick={() => setActiveCredIdx(idx)}
                      >
                        <span className="glow pl-tk-in glass" onMouseMove={handleGlowMove}>
                          <span className="pl-tk-name">{item.name}</span>
                          <span className="pl-tk-price">
                            {isOn ? <Roller value={item.figure} /> : item.figure}
                          </span>
                          <span className="pl-tk-per">{item.per}</span>
                          <span className="pl-tk-line">{item.line}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="pl-right">
                  <p className="pl-fit">{activeCred.fit}</p>
                  <ul className="pl-detail">
                    {activeCred.details.map((line, i) => (
                      <li key={`${activeCred.id}-${i}`}>{line}</li>
                    ))}
                  </ul>

                  {activeCred.ctaHref.startsWith('#') ? (
                    <button
                      type="button"
                      className="btn btn-solid"
                      onClick={() => scrollToSection('contact')}
                    >
                      {activeCred.ctaLabel}
                      <ArrowIcon />
                    </button>
                  ) : (
                    <a
                      className="btn btn-solid"
                      href={isSafeHref(activeCred.ctaHref) ? activeCred.ctaHref : '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {activeCred.ctaLabel}
                      <ArrowIcon />
                    </a>
                  )}
                </div>
              </div>

              {/* Blog Teaser Strip */}
              <div className="blog-teaser glass">
                <div>
                  <p className="kick" style={{ marginBottom: '8px' }}>
                    <span>Cybersecurity &amp; Networking Blog</span>
                    <span className="kick-n">{BLOG_POSTS.length} Write-ups</span>
                  </p>
                  <h3 className="blog-teaser-title">
                    Read my lab notes on Wireshark, IPv4 subnetting, AD DS &amp; Linux firewalls.
                  </h3>
                </div>
                <button
                  type="button"
                  className="btn btn-solid"
                  onClick={() => navigate('/blog')}
                >
                  Open Blog
                  <ArrowIcon />
                </button>
              </div>
            </section>

            {/* Chapter 6: Easy-to-Use Contact */}
            <section className="ch contact" data-chapter="contact" id="contact" aria-label="Contact Sanjeev Khatri">
              <div className="ct-in">
                <h2 className="ct-title">
                  Get in touch.
                  <br />
                  Quick &amp; direct.
                </h2>

                {/* One-click Direct Contact Bar */}
                <div className="ct-quick" aria-label="Direct contact options">
                  <button
                    type="button"
                    className="ct-qcard glass"
                    onClick={() => copyValue('email', PROFILE.email)}
                  >
                    <span className="ct-qlbl">Email (click to copy)</span>
                    <strong className="ct-qval">{PROFILE.email}</strong>
                    <span className="ct-qact">
                      {copiedKey === 'email' ? 'Copied!' : 'Copy email'}
                    </span>
                  </button>

                  <a
                    href={isSafeHref(PROFILE.github) ? PROFILE.github : '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ct-qcard glass"
                  >
                    <span className="ct-qlbl">GitHub</span>
                    <strong className="ct-qval">{PROFILE.githubLabel}</strong>
                    <span className="ct-qact">View repositories →</span>
                  </a>

                  <a
                    href={isSafeHref(PROFILE.linkedin) ? PROFILE.linkedin : '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ct-qcard glass"
                  >
                    <span className="ct-qlbl">LinkedIn</span>
                    <strong className="ct-qval">{PROFILE.linkedinLabel}</strong>
                    <span className="ct-qact">Open profile →</span>
                  </a>
                </div>

                <form className="ct-form" onSubmit={handleSubmit} noValidate>
                  <div className="ct-row">
                    <label className="field-box">
                      <span>Your name *</span>
                      <input
                        name="name"
                        autoComplete="name"
                        maxLength={100}
                        placeholder="e.g. Aayush Sharma"
                        value={formState.name}
                        onChange={(e) => {
                          setFormError('');
                          setFormState((s) => ({ ...s, name: e.target.value }));
                        }}
                      />
                    </label>

                    <label className="field-box">
                      <span>Email address *</span>
                      <input
                        name="email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        maxLength={150}
                        placeholder="you@company.com"
                        value={formState.email}
                        onChange={(e) => {
                          setFormError('');
                          setFormState((s) => ({ ...s, email: e.target.value }));
                        }}
                      />
                    </label>
                  </div>

                  <label className="field-box">
                    <span>Message or opportunity details *</span>
                    <textarea
                      name="about"
                      rows={3}
                      maxLength={1200}
                      placeholder="Tell me about the internship, entry-level role, or collaboration..."
                      value={formState.about}
                      onChange={(e) => {
                        setFormError('');
                        setFormState((s) => ({ ...s, about: e.target.value }));
                      }}
                    />
                  </label>

                  <fieldset className="ct-budget">
                    <legend>Opportunity type</legend>
                    {OPPORTUNITY_TYPES.map((type) => (
                      <button
                        key={type}
                        type="button"
                        aria-pressed={oppType === type}
                        onClick={() => setOppType(type)}
                      >
                        {type}
                      </button>
                    ))}
                  </fieldset>

                  {formError ? (
                    <p className="ct-err" role="alert">
                      {formError}
                    </p>
                  ) : null}

                  <div className="ct-send">
                    <button type="submit" className="btn btn-solid">
                      Send via email app
                      <ArrowIcon />
                    </button>

                    {submittedText ? (
                      <button
                        type="button"
                        className="btn btn-pill"
                        onClick={() => copyValue('draft', submittedText)}
                      >
                        {copiedKey === 'draft'
                          ? 'Draft copied to clipboard!'
                          : 'No email app? Copy drafted message'}
                      </button>
                    ) : (
                      <p className="ct-note">
                        {PROFILE.location} · Direct replies via email
                      </p>
                    )}
                  </div>
                </form>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="foot">
        <div className="foot-top">
          <div className="foot-say">
            <p className="foot-h">
              Open for internships
              <br />
              &amp; entry-level roles.
            </p>
            <a className="foot-mail" href={`mailto:${PROFILE.email}`}>
              {PROFILE.email}
            </a>
          </div>

          <div className="foot-connect" aria-label="Direct profiles and email">
            <a
              href={isSafeHref(PROFILE.github) ? PROFILE.github : '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="foot-pill glass"
            >
              <span className="foot-pill-lbl">GitHub</span>
              <strong>{PROFILE.githubLabel}</strong>
            </a>
            <a
              href={isSafeHref(PROFILE.linkedin) ? PROFILE.linkedin : '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="foot-pill glass"
            >
              <span className="foot-pill-lbl">LinkedIn</span>
              <strong>{PROFILE.linkedinLabel}</strong>
            </a>
            <a href={`mailto:${PROFILE.email}`} className="foot-pill glass">
              <span className="foot-pill-lbl">Email</span>
              <strong>{PROFILE.email}</strong>
            </a>
          </div>
        </div>

        <div className="foot-base">
          <p className="foot-made">
            <BrandMark size={16} />
            <span>{PROFILE.brand}</span>
          </p>
          <p>
            <span>© 2026 {PROFILE.fullName}</span>
          </p>
        </div>
      </footer>
      <Suspense fallback={null}>
        <CertificateModal
          cert={selectedCertIdx !== null ? CERTIFICATES[selectedCertIdx] : null}
          onClose={() => setSelectedCertIdx(null)}
          onPrev={() =>
            setSelectedCertIdx((idx) =>
              idx === null ? null : (idx - 1 + CERTIFICATES.length) % CERTIFICATES.length
            )
          }
          onNext={() =>
            setSelectedCertIdx((idx) =>
              idx === null ? null : (idx + 1) % CERTIFICATES.length
            )
          }
        />
      </Suspense>
    </>
  );
}
