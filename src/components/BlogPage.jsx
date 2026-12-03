import React, { useMemo, useState } from 'react';
import { BLOG_CATEGORIES, BLOG_POSTS } from '../data/blogData';
import { ArrowIcon } from './Glyph';
import { KineticLetters } from './KineticText';

export function BlogPage({ activeSlug, onNavigate }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [query, setQuery] = useState('');

  const activePost = useMemo(
    () => (activeSlug ? BLOG_POSTS.find((p) => p.slug === activeSlug) : null),
    [activeSlug]
  );

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BLOG_POSTS.filter((post) => {
      const catMatch = selectedCategory === 'All' || post.category === selectedCategory;
      const textMatch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q));
      return catMatch && textMatch;
    });
  }, [selectedCategory, query]);

  if (activeSlug && !activePost) {
    return (
      <section className="blog-wrap" aria-label="Article not found">
        <div className="blog-in">
          <div className="nf-card glass">
            <p className="kick">
              <span>404 · Article Missing</span>
            </p>
            <h1 className="nf-title">This write-up could not be found.</h1>
            <p className="nf-sub">
              The article path <code>/blog/{activeSlug}</code> does not exist or may have moved.
            </p>
            <div className="nf-actions">
              <button
                type="button"
                className="btn btn-solid"
                onClick={() => onNavigate('/blog')}
              >
                Back to all articles
                <ArrowIcon />
              </button>
              <button
                type="button"
                className="btn btn-glass"
                onClick={() => onNavigate('/')}
              >
                Return home
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (activePost) {
    const currentIndex = BLOG_POSTS.findIndex((p) => p.slug === activePost.slug);
    const nextPost = BLOG_POSTS[(currentIndex + 1) % BLOG_POSTS.length];

    return (
      <article
        className="blog-wrap"
        style={{ '--acc': activePost.accent }}
        aria-label={activePost.title}
      >
        <div className="blog-in blog-article-in">
          <button
            type="button"
            className="blog-back"
            onClick={() => onNavigate('/blog')}
          >
            ← All Cybersecurity &amp; Networking Notes
          </button>

          <header className="blog-article-head glass">
            <div className="blog-meta-row">
              <span className="blog-cat" style={{ color: activePost.accent }}>
                {activePost.category}
              </span>
              <span>{activePost.date}</span>
              <span>{activePost.readTime}</span>
            </div>

            <h1 className="blog-article-title">{activePost.title}</h1>
            <p className="blog-article-excerpt">{activePost.excerpt}</p>

            <div className="blog-tags">
              {activePost.tags.map((tag) => (
                <span key={tag} className="blog-tag">
                  {tag}
                </span>
              ))}
            </div>
          </header>

          <div className="blog-takeaways glass">
            <h2>Key Lab Takeaways</h2>
            <ul>
              {activePost.takeaways.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="blog-body">
            {activePost.sections.map((sec) => (
              <section key={sec.heading} className="blog-sec glass">
                <h2>{sec.heading}</h2>
                {sec.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
                {sec.code ? (
                  <pre className="blog-code">
                    <code>{sec.code}</code>
                  </pre>
                ) : null}
              </section>
            ))}
          </div>

          <div className="blog-next glass">
            <div>
              <span className="blog-next-lbl">Next Read</span>
              <h3>{nextPost.title}</h3>
            </div>
            <button
              type="button"
              className="btn btn-solid"
              onClick={() => onNavigate(`/blog/${nextPost.slug}`)}
            >
              Read article
              <ArrowIcon />
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <section className="blog-wrap" aria-label="Cybersecurity and Networking Blog">
      <div className="blog-in">
        <header className="blog-head">
          <p className="kick">
            <span>Field Notes &amp; Lab Write-ups</span>
            <span className="kick-n">{BLOG_POSTS.length} Articles</span>
          </p>
          <h1 className="blog-title">
            <KineticLetters text="Cybersecurity & Networking." />
          </h1>
          <p className="blog-sub">
            Hands-on notes from Wireshark packet captures, multi-branch Cisco Packet Tracer routing,
            Active Directory domain hardening, Linux server administration, and digital forensics labs.
          </p>

          <div className="blog-controls">
            <div className="blog-cats" role="group" aria-label="Filter articles by topic">
              {BLOG_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={selectedCategory === cat}
                  className={`blog-cat-btn ${selectedCategory === cat ? 'is-on' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <label className="blog-search">
              <span className="sr-only">Search articles</span>
              <input
                type="search"
                maxLength={100}
                placeholder="Search Wireshark, IPv4, AD DS, Linux..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
          </div>
        </header>

        {filteredPosts.length === 0 ? (
          <div className="blog-empty glass">
            <p>No articles match &ldquo;{query}&rdquo; in {selectedCategory}.</p>
            <button
              type="button"
              className="btn btn-pill"
              onClick={() => {
                setSelectedCategory('All');
                setQuery('');
              }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="blog-grid">
            {filteredPosts.map((post, idx) => (
              <article
                key={post.slug}
                className={`blog-card glass ${idx === 0 && selectedCategory === 'All' && !query ? 'is-featured' : ''}`}
                style={{ '--acc': post.accent }}
              >
                <div className="blog-meta-row">
                  <span className="blog-cat" style={{ color: post.accent }}>
                    {post.category}
                  </span>
                  <span>{post.date}</span>
                  <span>{post.readTime}</span>
                </div>

                <h2 className="blog-card-title">{post.title}</h2>
                <p className="blog-card-excerpt">{post.excerpt}</p>

                <div className="blog-tags">
                  {post.tags.map((tag) => (
                    <span key={tag} className="blog-tag">
                      {tag}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  className="blog-read-btn"
                  onClick={() => onNavigate(`/blog/${post.slug}`)}
                >
                  <span>Read write-up</span>
                  <ArrowIcon />
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
