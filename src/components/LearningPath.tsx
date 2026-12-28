import { useState, useEffect } from 'react';
import { format } from '../i18n/format.ts';
import type { Dict } from '../i18n/strings/types.ts';

/**
 * The learning path's lesson cards and read toggles. Three exports share them:
 * `LevelLessons` for one level's page, `TopicLessons` for a topic's page, and
 * `CollectionList` for a list outside the ladder (the Inclusive Finances hub).
 *
 * Copy reaches this island as props, never as an import of the catalog.
 * `dict()` reads a runtime registry holding every language, so importing it
 * here would put both catalogs in the client bundle; `Dict` above is imported
 * as a *type*, which is erased at compile time. The same goes for links: the
 * pages build them with `localizedPath` and pass them in, so this module never
 * names a locale.
 *
 * Privacy (see the privacy notice): reading progress still comes from the
 * existing nidhi-reading-progress key and never leaves the browser. Nothing new
 * is stored.
 */

/**
 * One locale's slice of `learn.island`. Imported as a type only.
 */
type Strings = Dict['learn']['island'];

export interface PostData {
  id: string;
  title: string;
  description: string;
  pubDate: string;
  level: 'discovery' | 'building' | 'psychology' | 'optimizing' | 'mastery' | 'inclusive-finances';
  readingTime: number;
  tags: string[];
  /** What the lesson covers: its "In this lesson" phrases (utils/learnPosts.ts). */
  covers?: string[];
  /** Locale-aware link to the lesson, built by the page with localizedPath. */
  href: string;
  /** Ladder level whose section shows this post (see utils/companions.ts). */
  pathLevel?: string;
  /** Host post title, for Inclusive Finances companions. */
  companionTitle?: string;
  /** Published within the last week when the page was built (utils/learnPosts.ts). */
  isNew?: boolean;
}

/** How long a card carries the "New" label after publication. */
const NEW_FOR_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * The level colours. CSS custom properties, not copy: the same six names in
 * every language, so they stay here rather than travelling through the
 * catalog. Defined in global.css, per theme, so a level stays legible in light
 * and dark mode.
 */
const LEVEL_COLORS: Record<string, string> = {
  discovery: 'var(--level-discovery)',
  building: 'var(--level-building)',
  psychology: 'var(--level-psychology)',
  optimizing: 'var(--level-optimizing)',
  mastery: 'var(--level-mastery)',
  'inclusive-finances': 'var(--level-inclusive-finances)',
};

/** Each level's colour as text, 8:1 or more on every surface (#761); lines and rings keep LEVEL_COLORS. */
const LEVEL_TEXT_COLORS: Record<string, string> = Object.fromEntries(
  Object.keys(LEVEL_COLORS).map((level) => [level, `var(--level-${level}-text)`]),
);

/** Inclusive Finances is not a step of the ladder: its posts sit inside the levels. */
const INCLUSIVE = 'inclusive-finances';
/** Inclusive posts are optional follow-ups: shown on the path, never counted toward progress. */
const isOptional = (p: PostData) => p.level === INCLUSIVE;

/** Props every card needs beyond the post itself. */
interface CardContext {
  strings: Strings;
  /** The Inclusive Finances level name, for a companion with no host line. */
  inclusiveLabel: string;
  /** BCP-47 tag for the card's short date, so a month reads in the page's language. */
  dateLocale: string;
}

function companionLine(post: PostData, onPath: boolean, { strings, inclusiveLabel }: CardContext): React.ReactNode {
  if (!post.companionTitle) {
    return onPath ? format(strings.companionOptionalLabel, { label: inclusiveLabel }) : inclusiveLabel;
  }
  // The host is an English lesson's title, so it gets its own `lang` inside a
  // line in the page's language.
  const [before, after = ''] = (onPath ? strings.companionOptionalFollows : strings.companionFollows).split('{host}');
  return <>{before}<span lang="en">{post.companionTitle}</span>{after}</>;
}

function CompassIcon({ size = 20 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
    </svg>
  );
}

