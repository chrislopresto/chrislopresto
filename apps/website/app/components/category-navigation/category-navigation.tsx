import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { useLocation } from 'react-router';
import { SiteLink as Link } from '../../styles/page-transition';
import { DotIcon, type DotIconName } from '../dot-icon/dot-icon';
import { motionScale } from '../../../theme/system-scales';

export type CategoryPage = 'home' | 'music' | 'thoughts';
export type CategoryItem = { id: string; label: string; icon: DotIconName; artClassName?: string };
export const homeCategories = [
  { id: 'bio', label: 'Bio', icon: 'human' },
  { id: 'music', label: 'Music', icon: 'keyboard' },
  { id: 'good-things', label: 'Good Things', icon: 'heart' },
  { id: 'thoughts', label: 'Thoughts', icon: 'thoughts' },
] as const satisfies readonly CategoryItem[];
/** Bio subjects are real anchors within the homepage-only Bio category. */
export const homeBioCategories = [
  { id: 'software', label: 'Software', icon: 'system' },
  { id: 'bio-music', label: 'Music', icon: 'keyboard' },
  { id: 'misc', label: 'Miscellaneous', icon: 'playingCard' },
] as const satisfies readonly CategoryItem[];
export const publishedThoughtsCategories = [
  { id: 'talks', label: 'Talks', icon: 'presentation' },
] as const satisfies readonly CategoryItem[];
// Preserve legacy direct links without advertising the unpublished section.
export const thoughtsCategories = [
  ...publishedThoughtsCategories,
  { id: 'articles', label: 'Articles', icon: 'article' },
] as const satisfies readonly CategoryItem[];

export function CategoryMark({ item, size = 28 }: { item: CategoryItem; size?: number }) {
  return <DotIcon name={item.icon} size={size} className={`category-dot-art ${item.artClassName ?? ''}`} />;
}

/** Let the mounted category page handle deliberate motion; otherwise keep
 * ordinary native links (including reduced motion and no-JS navigation). */
export function requestCategoryJump(id: string, focus = false, nativeOverview = false) {
  return !window.dispatchEvent(
    new CustomEvent('site-category-jump', { cancelable: true, detail: { id, focus, nativeOverview } }),
  );
}

export function CategoryNavigation({
  items,
  activeSection,
  label,
  className = '',
}: {
  items: readonly CategoryItem[];
  activeSection: string;
  label: string;
  className?: string;
}) {
  return (
    <nav aria-label={label} className={`site-category-nav ${className}`}>
      {items.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          aria-current={activeSection === item.id ? 'location' : undefined}
          onFocus={(event) => {
            const link = event.currentTarget;
            const row = link.parentElement;
            if (!row) return;
            const visible = row.getBoundingClientRect();
            const item = link.getBoundingClientRect();
            if (item.left < visible.left) row.scrollBy({ left: item.left - visible.left, behavior: 'instant' });
            else if (item.right > visible.right)
              row.scrollBy({ left: item.right - visible.right, behavior: 'instant' });
          }}
          onClick={(event) => {
            if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            if (requestCategoryJump(item.id, event.detail === 0)) event.preventDefault();
          }}
        >
          <CategoryMark item={item} />
          <span>{item.label}</span>
        </a>
      ))}
    </nav>
  );
}

export type BreadcrumbAncestor = {
  label: string;
  to: string;
  icon: DotIconName;
  compact?: 'icon' | string;
};

const categoryAncestors: Record<CategoryPage, readonly BreadcrumbAncestor[]> = {
  home: [{ label: 'Home', to: '/', icon: 'home' }],
  music: [{ label: 'Music', to: '/music', icon: 'keyboard' }],
  thoughts: [{ label: 'Thoughts', to: '/thoughts', icon: 'thoughts' }],
};

