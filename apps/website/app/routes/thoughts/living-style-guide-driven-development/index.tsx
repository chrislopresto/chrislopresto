import type { MetaFunction } from 'react-router';
import { shareLoader, shareMetadata } from '../../../utilities/share-metadata';
import { SiteLink as ReactRouterLink } from '../../../styles/page-transition';
import { Page } from '../../../components/page/page';
import { Heading } from '../../../components/heading/heading';
import { css } from '../../../../styled-system/css';
import { Link } from '../../../components/link/link';
import { externalLinkProps } from '../../../utilities/link';

export const loader = shareLoader;
export const meta: MetaFunction<typeof loader> = ({ data }) =>
  shareMetadata('emberTalk', data?.shareOrigin, data?.sharePalette);

export default function Index() {
  return (
    <Page className="talk-detail">
      <Page.Header title="Living Style Guide Driven Development">
        <p>EmberConf 2016</p>
      </Page.Header>
      <Page.Section className={css({ vr: true })}>
        <Heading as="h2" variant="heading">
          Synopsis
        </Heading>
        <p className={css({ vr: true })}>
          Creating a living design system is essential to developing a cohesive experience for users over the lifetime
          of a product. Ember tooling and conventions make this easier than you might expect.
        </p>
        <p>
          By organizing your application functionality into Ember components, you can easily build a living style guide
          to showcase key features, design patterns, and user interactions. This fashion of style guide driven
          development enables a rapid implementation and feedback cycle, a comprehensive overview of key features, and
          the blissful feeling of providing order in a chaotic world.
        </p>
      </Page.Section>
      <Page.Section className={css({ vr: true })}>
        <Heading as="h2" variant="heading">
          Video
        </Heading>
        <div className={css({ aspectRatio: '16/9' })}>
          <iframe
            width="100%"
            height="100%"
            src="https://www.youtube.com/embed/Z1lL_Zo62h0"
            title="YouTube video player"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
        <Link render={<ReactRouterLink to="transcript">Full transcript</ReactRouterLink>} />
      </Page.Section>
      <Page.Section className={css({ vr: true })}>
        <Heading as="h2" variant="heading">
          Slides
        </Heading>
        <Link
          render={
            <ReactRouterLink to="slides" {...externalLinkProps}>
              <img
                alt="Title slide for the EmberConf 2016 presentation Chris gave called Living Style Guide Driven Development"
                src="https://get.chrislopresto.com/living-style-guide-driven-development/0000.png"
              />
            </ReactRouterLink>
          }
        />
      </Page.Section>
    </Page>
  );
}
