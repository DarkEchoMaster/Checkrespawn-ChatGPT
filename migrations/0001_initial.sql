-- CheckRespawn D1 schema, migrated from the existing SQLite schema.
CREATE TABLE IF NOT EXISTS articles (
        id TEXT PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        headline TEXT NOT NULL,
        summary TEXT NOT NULL,
        meta_title TEXT,
        meta_description TEXT,
        category TEXT NOT NULL,
        cover_image TEXT NOT NULL,
        cover_image_alt TEXT,
        cover_image_caption TEXT,
        author_id TEXT NOT NULL,
        author_name TEXT NOT NULL,
        author_avatar TEXT,
        byline_type TEXT NOT NULL DEFAULT 'named_author',
        published_at TEXT NOT NULL,
        updated_at TEXT,
        status TEXT NOT NULL DEFAULT 'published',
        scheduled_for TEXT,
        body_markdown TEXT NOT NULL,
        read_time_minutes INTEGER NOT NULL DEFAULT 6,
        views INTEGER NOT NULL DEFAULT 0,
        comments_count INTEGER NOT NULL DEFAULT 0,
        trending INTEGER NOT NULL DEFAULT 0,
        featured INTEGER NOT NULL DEFAULT 0,
        popular_rank INTEGER,
        is_demo_content INTEGER NOT NULL DEFAULT 0,
        editorial_notes TEXT,
        tags_json TEXT NOT NULL DEFAULT '[]',
        sources_json TEXT NOT NULL DEFAULT '[]',
        review_json TEXT,
        corrections_json TEXT NOT NULL DEFAULT '[]',
        generation_meta_json TEXT
      );

      CREATE INDEX IF NOT EXISTS idx_articles_slug ON articles(slug);
      CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category);
      CREATE INDEX IF NOT EXISTS idx_articles_status ON articles(status);
      CREATE INDEX IF NOT EXISTS idx_articles_published_at ON articles(published_at DESC);

      CREATE TABLE IF NOT EXISTS authors (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        avatar TEXT NOT NULL,
        role TEXT NOT NULL,
        bio TEXT NOT NULL,
        specialties_json TEXT NOT NULL DEFAULT '[]',
        permissions_json TEXT NOT NULL DEFAULT '{}',
        total_articles INTEGER NOT NULL DEFAULT 0,
        last_assigned_at TEXT NOT NULL DEFAULT '',
        articles_assigned_today INTEGER NOT NULL DEFAULT 0,
        twitter_handle TEXT,
        discord_handle TEXT
      );

      CREATE TABLE IF NOT EXISTS pipeline_jobs (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        slot INTEGER NOT NULL,
        scheduled_time TEXT NOT NULL,
        topic_brief TEXT NOT NULL,
        category TEXT NOT NULL,
        assigned_author_id TEXT NOT NULL,
        assigned_author_name TEXT,
        status TEXT NOT NULL,
        article_id TEXT,
        source_urls_json TEXT NOT NULL DEFAULT '[]',
        errors_json TEXT NOT NULL DEFAULT '[]',
        retry_count INTEGER NOT NULL DEFAULT 0,
        last_run_at TEXT,
        review_approved INTEGER NOT NULL DEFAULT 0,
        is_custom_brief INTEGER NOT NULL DEFAULT 0
      );

      CREATE INDEX IF NOT EXISTS idx_pipeline_jobs_date ON pipeline_jobs(date, slot);

      CREATE TABLE IF NOT EXISTS publishing_logs (
        id TEXT PRIMARY KEY,
        timestamp TEXT NOT NULL,
        level TEXT NOT NULL,
        job_id TEXT,
        article_id TEXT,
        message TEXT NOT NULL,
        details TEXT
      );

      CREATE INDEX IF NOT EXISTS idx_publishing_logs_ts ON publishing_logs(timestamp DESC);

      CREATE TABLE IF NOT EXISTS admin_credentials (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        salt TEXT NOT NULL,
        hash TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