/** Keep the current section prominent while providing real, navigable ancestors. */
export function BreadcrumbNavigation({
  ancestors,
  children,
  current = 'location',
  currentLabel,
}: {
  ancestors: readonly BreadcrumbAncestor[];
  children: ReactNode;
  current?: 'page' | 'location';
  currentLabel?: string;
}) {
  const location = useLocation();
  const listRef = useRef<HTMLOListElement>(null);
  const trailKey = ancestors.map(({ to }) => to).join('|');

  useEffect(() => {
    const list = listRef.current;
    if (current === 'page' && list) list.scrollLeft = list.scrollWidth - list.clientWidth;
  }, [current, trailKey]);

  return (
    <nav aria-label="Breadcrumb" className="site-breadcrumb">
      <ol ref={listRef}>
        {ancestors.map(({ label, to, icon, compact }) => (
          <li key={to} className={label.length > 24 ? 'site-breadcrumb-long-ancestor' : undefined}>
            <Link
              to={to}
              title={label}
              aria-label={label}
              data-compact={compact === 'icon' ? 'icon' : undefined}
              onClick={(event) => {
                if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                if (current === 'location' && to === location.pathname && window.location.hash) {
                  if (requestCategoryJump('overview', event.detail === 0)) event.preventDefault();
                }
              }}
            >
              <DotIcon name={icon} size={20} />
              <span className={compact ? 'site-breadcrumb-full-label' : undefined}>{label}</span>
              {compact && compact !== 'icon' && (
                <span className="site-breadcrumb-compact-label" aria-hidden="true">
                  {compact}
                </span>
              )}
            </Link>
            <span className="site-breadcrumb-separator" aria-hidden="true" />
          </li>
        ))}
        <li className="site-breadcrumb-current" aria-current={current} aria-label={currentLabel}>
          {children}
        </li>
      </ol>
    </nav>
  );
}

export function CategoryIndicator({ page, item }: { page: CategoryPage; item: CategoryItem }) {
  const aliases =
    page === 'music'
      ? { className: 'music-current-section', labelClass: 'music-current-section-label', 'data-music-section': item.id }
      : page === 'home'
        ? { className: 'home-current-section', labelClass: 'home-current-section-label', 'data-home-section': item.id }
        : {
            className: 'thoughts-current-section',
            labelClass: 'thoughts-current-section-label',
            'data-thoughts-section': item.id,
          };
  const { className, labelClass, ...data } = aliases;
  return (
    <BreadcrumbNavigation ancestors={categoryAncestors[page]}>
      <span className={`site-current-category ${className}`} data-category-id={item.id} {...data}>
        <CategoryMark item={item} />
        <span className={`site-current-category-label ${labelClass}`}>{item.label}</span>
      </span>
    </BreadcrumbNavigation>
  );
}

type CategoryOptions = {
  page: CategoryPage;
  pageRef: RefObject<HTMLElement | null>;
  categories: readonly CategoryItem[];
  legacyQueryKey?: string;
  /** Resolve historical or nested target anchors to their visible category. */
  resolveHash?: (hash: string) => string | undefined;
};

type AnchorLock = { id: string; settledY: number | null };

