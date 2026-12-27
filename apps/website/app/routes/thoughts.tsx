import type { MetaFunction } from 'react-router';
import { Page } from '../components/page/page';
import { Heading } from '../components/heading/heading';
import { Link } from 'react-router';

import { css } from '../../styled-system/css';

import emberConf2016Still from '../images/chris-lopresto-speaking-at-ember-conf-2016.jpg';
import railsConf2018Still from '../images/chris-lopresto-speaking-at-rails-conf-2018.jpg';
import { Card } from '../components/card/card';

export const meta: MetaFunction = () => {
  return [{ title: 'Chris LoPresto | Thoughts' }, { name: 'description', content: 'Chris LoPresto | Thoughts' }];
};

export default function Index() {
  return (
    <Page>
      <Page.Header title="Thoughts" />
      <Page.Section>
        <h2 className="page-section-title">Conference Talks</h2>
        <div className="talk-list">
          <article className="talk-entry">
            <Link to="/thoughts/hot-swapping-our-rails-front-end-in-secret">
              <Card
                css={{
                  display: 'grid',
                  gridTemplateColumns: { base: '1fr', md: 'minmax(0, 2fr) minmax(0, 3fr)' },
                  overflow: 'hidden',
                }}
              >
                <Card.Image alt="Chris LoPresto speaking at RailsConf 2018" src={railsConf2018Still} />
                <Card.Body>
                  <Heading as="h3" variant="heading">
                    Hot Swapping Our Rails Front End in Secret
                  </Heading>
                  <p className="talk-meta">RailsConf 2018</p>
                  <p className={css({ textStyle: 'body' })}>
                    “Everything looks like this, but we want it to look like that.” This is the story of how the team at
                    Betterment replaced our front end code base to launch our new brand. Across all our apps. In secret.
                    And make everything responsive. In 8 weeks.
                  </p>
                </Card.Body>
              </Card>
            </Link>
          </article>
          <article className="talk-entry">
            <Link to="/thoughts/living-style-guide-driven-development">
              <Card
                css={{
                  display: 'grid',
                  gridTemplateColumns: { base: '1fr', md: 'minmax(0, 2fr) minmax(0, 3fr)' },
                  overflow: 'hidden',
                }}
              >
                <Card.Image alt="Chris LoPresto speaking at EmberConf 2016" src={emberConf2016Still} />
                <Card.Body>
                  <Heading as="h3" variant="heading">
                    Living Style Guide Driven Development
                  </Heading>
                  <p className="talk-meta">EmberConf 2016</p>
                  <p className={css({ textStyle: 'body' })}>
                    Creating a living design system is essential to developing a cohesive experience for users over the
                    lifetime of a product. Ember tooling and conventions make this easier than you might expect.
                  </p>
                </Card.Body>
              </Card>
            </Link>
          </article>
        </div>
      </Page.Section>
    </Page>
  );
}
