import { useRef } from 'react';
import { useLocation, type MetaFunction } from 'react-router';
import { shareLoader, shareMetadata } from '../utilities/share-metadata';
import {
  thoughtsCategories,
  publishedThoughtsCategories,
  useCategorySection,
} from '../components/category-navigation/category-navigation';
import { DotIcon } from '../components/dot-icon/dot-icon';
import { Page } from '../components/page/page';
import { Heading } from '../components/heading/heading';
import { SiteLink as Link } from '../styles/page-transition';

import { css } from '../../styled-system/css';

import emberConf2016Still from '../images/chris-lopresto-speaking-at-ember-conf-2016-960.webp';
import emberConf2016Thumbnail from '../images/chris-lopresto-speaking-at-ember-conf-2016-480.webp';
import '../styles/thoughts.css';
import railsConf2018Still from '../images/chris-lopresto-speaking-at-rails-conf-2018-960.webp';
import railsConf2018Thumbnail from '../images/chris-lopresto-speaking-at-rails-conf-2018-480.webp';

export const loader = shareLoader;
export const meta: MetaFunction<typeof loader> = ({ data }) =>
  shareMetadata('thoughts', data?.shareOrigin, data?.sharePalette);

export default function Index() {
  const pageRef = useRef<HTMLDivElement>(null);
  const legacyArticles = useLocation().hash === '#articles';
  const activeSection = useCategorySection({
    page: 'thoughts',
    pageRef,
    categories: legacyArticles ? thoughtsCategories : publishedThoughtsCategories,
  });
  return (
    <div ref={pageRef} data-category-page="thoughts" data-active-section={activeSection}>
      <Page>
        <Page.Header compact title="Thoughts">
          <p>Conference talks, slides, and transcripts.</p>
        </Page.Header>
        <Page.Section id="talks" aria-labelledby="thoughts-talks-heading" className="thoughts-category-section">
          <h2 id="thoughts-talks-heading" className="thoughts-visually-hidden">
            <DotIcon name={thoughtsCategories[0].icon} size={25} />
            Conference Talks
          </h2>
          <div className="talk-list">
            <article className="talk-entry">
              <Link to="/thoughts/hot-swapping-our-rails-front-end-in-secret">
                <div>
                  <div className="talk-image">
                    <img
                      alt="Chris LoPresto speaking at RailsConf 2018"
                      src={railsConf2018Still}
                      srcSet={`${railsConf2018Thumbnail} 480w, ${railsConf2018Still} 960w`}
                      sizes="(min-width: 640px) 35vw, 100vw"
                      width={960}
                      height={540}
                      decoding="async"
                    />
                  </div>
                  <div>
                    <Heading as="h3" variant="heading">
                      Hot Swapping Our Rails Front End in Secret
                    </Heading>
                    <p className="talk-meta">RailsConf 2018</p>
                    <p className={css({ textStyle: 'body' })}>
                      “Everything looks like this, but we want it to look like that.” This is the story of how the team
                      at Betterment replaced our front end code base to launch our new brand. Across all our apps. In
                      secret. And make everything responsive. In 8 weeks.
                    </p>
                  </div>
                </div>
              </Link>
            </article>
            <article className="talk-entry">
              <Link to="/thoughts/living-style-guide-driven-development">
                <div>
                  <div className="talk-image">
                    <img
                      alt="Chris LoPresto speaking at EmberConf 2016"
                      src={emberConf2016Still}
                      srcSet={`${emberConf2016Thumbnail} 480w, ${emberConf2016Still} 960w`}
                      sizes="(min-width: 640px) 35vw, 100vw"
                      width={960}
                      height={540}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div>
                    <Heading as="h3" variant="heading">
                      Living Style Guide Driven Development
                    </Heading>
                    <p className="talk-meta">EmberConf 2016</p>
                    <p className={css({ textStyle: 'body' })}>
                      Creating a living design system is essential to developing a cohesive experience for users over
                      the lifetime of a product. Ember tooling and conventions make this easier than you might expect.
                    </p>
                  </div>
                </div>
              </Link>
            </article>
          </div>
        </Page.Section>
        <Page.Section
          id="articles"
          aria-labelledby="thoughts-articles-heading"
          className="thoughts-category-section thoughts-legacy-articles"
        >
          <h2 id="thoughts-articles-heading" className="page-section-title">
            <DotIcon name="article" size={25} />
            Articles
          </h2>
          <p>Coming soon.</p>
        </Page.Section>
      </Page>
    </div>
  );
}