export function useCategorySection({ page, pageRef, categories, legacyQueryKey, resolveHash }: CategoryOptions) {
  const [activeSection, setActiveSection] = useState('overview');
  const location = useLocation();
  const explicitLocation = useRef<(() => void) | null>(null);

  useEffect(() => {
    const content = pageRef.current;
    if (!content) return;
    const header =
      document.querySelector<HTMLElement>('.site-header-stack') ??
      document.querySelector<HTMLElement>('.site-global-header');
    const validIds = new Set(categories.map(({ id }) => id));
    const dock = header?.querySelector<HTMLElement>('.site-category-dock');
    const index = content.querySelector<HTMLElement>('.site-category-nav');
    const headerOffset = () =>
      (header?.getBoundingClientRect().height ?? 0) + (dock?.getBoundingClientRect().height ?? 0);
    let active = '';
    let frame = 0;
    let settleTimer = 0;
    let lock: AnchorLock | null = null;
    let pendingScroll = false;
    let scrollFrame = 0;
    let nativeOverviewScrolling = false;
    let finishNativeOverview: (() => void) | null = null;

    const isModalOpen = () => !!document.querySelector('.site-menu-popup, [cmdk-dialog]');
    const measure = () => {
      const height = headerOffset();
      if (!height) return;
      content.style.setProperty('--category-header-offset', `${height}px`);
      if (page === 'music') content.style.setProperty('--music-header-offset', `${height}px`);
    };
    const publish = (id: string) => {
      if (active === id) return;
      active = id;
      setActiveSection(id);
      window.dispatchEvent(new CustomEvent('site-category-change', { detail: { page, id } }));
    };
    const clearLock = (cancelNative = false) => {
      if (cancelNative && nativeOverviewScrolling) window.scrollTo({ top: window.scrollY, behavior: 'instant' });
      nativeOverviewScrolling = false;
      finishNativeOverview = null;
      lock = null;
      window.clearTimeout(settleTimer);
      window.cancelAnimationFrame(scrollFrame);
      scrollFrame = 0;
      delete document.documentElement.dataset.sectionJump;
    };
    const settleLock = () => {
      window.clearTimeout(settleTimer);
      if (!lock) return;
      if (scrollFrame) return;
      settleTimer = window.setTimeout(() => {
        if (lock) lock.settledY = window.scrollY;
      }, 100);
    };
    const lockTo = (id: string) => {
      lock = { id, settledY: null };
      publish(id);
      settleLock();
    };
    const categoryForHash = (hash: string) => {
      const raw = hash.replace(/^#/, '');
      if (validIds.has(raw)) return raw;
      if (page === 'home' && homeBioCategories.some(({ id }) => id === raw)) return 'bio';
      const resolved = resolveHash?.(hash);
      return resolved && validIds.has(resolved) ? resolved : undefined;
    };
    const syncUrl = (id: string) => {
      const url = new URL(window.location.href);
      if (id === 'overview') {
        if (categoryForHash(url.hash)) url.hash = '';
      } else {
        url.hash = id;
      }
      if (url.href !== window.location.href) {
        // Keep React Router's key and history index; no navigation or additional entry.
        window.history.replaceState(window.history.state, '', url);
      }
    };
    const update = (fromScroll: boolean) => {
      if (isModalOpen()) return;
      if (lock) {
        if (scrollFrame) {
          publish(lock.id);
          return;
        }
        if (fromScroll && lock.settledY !== null && Math.abs(window.scrollY - lock.settledY) > 2) {
          clearLock();
        } else {
          if (fromScroll && lock.settledY === null) settleLock();
          publish(lock.id);
          return;
        }
      }
      const edge = (header?.getBoundingClientRect().bottom ?? 0) + (dock?.getBoundingClientRect().height ?? 0) + 24;
      let current = 'overview';
      for (const { id } of categories) {
        const section = document.getElementById(id);
        if (section && content.contains(section) && section.getBoundingClientRect().top <= edge) current = id;
      }
      // Short last sections can be reached without crossing the reading edge.
      // Explicit anchor locks take precedence over the document-bottom fallback.
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        current = categories.at(-1)?.id ?? current;
      }
      // The full index owns navigation until it has passed behind the dock.
      // A direct jump may still hold its explicit category independently.
      const indexBottom = index?.getBoundingClientRect().bottom;
      const dockBottom = (header?.getBoundingClientRect().bottom ?? 0) + (dock?.getBoundingClientRect().height ?? 0);
      if (indexBottom !== undefined && indexBottom > dockBottom + 1) current = 'overview';
      publish(current);
      if (fromScroll) syncUrl(current);
    };
    const schedule = (fromScroll = false) => {
      pendingScroll ||= fromScroll;
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const didScroll = pendingScroll;
        pendingScroll = false;
        measure();
        update(didScroll);
      });
    };
    const readLocation = () => {
      const url = new URL(window.location.href);
      const category = categoryForHash(url.hash);
      if (category) {
        lockTo(category);
        return;
      }
      const legacy = legacyQueryKey && url.searchParams.get(legacyQueryKey);
      const legacyTarget = page === 'home' && legacy === 'music' ? 'bio-music' : legacy;
      const legacyCategory = legacyTarget ? categoryForHash(`#${legacyTarget}`) : undefined;
      if (!url.hash && legacyQueryKey && legacyTarget && legacyCategory) {
        url.searchParams.delete(legacyQueryKey);
        url.hash = legacyTarget;
        window.history.replaceState(window.history.state, '', url);
        lockTo(legacyCategory);
        window.requestAnimationFrame(() => {
          measure();
          document.getElementById(legacyTarget)?.scrollIntoView({ block: 'start', behavior: 'instant' });
          settleLock();
        });
        return;
      }
      clearLock();
      schedule();
    };
    const onJump = (event: Event) => {
      const { id, focus, nativeOverview } =
        (event as CustomEvent<{ id?: unknown; focus?: boolean; nativeOverview?: boolean }>).detail ?? {};
      if (typeof id !== 'string') return;
      const category = id === 'overview' ? id : categoryForHash(`#${id}`);
      const target = id === 'overview' ? content : document.getElementById(id);
      if (!category || !target || !event.cancelable || !content.contains(target)) return;
      clearLock(true);
      lockTo(category);
      const root = document.documentElement;
      event.preventDefault();
      const focusTarget = () => {
        if (!focus || id === 'overview') return;
        const hadTabIndex = target.hasAttribute('tabindex');
        if (!hadTabIndex) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        if (!hadTabIndex) target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
      };

      // Maintain a real history entry, including the router's index/key. The
      // scroll observer already manages category hashes with replaceState.
      const url = new URL(window.location.href);
      url.hash = id === 'overview' ? '' : id;
      if (url.href !== window.location.href) {
        const state = window.history.state;
        window.history.pushState(
          { ...state, idx: (state?.idx ?? 0) + 1, key: Math.random().toString(36).slice(2, 10) },
          '',
          url,
        );
      }

      // Browser-native smooth anchors have browser-defined timing. A bounded
      // eased flight makes intentional navigation feel consistent on phones
      // and desktops, without changing manual scrolling or deep-link landings.
      const from = window.scrollY;
      const destination = () => {
        if (id === 'overview') return 0;
        const margin = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || headerOffset();
        return Math.max(
          0,
          Math.min(
            window.scrollY + target.getBoundingClientRect().top - margin,
            document.documentElement.scrollHeight - window.innerHeight,
          ),
        );
      };
      if (root.dataset.motion !== 'on') {
        window.scrollTo({ top: destination(), behavior: 'instant' });
        if (lock) lock.settledY = window.scrollY;
        focusTarget();
        return;
      }
      // The home wordmark is different from section/breadcrumb navigation:
      // leave the scroll to WebKit's own compositor (including its dynamic
      // browser chrome), rather than driving it with repeated JS scrollTo
      // writes. Retain our URL/history lock until the native scroll settles.
      if (id === 'overview' && nativeOverview) {
        if (from <= 1) {
          if (lock) lock.settledY = from;
          return;
        }
        root.dataset.sectionJump = 'true';
        window.clearTimeout(settleTimer);
        nativeOverviewScrolling = true;
        const finish = () => {
          if (!nativeOverviewScrolling) return;
          nativeOverviewScrolling = false;
          finishNativeOverview = null;
          window.cancelAnimationFrame(scrollFrame);
          scrollFrame = 0;
          delete root.dataset.sectionJump;
          if (window.scrollY <= 1) {
            if (lock) lock.settledY = window.scrollY;
          } else {
            clearLock();
            schedule(true);
          }
        };
        finishNativeOverview = finish;
        let start: number | undefined;
        const monitor = (now: number) => {
          start ??= now;
          // Native scrollend is preferred; only observe the position on
          // older browsers. A bounded timeout releases a cancelled flight.
          if (window.scrollY <= 1 || now - start > 2000) finish();
          else scrollFrame = window.requestAnimationFrame(monitor);
        };
        window.scrollTo({ top: 0, behavior: 'smooth' });
        scrollFrame = window.requestAnimationFrame(monitor);
        return;
      }
      const distance = Math.abs(destination() - from);
      const minimum = Number.parseFloat(motionScale.sectionMin);
      const maximum = Number.parseFloat(motionScale.sectionMax);
      const duration = Math.min(maximum, minimum + distance * 0.065);
      let start: number | undefined;
      root.dataset.sectionJump = 'true';
      window.clearTimeout(settleTimer);
      const step = (now: number) => {
        start ??= now;
        const progress = distance < 2 ? 1 : Math.min(1, (now - start) / duration);
        const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
        window.scrollTo({ top: from + (destination() - from) * eased, behavior: 'instant' });
        if (progress < 1) {
          scrollFrame = window.requestAnimationFrame(step);
        } else {
          scrollFrame = 0;
          delete root.dataset.sectionJump;
          if (lock) lock.settledY = window.scrollY;
          if (focus && id !== 'overview') {
            const hadTabIndex = target.hasAttribute('tabindex');
            if (!hadTabIndex) target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
            if (!hadTabIndex) target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
          }
        }
      };
      scrollFrame = window.requestAnimationFrame(step);
    };
    const onScroll = () => schedule(true);
    const onScrollEnd = () => {
      if (window.scrollY <= 1) finishNativeOverview?.();
    };
    const motionObserver = new MutationObserver(() => {
      const root = document.documentElement;
      if (root.dataset.motion === 'reduced' && root.dataset.sectionJump) {
        clearLock(true);
        schedule(true);
      }
    });
    motionObserver.observe(document.documentElement, { attributeFilter: ['data-motion'] });
    const onResize = () => schedule();
    const onIntent = () => {
      if (!isModalOpen()) {
        const wasAnimating = !!scrollFrame;
        clearLock(true);
        if (wasAnimating) schedule(true);
      }
    };
    const onPopState = () => {
      clearLock();
      readLocation();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) onIntent();
    };

    explicitLocation.current = readLocation;
    const initialFrame = window.requestAnimationFrame(() => {
      measure();
      readLocation();
      update(false);
    });
    const observer = new ResizeObserver(onResize);
    observer.observe(content);
    if (header) observer.observe(header);
    if (dock) observer.observe(dock);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scrollend', onScrollEnd, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('hashchange', readLocation);
    window.addEventListener('popstate', onPopState);
    window.addEventListener('site-category-jump', onJump);
    window.addEventListener('wheel', onIntent, { passive: true });
    window.addEventListener('touchmove', onIntent, { passive: true });
    window.addEventListener('pointerdown', onIntent, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      explicitLocation.current = null;
      observer.disconnect();
      motionObserver.disconnect();
      clearLock();
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(initialFrame);
      window.clearTimeout(settleTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('scrollend', onScrollEnd);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('hashchange', readLocation);
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('site-category-jump', onJump);
      window.removeEventListener('wheel', onIntent);
      window.removeEventListener('touchmove', onIntent);
      window.removeEventListener('pointerdown', onIntent);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [page, pageRef, categories, legacyQueryKey, resolveHash]);

  // React Router's hash navigation uses pushState, which does not fire a
  // native hashchange event. Read the actual URL for either route mechanism.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => explicitLocation.current?.());
    return () => window.cancelAnimationFrame(frame);
  }, [location.key, location.hash, location.search]);

  return activeSection;
}
