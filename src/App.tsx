import React, { useState, useEffect, useRef } from 'react';
import { Article, Author } from './types.js';
import { Header } from './components/Header.js';
import { TrendingBar } from './components/TrendingBar.js';
import { HeroBanner } from './components/HeroBanner.js';
import { ArticleCard } from './components/ArticleCard.js';
import { RightRail } from './components/RightRail.js';
import { CategoryPillars } from './components/CategoryPillars.js';
import { ArticleDetail } from './components/ArticleDetail.js';
import { AuthorsView } from './components/AuthorsView.js';
import { AboutView } from './components/AboutView.js';
import { EditorialDashboard } from './components/EditorialDashboard.js';
import { SearchModal } from './components/SearchModal.js';
import { SubscribeModal } from './components/SubscribeModal.js';
import { RssModal } from './components/RssModal.js';
import { Footer } from './components/Footer.js';
import { AdminLoginModal } from './components/AdminLoginModal.js';
import { GameSubmissionModal } from './components/GameSubmissionModal.js';
import { useAdminAuth } from './context/AdminAuthContext.js';
import { applyDocumentSeo } from './utils/seo.js';
import { RefreshCw, Lock, Shield, LogOut, ArrowLeft } from 'lucide-react';

const PATH_TO_SECTION: Record<string, string> = {
  '/': 'Home',
  '/news': 'News',
  '/reviews': 'Reviews',
  '/indie-games': 'Indie Games',
  '/features': 'Features',
  '/guides': 'Guides',
  '/industry': 'Industry',
  '/hardware': 'Hardware',
  '/authors': 'Authors',
  '/about': 'About',
};

const SECTION_TO_PATH: Record<string, string> = {
  Home: '/',
  News: '/news',
  Reviews: '/reviews',
  'Indie Games': '/indie-games',
  Features: '/features',
  Guides: '/guides',
  Industry: '/industry',
  Hardware: '/hardware',
  Authors: '/authors',
  About: '/about',
};

function parseRoutePath(): { onAdmin: boolean; onSubmitGame: boolean; section: string; articleSlug: string | null } {
  if (typeof window === 'undefined') {
    return { onAdmin: false, onSubmitGame: false, section: 'Home', articleSlug: null };
  }
  const cleanPath = window.location.pathname.replace(/\/+$/, '') || '/';
  if (cleanPath === '/admin') {
    return { onAdmin: true, onSubmitGame: false, section: 'Home', articleSlug: null };
  }
  if (cleanPath.startsWith('/article/')) {
    let slug = cleanPath.slice('/article/'.length);
    try {
      slug = decodeURIComponent(slug);
    } catch {
      // Preserve the raw segment so an invalid URL fails gracefully.
    }
    return { onAdmin: false, onSubmitGame: false, section: 'Home', articleSlug: slug || null };
  }
  if (cleanPath.toLowerCase() === '/submit-game') {
    return { onAdmin: false, onSubmitGame: true, section: 'Home', articleSlug: null };
  }
  const matchedSection = PATH_TO_SECTION[cleanPath.toLowerCase()] || 'Home';
  return { onAdmin: false, onSubmitGame: false, section: matchedSection, articleSlug: null };
}

function isAdminPath(): boolean {
  return parseRoutePath().onAdmin;
}

