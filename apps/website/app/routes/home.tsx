import type { Route } from './+types/home';
import { useSearchParams } from 'react-router';
import { Tabs } from '@base-ui/react/tabs';
import chrisLouiseSpin from '../images/chris-louise-spin.jpg';
import { BioMark } from '../components/bio-mark/bio-mark';
import '../styles/homepage.css';

export function meta({ data }: Route.MetaArgs) {
  const origin = data?.shareOrigin ?? 'https://chrislopresto.com';
  const title = 'Chris LoPresto';
  const description = 'Engineering leader. Musician.';
  const image = `${origin}/share-home.jpg`;
  return [
    { title: `${title} | ${description}` },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: 'https://chrislopresto.com/' },
    { property: 'og:image', content: image },
    { property: 'og:image:type', content: 'image/jpeg' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    {
      property: 'og:image:alt',
      content: 'Chris LoPresto wordmark and a photograph of Chris and Louise playing ping pong',
    },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: image },
  ];
}

export function loader({ context, request }: Route.LoaderArgs) {
  return { message: context.cloudflare.env.VALUE_FROM_CLOUDFLARE, shareOrigin: new URL(request.url).origin };
}

const TAB_VALUES = ['software', 'music', 'misc'] as const;
type TabValue = (typeof TAB_VALUES)[number];

export default function Index({ loaderData }: Route.ComponentProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawBio = searchParams.get('bio');
  const currentTab: TabValue = TAB_VALUES.includes(rawBio as TabValue) ? (rawBio as TabValue) : 'software';

  function handleTabChange(value: string | null) {
    if (!value) return;
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value === 'software') {
          next.delete('bio');
        } else {
          next.set('bio', value);
        }
        return next;
      },
      { replace: false, preventScrollReset: true },
    );
  }

  return (
    <div className="home-revision">
      <figure className="home-primary-print">
        <img src={chrisLouiseSpin} alt="Chris and Louise playing a game of ping pong" width="960" height="640" />
      </figure>

      <section className="home-about-intro" aria-labelledby="home-about-heading">
        <h2 className="home-about-heading" id="home-about-heading">
          About Chris
        </h2>
        <p>
          I am a software engineering leader and musician. I live within striking distance of New York City with my
          wife, daughter, and dog. I grew up as an oldest child in Delaware, the oldest state. I have degrees in Jazz
          Performance (piano) and Computer Science. {loaderData.message}
        </p>
      </section>

      <section className="home-bio-section" aria-label="More about Chris">
        <Tabs.Root value={currentTab} onValueChange={handleTabChange}>
          <Tabs.List className="home-bio-tabs">
            <Tabs.Tab value="software" className="home-bio-trigger">
              <BioMark kind="software" small />
              Software
            </Tabs.Tab>
            <Tabs.Tab value="music" className="home-bio-trigger">
              <BioMark kind="music" small />
              Music
            </Tabs.Tab>
            <Tabs.Tab value="misc" className="home-bio-trigger">
              <BioMark kind="misc" small />
              Misc
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="software" className="home-bio-panel">
            <section className="home-bio-content">
              <BioMark kind="software" />
              <h3>A software bio...</h3>
              <p>
                Chris is an engineering leader with experience building teams and inspiring change. He has a track
                record of accelerating product development while leveling up engineering and design orgs. Over the
                course of his career, Chris has played with Patriot Missile System schematics, been CTO of a
                venture-funded startup, given conference talks, and accrued several stories.
              </p>
            </section>
          </Tabs.Panel>

          <Tabs.Panel value="music" className="home-bio-panel">
            <section className="home-bio-content">
              <BioMark kind="music" />
              <h3>A music bio...</h3>
              <p>
                Chris has performed at iconic venues<sup>1</sup> and dive bars
                <sup>2</sup> around the world
                <sup>3</sup>, most notably with Roc Nation / Epic Records recording artist Hugo. Chris has performed on
                Late Night with David Letterman, Jimmy Kimmel Live!, X Factor, and morning shows that film far too
                early.
              </p>
              <div className="home-bio-footnotes">
                <hr />
                <p>
                  <sup>1</sup>&nbsp;Carnegie Hall
                  <br />
                  <sup>2</sup>&nbsp;The Ground Floor
                  <br />
                  <sup>3</sup>&nbsp;Olympic arena in Beijing
                </p>
              </div>
            </section>
          </Tabs.Panel>

          <Tabs.Panel value="misc" className="home-bio-panel">
            <section className="home-bio-content">
              <BioMark kind="misc" />
              <h3>A miscellaneous blurb...</h3>
              <p>
                Chris is an Eagle Scout who has visited 47 of the 50 states and ridden a private elevator with a pope
                <sup>4</sup>. He is always game to debate which is better, cake or pie
                <sup>5</sup>.
              </p>
              <div className="home-bio-footnotes">
                <hr />
                <p>
                  <sup>4</sup>&nbsp;Neither of us was pope at the time
                  <br />
                  <sup>5</sup>&nbsp;Cake
                </p>
              </div>
            </section>
          </Tabs.Panel>
        </Tabs.Root>
      </section>
    </div>
  );
}