function CheckIcon({ fresh }: { fresh: boolean }) {
  return (
    <svg className={`lp-checkIcon${fresh ? ' lp-checkIcon--new' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

const STORAGE_KEY = 'nidhi-reading-progress';

/** Synchronize all three lists, including when returning from a lesson via
 * Back. Read before editing and confirm the write before changing the UI. */
function readMarks(): Set<string> {
  const ids: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  if (!Array.isArray(ids) || !ids.every(id => typeof id === 'string')) throw new Error('Invalid reading list');
  return new Set(ids);
}

function useMarks() {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [readPosts, setReadPosts] = useState<Set<string>>(new Set());

  useEffect(() => {
    function restore() {
      try {
        setReadPosts(readMarks());
        setReady(true);
      } catch {
        setReady(false);
      }
    }
    function onStorage(event: StorageEvent) {
      if (!event.key || event.key === STORAGE_KEY) restore();
    }
    restore();
    window.addEventListener('pageshow', restore);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('pageshow', restore);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  function save(source: string, ids: string[], marked: boolean) {
    try {
      const next = readMarks();
      for (const id of ids) {
        if (marked) next.add(id);
        else next.delete(id);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
      setReadPosts(next);
      setFailed(null);
    } catch {
      setFailed(source);
    }
  }

  function toggleRead(id: string) {
    save(id, [id], !readPosts.has(id));
  }
  return { readPosts, ready, failed, toggleRead, save };
}

interface ReadToggleProps {
  description: string;
  hint: string;
  isRead: boolean;
  onToggle: () => void;
  label: string;
}

function ReadToggle({ isRead, onToggle, label, description, hint }: ReadToggleProps) {
  // Pressed on this page: only then does the tick fade in.
  const [pressed, setPressed] = useState(false);
  return (
    <button
      className={`lp-readToggle ${isRead ? 'lp-readToggleActive' : ''}`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); setPressed(true); onToggle(); }}
      aria-pressed={isRead}
      aria-label={label}
      aria-describedby={description}
      title={hint}
    >
      {isRead && <CheckIcon fresh={pressed} />}
    </button>
  );
}

interface PostNodeProps extends CardContext {
  post: PostData;
  isRead: boolean;
  isStartHere: boolean;
  /** A lesson of this list is read already: the marked one is the next, not the first. */
  started?: boolean;
  canMark: boolean;
  saveFailed: boolean;
  /** The lesson's heading level, one below the heading its list stands under. */
  heading?: 'h2' | 'h3';
  levelColor: string;
  /** The level's colour as text (#761); the level colour when not given. */
  levelText?: string;
  onToggleRead: (id: string) => void;
  /**
   * Position of the post in its level's reading order (1-based) and the
   * level's count, shown together. Undefined for optional companion posts and
   * off-path lists.
   */
  step?: number;
  stepCount?: number;
  /** On the learning path an inclusive card is marked optional; on its own hub it is not. */
  onPath?: boolean;
}

function PostNode({ post, isRead, isStartHere, canMark, saveFailed, started = false, heading: Heading = 'h2', levelColor, levelText = levelColor, onToggleRead, onPath = true, step, stepCount, strings, inclusiveLabel, dateLocale }: PostNodeProps) {
  const ctx: CardContext = { strings, inclusiveLabel, dateLocale };
  const d = new Date(post.pubDate);
  // One Intl call, so each language puts the day and month in its own order
  // ("Apr 19", "19 अप्रैल"). UTC, because a pubDate is a UTC midnight: a local
  // time zone west of UTC would show the day before.
  const dateStr = d.toLocaleDateString(dateLocale, { month: 'short', day: 'numeric', timeZone: 'UTC' });
  // "New" lasts a week from publication. The first render takes the build's
  // answer, so it is the same HTML the server sent and hydration has nothing
  // to repair; the reader's clock decides once the card is mounted (#347).
  const [fresh, setFresh] = useState(post.isNew ?? false);
  useEffect(() => {
    setFresh(Date.now() - new Date(post.pubDate).getTime() < NEW_FOR_MS);
  }, [post.pubDate]);
  const isNew = !isRead && fresh;
  const isInclusive = post.level === INCLUSIVE;
  const cardClasses = [
    'lp-nodeCard',
    isRead ? 'lp-nodeCardRead' : '',
    isStartHere ? 'lp-nodeCardStartHere' : '',
    isInclusive ? 'lp-nodeCardCompanion' : '',
  ].filter(Boolean).join(' ');

  return (
    <div className="lp-postNode" role="listitem">
      <div className="lp-nodeDotWrapper">
        <div
          className={`lp-nodeDot ${isInclusive ? 'lp-nodeDotCompanion' : ''}`}
          style={{
            borderColor: levelColor,
            background: isRead ? levelColor : undefined,
          }}
        />
      </div>
      <div className="lp-nodeConnector" aria-hidden="true" />
      <div className={cardClasses} style={!isRead && !isStartHere ? { borderLeftColor: levelColor } : undefined}>
        {(isStartHere || isNew) && (
          <div className="lp-cardBadges">
            {isStartHere && <span className="lp-startHereLabel">{started ? strings.next : strings.startHere}</span>}
            {isNew && <span className="lp-newLabel">{strings.new}</span>}
          </div>
        )}
        <div className="lp-cardTop">
          <div className="lp-cardMeta">
            {step !== undefined && (
              <span className="lp-cardStep" style={{ color: levelText, borderColor: levelColor }} aria-label={format(strings.step, { step, count: stepCount ?? '' })}>
                {step}
              </span>
            )}
            <span className="lp-cardReadingTime">{post.readingTime} {strings.minRead}</span>
            {/* The label is written once at build time and once in the browser,
                whose month abbreviations can differ: the built text stays. */}
            <span className="lp-cardDate" suppressHydrationWarning>{dateStr}</span>
          </div>
          {canMark && <ReadToggle
            isRead={isRead}
            onToggle={() => onToggleRead(post.id)}
            label={strings.markRead}
            description={`lesson-${post.id}`}
            hint={isRead ? strings.markUnread : strings.markRead}
          />}
        </div>
        {isInclusive && (
          <p className="lp-cardCompanion" style={{ color: levelText }}>
            <CompassIcon size={13} />
            <span>{companionLine(post, onPath, ctx)}</span>
          </p>
        )}
        {/* Lessons are English on every edition, so their words carry their own
            language for a screen reader on a Hindi page. */}
        <Heading className="lp-cardHead" id={`lesson-${post.id}`}>
          <a href={post.href} lang="en" hrefLang="en" className={`lp-cardTitle ${isRead ? 'lp-cardTitleRead' : ''}`} data-attr={`blog-card-${post.id}`}>
            {post.title}
          </a>
        </Heading>
        {saveFailed && <p role="alert" className="lp-markError">{strings.markFailed}</p>}
        {/* One of the two says what the lesson is about, never both. */}
        {!post.covers?.length && <p className="lp-cardDesc" lang="en">{post.description}</p>}
        {/* What the lesson covers, so a reader can tell whether it is the one
            they want before opening it (council, Dec 6 2026): two phrases,
            the rest in a native fold. */}
        {post.covers && post.covers.length > 0 && (
          <div className="lp-covers">
            <p className="lp-coversLabel">{strings.covers}</p>
            <ul lang="en">{post.covers.slice(0, 2).map((c) => <li key={c}>{c}</li>)}</ul>
            {post.covers.length > 2 && (
              <details>
                <summary>{strings.moreCovers}</summary>
                <ul lang="en">{post.covers.slice(2).map((c) => <li key={c}>{c}</li>)}</ul>
              </details>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Flat list of post cards with the same read toggles as the learning path,
 * for pages that list a collection outside the ladder (the Inclusive
 * Finances hub). Reads and writes the same reading-progress key, so a post
 * marked read here shows as read on the learning path and the other way
 * round.
 */
export function CollectionList({ posts, ...ctx }: { posts: PostData[] } & CardContext) {
  const { readPosts, ready, failed, toggleRead } = useMarks();

  return (
    <div className="lp-pathContainer" role="list">
      <div className="lp-pathLine" role="presentation" />
      {posts.map((post) => (
        <PostNode
          key={post.id}
          post={post}
          {...ctx}
          isRead={readPosts.has(post.id)}
          isStartHere={false}
          levelColor={LEVEL_COLORS[post.level]}
          levelText={LEVEL_TEXT_COLORS[post.level]}
          canMark={ready}
          saveFailed={failed === post.id}
          onToggleRead={toggleRead}
          onPath={false}
        />
      ))}
    </div>
  );
}

/**
 * One level's lessons, for its own page (/blog/<level>/): progress for the
 * level, the mark-as-read buttons, and the lesson cards in reading order,
 * with Inclusive Finances follow-ups after the lesson they build on. Reads
 * and writes the same reading-progress key as everywhere else.
 */
interface LevelProps extends CardContext {
  level: string;
  units: {
    id: string;
    label: string;
    count: string;
    question: string;
    outcome: string;
    minutes: number;
    posts: PostData[];
    practice: { href: string; title: string; english: boolean }[];
  }[];
  moduleWords: Pick<Dict['modules'], 'first' | 'marks' | 'skip' | 'practice' | 'progress'>;
}

export function LevelLessons({ level, units, moduleWords: m, ...ctx }: LevelProps) {
  const posts = units.flatMap(u => u.posts);
  const { readPosts, ready, failed, toggleRead, save } = useMarks();
  const color = LEVEL_COLORS[level];
  const core = posts.filter((p) => p.level === level);
  const setLevelRead = (read: boolean) => save('level', core.map(p => p.id), read);

  const readCount = core.filter((p) => readPosts.has(p.id)).length;
  const allRead = core.length > 0 && readCount === core.length;
  const firstUnread = core.find((p) => !readPosts.has(p.id));
  const steps = new Map(core.map((p, i) => [p.id, i + 1]));

  return (
    <div className="lp-pathContainer lp-levelPage" style={{ '--level-color': color, '--level-text-color': LEVEL_TEXT_COLORS[level] } as React.CSSProperties}>
      <p className="learn-note">{m.skip}</p>
      <ol className="lp-outline">
        {units.map(unit => (
          <li key={unit.id}>
            <a href={`#module-${unit.id}`}>{unit.question}</a>
            <span>{unit.minutes} {ctx.strings.minRead}</span>
          </li>
        ))}
      </ol>
      <div className="lp-levelPageProgress" hidden={!ready}>
        <p className="learn-note">{m.marks}</p>
        {firstUnread && <a href={firstUnread.href} hrefLang="en">{m.first} · <span lang="en">{firstUnread.title}</span></a>}
        <span>{format(ctx.strings.readCount, { read: readCount, total: core.length })}</span>
        <div className="lp-levelPageBar">
          <div style={{ width: `${core.length ? (readCount / core.length) * 100 : 0}%`, background: color }} />
        </div>
      </div>
      <div className="lp-levelActions" hidden={!ready}>
        {allRead ? (
          <button type="button" className="lp-levelAction" onClick={() => setLevelRead(false)} data-attr={`lp-mark-level-unread-${level}`}>
            {ctx.strings.markLevelUnread}
          </button>
        ) : (
          <button type="button" className="lp-levelAction" onClick={() => setLevelRead(true)} data-attr={`lp-mark-level-read-${level}`}>
            {ctx.strings.markLevelRead}
          </button>
        )}
      </div>
      {failed === 'level' && <p role="alert">{ctx.strings.markFailed}</p>}
      {units.map(unit => {
        const required = unit.posts.filter(p => !isOptional(p));
        const first = required.find(p => !readPosts.has(p.id));
        const marked = required.filter(p => readPosts.has(p.id)).length;
        return (
          <section className="lp-unit" id={`module-${unit.id}`} key={unit.id}>
            <p className="learn-unitMeta">{unit.label} · {unit.count} · {unit.minutes} {ctx.strings.minRead}</p>
            <h2>{unit.question}</h2>
            <p>{unit.outcome}</p>
            {ready && <p className="learn-note">
              {format(m.progress, { read: marked, total: required.length })}
              {first && <> · <a href={first.href} hrefLang="en">{m.first}</a></>}
            </p>}
            <div className="lp-levelPosts" role="list">
              {unit.posts.map(post => (
                <PostNode
                  key={post.id}
                  post={post}
                  {...ctx}
                  heading="h3"
                  step={steps.get(post.id)}
                  stepCount={core.length}
                  isRead={readPosts.has(post.id)}
                  isStartHere={post.id === first?.id}
                  started={marked > 0}
                  levelColor={isOptional(post) ? LEVEL_COLORS[INCLUSIVE] : color}
                  levelText={LEVEL_TEXT_COLORS[post.level]}
                  canMark={ready}
                  saveFailed={failed === post.id}
                  onToggleRead={toggleRead}
                />
              ))}
            </div>
            {unit.practice.length > 0 && (
              <div className="lp-practice">
                <strong>{m.practice}</strong>
                <ul>
                  {unit.practice.map(link => (
                    <li key={link.href}><a href={link.href} lang={link.english ? 'en' : undefined} hrefLang={link.english ? 'en' : undefined}>{link.title}</a></li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

export interface TopicGroup {
  /** A ladder level, or 'inclusive-finances' for the guides beside it. */
  level: string;
  /** The level's name in the page's language. */
  label: string;
  /** Locale-aware link to that level's own page, built by the page. */
  href: string;
  /** Posts of this topic in reading order; `step` is the post's place in its whole level. */
  posts: (PostData & { step?: number; stepCount?: number })[];
  /** How many lessons the whole level has, for "All Discovery lessons (16)". */
  levelTotal: number;
}

/**
 * One topic's lessons (/blog/tag/<tag>/), grouped by level in reading order,
 * with the same cards and read toggles as the level pages. Each group links
 * to its full level; step numbers show where a lesson sits in that level.
 */
export function TopicLessons({ groups, ...ctx }: { groups: TopicGroup[] } & CardContext) {
  const { readPosts, ready, failed, toggleRead } = useMarks();

  const firstUnreadId = groups
    .flatMap((g) => g.posts)
    .find((p) => !isOptional(p) && !readPosts.has(p.id))?.id ?? null;
  const started = groups.some((g) => g.posts.some((p) => readPosts.has(p.id)));

  return (
    <div className="lp-pathContainer lp-levelPage lp-topicPage">
      {groups.map((group) => {
        const color = LEVEL_COLORS[group.level];
        const inclusive = group.level === INCLUSIVE;
        return (
          <section
            key={group.level}
            className="lp-topicGroup"
            aria-labelledby={`topic-${group.level}`}
            style={{ '--level-color': color, '--level-text-color': LEVEL_TEXT_COLORS[group.level] } as React.CSSProperties}
          >
            <div className="lp-topicGroupHead">
              <h2 id={`topic-${group.level}`} style={{ color: LEVEL_TEXT_COLORS[group.level] }}>{group.label}</h2>
              <a href={group.href} data-attr={`topic-level-${group.level}`}>
                {format(inclusive ? ctx.strings.allGuides : ctx.strings.allLessons, { level: group.label })} ({group.levelTotal})
              </a>
            </div>
            <div className="lp-levelPosts" role="list">
              {group.posts.map((post) => (
                <PostNode
                  key={post.id}
                  post={post}
                  {...ctx}
                  step={inclusive ? undefined : post.step}
                  stepCount={post.stepCount}
                  isRead={readPosts.has(post.id)}
                  isStartHere={post.id === firstUnreadId}
                  started={started}
                  heading="h3"
                  levelColor={color}
                  levelText={LEVEL_TEXT_COLORS[group.level]}
                  canMark={ready}
                  saveFailed={failed === post.id}
                  onToggleRead={toggleRead}
                  onPath={!inclusive}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