export function App() {
  const { isAdmin, adminToken, openLoginModal, logout } = useAdminAuth();
  const [initialRoute] = useState(() => parseRoutePath());
  const [onAdminRoute, setOnAdminRoute] = useState<boolean>(initialRoute.onAdmin);
  const [onSubmitGameRoute, setOnSubmitGameRoute] = useState<boolean>(initialRoute.onSubmitGame);
  const [currentSection, setCurrentSection] = useState<string>(initialRoute.section);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [pendingArticleSlug, setPendingArticleSlug] = useState<string | null>(initialRoute.articleSlug);
  const [selectedTag, setSelectedTag] = useState<string | undefined>(undefined);
  const articleSelectionRequest = useRef(0);

  const [articles, setArticles] = useState<Article[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Modals
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isSubscribeOpen, setIsSubscribeOpen] = useState<boolean>(false);
  const [isRssOpen, setIsRssOpen] = useState<boolean>(false);

  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseRoutePath();
      setOnAdminRoute(parsed.onAdmin);
      setOnSubmitGameRoute(parsed.onSubmitGame);
      setSelectedTag(undefined);
      if (parsed.articleSlug) {
        setPendingArticleSlug(parsed.articleSlug);
      } else {
        setPendingArticleSlug(null);
        setSelectedArticle(null);
        setCurrentSection(parsed.section);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Fetch articles and authors from server
  const loadData = async () => {
    try {
      setLoading(true);
      const articleHeaders: Record<string, string> = {};
      if (onAdminRoute && adminToken) {
        articleHeaders.Authorization = `Bearer ${adminToken}`;
      }
      const [articlesRes, authorsRes] = await Promise.all([
        fetch('/api/articles?limit=100', { headers: articleHeaders }),
        fetch('/api/authors'),
      ]);

      if (articlesRes.ok) {
        const articlesData = await articlesRes.json();
        setArticles(articlesData.articles || []);
      }

      if (authorsRes.ok) {
        const authorsData = await authorsRes.json();
        setAuthors(authorsData || []);
      }
    } catch (err) {
      console.error('Failed to load initial data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [onAdminRoute, adminToken]);

  // Resolve deep-linked /article/:slug route once articles load or fallback fetch
  useEffect(() => {
    if (!pendingArticleSlug || onAdminRoute) return;

    const match = articles.find(
      (a) => a.slug === pendingArticleSlug || a.id === pendingArticleSlug
    );
    if (match) {
      setSelectedArticle(match);
      setPendingArticleSlug(null);
      return;
    }

    if (!loading) {
      fetch(`/api/articles/${encodeURIComponent(pendingArticleSlug)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.article) {
            setSelectedArticle(data.article);
          }
          setPendingArticleSlug(null);
        })
        .catch(() => {
          setPendingArticleSlug(null);
        });
    }
  }, [pendingArticleSlug, articles, loading, onAdminRoute]);

  // Dynamically keep document title, meta description, canonical URL, OG/Twitter tags, and JSON-LD in sync
  useEffect(() => {
    if (onAdminRoute) {
      document.title = 'Editorial Admin Portal | Check Respawn';
      return;
    }
    applyDocumentSeo({
      article: selectedArticle,
      section: currentSection,
      selectedTag,
    });
  }, [onAdminRoute, selectedArticle, currentSection, selectedTag]);

  const exitSubmitGameRoute = () => {
    window.history.pushState({}, '', '/');
    setOnSubmitGameRoute(false);
    setCurrentSection('Home');
    setSelectedArticle(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exitAdminRoute = () => {
    window.history.pushState({}, '', '/');
    setOnAdminRoute(false);
    setOnSubmitGameRoute(false);
    setSelectedArticle(null);
    setPendingArticleSlug(null);
    setCurrentSection('Home');
  };

  const handleSelectArticle = (article: Article) => {
    const selectionId = ++articleSelectionRequest.current;
    const nextUrl = `/article/${encodeURIComponent(article.slug || article.id)}`;
    if (window.location.pathname !== nextUrl) {
      window.history.pushState({}, '', nextUrl);
    }
    setOnAdminRoute(false);
    setOnSubmitGameRoute(false);
    setPendingArticleSlug(null);
    setSelectedArticle(article);
    // Track the view in the background without letting an older response
    // replace a newer article if the reader taps stories quickly.
    fetch(`/api/articles/${encodeURIComponent(article.slug || article.id)}`, {
      headers: { Accept: 'application/json' },
      keepalive: true,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (
          selectionId !== articleSelectionRequest.current ||
          window.location.pathname !== nextUrl ||
          !data?.article
        ) return;
        setSelectedArticle(data.article);
        setArticles((current) =>
          current.map((item) => item.id === data.article.id ? data.article : item)
        );
      })
      .catch((error) => console.warn('Article view tracking failed:', error));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackFromArticle = () => {
    const targetPath = SECTION_TO_PATH[currentSection] || '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setPendingArticleSlug(null);
    setSelectedArticle(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSection = (section: string) => {
    const targetPath = SECTION_TO_PATH[section] || '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setCurrentSection(section);
    setOnSubmitGameRoute(false);
    setPendingArticleSlug(null);
    setSelectedArticle(null);
    setSelectedTag(undefined);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTagClick = (tag: string) => {
    if (selectedTag?.toLowerCase() === tag.toLowerCase()) {
      setSelectedTag(undefined);
    } else {
      if (window.location.pathname !== '/') {
        window.history.pushState({}, '', '/');
      }
      setSelectedTag(tag);
      setPendingArticleSlug(null);
      setSelectedArticle(null);
      setCurrentSection('Home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Find specific article by ID for standalone admin route preview
  const handleViewArticleById = (articleId: string) => {
    const found = articles.find((a) => a.id === articleId);
    if (found) {
      handleSelectArticle(found);
    } else {
      const headers: Record<string, string> = {};
      if (adminToken) {
        headers.Authorization = `Bearer ${adminToken}`;
      }
      fetch(`/api/articles/${articleId}`, { headers })
        .then((res) => res.json())
        .then((data) => {
          if (data.article) {
            handleSelectArticle(data.article);
          }
        })
        .catch(console.error);
    }
  };

  // Standalone game submission page, separate from the navigation and editorial feed.
  if (onSubmitGameRoute) {
    return (
      <div className="min-h-screen w-full bg-[#F4F7FB] text-slate-900 dark:bg-[#090C10] dark:text-[#E6EDF3] font-['Outfit'] antialiased">
        <div className="border-b border-slate-200 bg-white dark:border-[#1A2332] dark:bg-[#080B10]">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
            <button onClick={exitSubmitGameRoute} className="inline-flex items-center gap-2 text-xs font-bold tracking-wide text-slate-600 hover:text-slate-950 dark:text-[#9AABC0] dark:hover:text-white">
              <ArrowLeft className="h-4 w-4" /> BACK TO CHECK RESPAWN
            </button>
            <span className="font-['Chakra_Petch'] text-xs font-black tracking-widest text-slate-500 dark:text-[#8292A7]">CHECK RESPAWN</span>
          </div>
        </div>
        <main className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
          <div className="mb-7 max-w-2xl">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.22em] text-slate-500 dark:text-[#8192A8]">Independent gaming journalism</p>
            <h1 className="font-['Chakra_Petch'] text-3xl font-black uppercase text-slate-950 dark:text-white sm:text-4xl">Submit Your Game</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-[#91A1B5]">Share your game with the Check Respawn editorial team. Provide your game details and a contact email so our team can review your submission.</p>
          </div>
          <GameSubmissionModal isOpen={true} standalone onClose={exitSubmitGameRoute} />
        </main>
      </div>
    );
  }

  // Standalone /admin portal (completely separated from the main site UI)
  if (onAdminRoute) {
    return (
      <div className="min-h-screen w-full overflow-x-clip bg-[#F4F7FB] text-slate-900 dark:bg-[#090C10] dark:text-[#E6EDF3] flex flex-col font-['Outfit'] antialiased transition-colors duration-200">
        <div className="border-b border-slate-200 dark:border-[#1A2332] bg-white dark:bg-[#080B10]">
          <div className="max-w-7xl mx-auto px-4 lg:px-8 py-3 flex items-center justify-between gap-4">
            <button
              onClick={exitAdminRoute}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-[#111724] dark:hover:bg-[#182234] dark:text-[#9AB0C7] text-xs font-['Chakra_Petch'] font-bold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>BACK TO CHECK RESPAWN</span>
            </button>

            {isAdmin && (
              <button
                onClick={async () => {
                  await logout();
                  exitAdminRoute();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-600 dark:bg-[#111724] dark:hover:bg-[#FF3B30]/10 dark:text-[#9AB0C7] dark:hover:text-[#FF5252] text-xs font-['Chakra_Petch'] font-bold"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>SIGN OUT</span>
              </button>
            )}
          </div>
        </div>

        <main className="flex-grow w-full">
          {isAdmin ? (
            <EditorialDashboard onViewArticle={handleViewArticleById} />
          ) : (
            <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 dark:bg-[#00FF9D]/10 border border-emerald-200 dark:border-[#00FF9D]/30 flex items-center justify-center text-emerald-700 dark:text-[#00FF9D]">
                <Lock className="w-7 h-7" />
              </div>
              <h2 className="text-2xl font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white">
                EDITORIAL ADMIN PORTAL
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-[#8E9EB2] leading-relaxed">
                Sign in with your administrator passcode to manage the daily ChatGPT publishing pipeline.
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={openLoginModal}
                  className="px-5 py-2.5 bg-gradient-to-r from-sky-600 to-emerald-600 text-white dark:from-[#00E5FF] dark:to-[#00FF9D] dark:text-[#06090F] font-['Chakra_Petch'] font-black text-xs uppercase tracking-wider rounded-xl inline-flex items-center gap-2"
                >
                  <Shield className="w-4 h-4" />
                  <span>ADMIN SIGN IN</span>
                </button>
                <button
                  onClick={exitAdminRoute}
                  className="px-4 py-2.5 bg-white dark:bg-[#111724] border border-slate-200 dark:border-[#1E2B3E] text-slate-700 dark:text-[#9AB0C7] font-['Chakra_Petch'] font-bold text-xs uppercase rounded-xl"
                >
                  RETURN TO SITE
                </button>
              </div>
            </div>
          )}
        </main>

        <AdminLoginModal />
      </div>
    );
  }

  // Public site shows strictly published articles
  const publishedArticles = articles.filter((a) => a.status === 'published');

  const featuredArticle =
    publishedArticles.find((a) => a.featured) || publishedArticles[0] || null;

  const popularArticles = [...publishedArticles].sort(
    (a, b) => (b.views || 0) - (a.views || 0)
  );

  let displayedArticles = publishedArticles;

  if (selectedTag) {
    const tagLower = selectedTag.toLowerCase();
    displayedArticles = publishedArticles.filter(
      (a) =>
        a.tags?.some((t) => t.toLowerCase().includes(tagLower)) ||
        a.headline.toLowerCase().includes(tagLower) ||
        a.category.toLowerCase().includes(tagLower)
    );
  } else if (
    currentSection !== 'Home' &&
    currentSection !== 'Authors' &&
    currentSection !== 'About'
  ) {
    displayedArticles = publishedArticles.filter(
      (a) => a.category.toLowerCase() === currentSection.toLowerCase()
    );
  }

  // Articles excluding the top hero when on Home without tag
  const gridArticles =
    currentSection === 'Home' && !selectedTag && featuredArticle
      ? displayedArticles.filter((a) => a.id !== featuredArticle.id)
      : displayedArticles;

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#F4F7FB] text-slate-900 dark:bg-[#090C10] dark:text-[#E6EDF3] flex flex-col font-['Outfit'] antialiased transition-colors duration-200">
      {/* Top Fixed Header */}
      <Header
        currentSection={selectedArticle ? '' : currentSection}
        onSelectSection={handleSelectSection}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenSubscribe={() => setIsSubscribeOpen(true)}
        onOpenRss={() => setIsRssOpen(true)}
      />

      {/* Small submit CTA sits above the page content, not in the navigation. */}
      <div className="border-b border-slate-200/80 bg-slate-100/90 dark:border-[#1A2737] dark:bg-[#101824]">
        <div className="mx-auto flex max-w-7xl items-center justify-end px-4 py-1.5 lg:px-8">
          <button
            type="button"
            onClick={() => {
              window.history.pushState({}, '', '/submit-game');
              setOnSubmitGameRoute(true);
              setSelectedArticle(null);
              setPendingArticleSlug(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-400/60 bg-slate-300 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-700 transition-colors hover:bg-slate-400 hover:text-slate-950 dark:border-[#53677F] dark:bg-[#34465B] dark:text-[#E2EAF3] dark:hover:bg-[#435A73]"
          >
            Submit Your Game
          </button>
        </div>
      </div>

      {/* Trending Bar */}
      <TrendingBar onTagClick={handleTagClick} selectedTag={selectedTag} />

      {/* Main App Content Viewport */}
      <main className="flex-grow w-full">
        {/* VIEW 1: Single Article Reader */}
        {selectedArticle ? (
          <ArticleDetail
            article={selectedArticle}
            relatedArticles={publishedArticles.filter((a) => a.id !== selectedArticle.id)}
            onBack={handleBackFromArticle}
            onSelectRelated={handleSelectArticle}
            onNavigateAuthor={() => handleSelectSection('Authors')}
          />
        ) : currentSection === 'Authors' ? (
          /* VIEW 2: Authors Masthead Roster */
          <AuthorsView
            authors={authors}
            articles={publishedArticles}
            onSelectArticle={handleSelectArticle}
          />
        ) : currentSection === 'About' ? (
          /* VIEW 3: About & Ethics Charter */
          <AboutView />
        ) : (
          /* VIEW 4: Home & Category Feeds */
          <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-10">
            {/* Tag Filter Notice if active */}
            {selectedTag && (
              <div className="p-4 rounded-xl bg-white dark:bg-[#0F1624] border border-slate-200 dark:border-[#1E2C42] flex items-center justify-between shadow-sm dark:shadow-none">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-600 dark:text-[#8A9EB2]">Showing stories tagged with:</span>
                  <span className="px-2.5 py-1 rounded bg-emerald-600 text-white dark:bg-[#00FF9D] dark:text-[#06090F] font-['Chakra_Petch'] font-black text-xs">
                    #{selectedTag}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-[#5D6F85]">
                    ({displayedArticles.length} found)
                  </span>
                </div>
                <button
                  onClick={() => setSelectedTag(undefined)}
                  className="text-xs text-sky-600 dark:text-[#00E5FF] hover:underline font-['Chakra_Petch'] font-semibold"
                >
                  Clear Filter
                </button>
              </div>
            )}

            {/* Hero Featured Article (Only on Home when no tag filter is active) */}
            {currentSection === 'Home' && !selectedTag && featuredArticle && (
              <section>
                <HeroBanner article={featuredArticle} onSelectArticle={handleSelectArticle} />
              </section>
            )}

            {/* Category Header when inside a specific pillar (News, Reviews, etc.) */}
            {currentSection !== 'Home' && (
              <div className="p-6 rounded-2xl bg-gradient-to-r from-white to-slate-50 dark:from-[#0C121E] dark:to-[#090D15] border border-slate-200 dark:border-[#1A2536] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm dark:shadow-none">
                <div>
                  <span className="text-xs font-['Chakra_Petch'] font-bold text-sky-600 dark:text-[#00E5FF] uppercase tracking-wider">
                    CATEGORY ARCHIVE
                  </span>
                  <h1 className="text-3xl font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white mt-1">
                    {currentSection}
                  </h1>
                  <p className="text-xs text-slate-600 dark:text-[#8E9EB2] mt-1">
                    Curated dispatches, updates, and deep dives published by our verified editorial desk.
                  </p>
                </div>
                <div className="text-xs text-slate-500 dark:text-[#6A7B8F]">
                  <span>{displayedArticles.length} Stories in {currentSection}</span>
                </div>
              </div>
            )}

            {/* Main Content + Right Rail Split Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column (Articles Stream) */}
              <div className="lg:col-span-8 space-y-6">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-[#141C28]">
                  <h2 className="text-sm font-['Chakra_Petch'] font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 dark:bg-[#00FF9D]" />
                    <span>
                      {currentSection === 'Home' && !selectedTag
                        ? 'LATEST EDITORIAL DISPATCHES'
                        : `ALL ${currentSection.toUpperCase()} COVERAGE`}
                    </span>
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-[#5D6F85]">
                    {gridArticles.length} stories available
                  </span>
                </div>

                {loading ? (
                  <div className="py-20 text-center space-y-3">
                    <RefreshCw className="w-6 h-6 text-emerald-600 dark:text-[#00FF9D] animate-spin mx-auto" />
                    <p className="text-xs text-slate-600 dark:text-[#7A8C9E]">Loading stories from Check Respawn database...</p>
                  </div>
                ) : gridArticles.length === 0 ? (
                  <div className="py-16 text-center space-y-3 bg-white dark:bg-[#0B0F18] rounded-2xl border border-slate-200 dark:border-[#182333] p-8 shadow-sm dark:shadow-none">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">No stories match this selection.</p>
                    <p className="text-xs text-slate-600 dark:text-[#6E7F93]">
                      Try selecting another category or clear the tag filter to see all coverage.
                    </p>
                    <button
                      onClick={() => {
                        setSelectedTag(undefined);
                        setCurrentSection('Home');
                      }}
                      className="px-4 py-2 bg-emerald-600 text-white dark:bg-[#00FF9D] dark:text-[#05080E] font-['Chakra_Petch'] font-bold text-xs uppercase rounded-lg"
                    >
                      Return to Home
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {gridArticles.map((article) => (
                      <ArticleCard
                        key={article.id}
                        article={article}
                        onSelect={handleSelectArticle}
                      />
                    ))}
                  </div>
                )}

                {/* Category Pillars & Ethos Banner (Shown on Home) */}
                {currentSection === 'Home' && !selectedTag && (
                  <CategoryPillars
                    onNavigateSection={handleSelectSection}
                    onOpenSubscribe={() => setIsSubscribeOpen(true)}
                  />
                )}
              </div>

              {/* Right Rail Sidebar (Social, Popular Stories, Newsletter) */}
              <div className="lg:col-span-4">
                <RightRail
                  popularArticles={popularArticles}
                  onSelectArticle={handleSelectArticle}
                  onOpenRss={() => setIsRssOpen(true)}
                  onOpenSubscribe={() => setIsSubscribeOpen(true)}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Global Modals */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectArticle={handleSelectArticle}
        onSelectAuthor={() => handleSelectSection('Authors')}
        articles={publishedArticles}
        authors={authors}
      />

      <SubscribeModal
        isOpen={isSubscribeOpen}
        onClose={() => setIsSubscribeOpen(false)}
      />

      <RssModal
        isOpen={isRssOpen}
        onClose={() => setIsRssOpen(false)}
      />


      {/* Persistent Footer */}
      <Footer
        onNavigateSection={handleSelectSection}
        onOpenRss={() => setIsRssOpen(true)}
        onOpenSubscribe={() => setIsSubscribeOpen(true)}
        authorsCount={authors.length || 40}
      />
    </div>
  );
}

export default App;
