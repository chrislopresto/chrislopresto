import type { Route } from './+types/home';
import type { MetaFunction } from 'react-router';
import { useSearchParams } from 'react-router';
import { Tabs } from '@base-ui/react/tabs';
import { SiteNavigation } from '../components/site-navigation';
import chrisLouiseSpin from '../images/chris-louise-spin.jpg';

export const meta: MetaFunction = () => {
  return [
    { title: 'Chris LoPresto | Engineering leader. Musician.' },
    { name: 'description', content: 'Chris LoPresto | Engineering leader. Musician.' },
  ];
};

export function loader({ context }: Route.LoaderArgs) {
  return { message: context.cloudflare.env.VALUE_FROM_CLOUDFLARE };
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
    <div className="home-page">
      <section className="home-hero" aria-labelledby="home-name">
        <div className="home-intro">
          <h1 className="home-name display-type" id="home-name">
            <span>Chris</span>
            <span>LoPresto</span>
          </h1>
          <p className="home-role">
            Engineering leader.
            <br />
            Musician.
          </p>
          <SiteNavigation variant="hero" />
        </div>
        <figure className="home-photo">
          <img src={chrisLouiseSpin} alt="Chris and Louise playing a game of ping pong" width="960" height="640" />
          <span className="home-ball" aria-hidden="true" />
        </figure>
      </section>
      <section className="home-about" id="about" aria-labelledby="about-title">
        <h2 className="display-type" id="about-title">
          About Chris
        </h2>
        <div className="home-bio">
          <p className="home-bio-lede">
            I am a software engineering leader and musician. I live within striking distance of New York City with my
            wife, daughter, and dog. I grew up as an oldest child in Delaware, the oldest state. I have degrees in Jazz
            Performance (piano) and Computer Science. {loaderData.message}
          </p>

          <Tabs.Root value={currentTab} onValueChange={handleTabChange}>
            <Tabs.List className="bio-tabs">
              <Tabs.Tab value="software" className="bio-tab">
                Software
              </Tabs.Tab>
              <Tabs.Tab value="music" className="bio-tab">
                Music
              </Tabs.Tab>
              <Tabs.Tab value="misc" className="bio-tab">
                Misc
              </Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="software">
              <section>
                <h3>Software</h3>
                <p className="bio-paragraph">
                  Chris is an engineering leader with experience building teams and inspiring change. He has a track
                  record of accelerating product development while leveling up engineering and design orgs. Over the
                  course of his career, Chris has played with Patriot Missile System schematics, been CTO of a
                  venture-funded startup, given conference talks, and accrued several stories.
                </p>
              </section>
            </Tabs.Panel>

            <Tabs.Panel value="music">
              <section>
                <h3>Music</h3>
                <p className="bio-paragraph">
                  Chris has performed at iconic venues<sup>1</sup> and dive bars
                  <sup>2</sup> around the world
                  <sup>3</sup>, most notably with Roc Nation / Epic Records recording artist Hugo. Chris has performed
                  on Late Night with David Letterman, Jimmy Kimmel Live!, X Factor, and morning shows that film far too
                  early.
                </p>
                <section className="bio-notes">
                  <hr />
                  <p>
                    <sup>1</sup>&nbsp;Carnegie Hall
                    <br />
                    <sup>2</sup>&nbsp;The Ground Floor
                    <br />
                    <sup>3</sup>&nbsp;Olympic arena in Beijing
                    <br />
                  </p>
                </section>
              </section>
            </Tabs.Panel>

            <Tabs.Panel value="misc">
              <section>
                <h3>Misc</h3>
                <p className="bio-paragraph">
                  Chris is an Eagle Scout who has visited 47 of the 50 states and ridden a private elevator with a pope
                  <sup>4</sup>. He is always game to debate which is better, cake or pie
                  <sup>5</sup>.
                </p>
                <section className="bio-notes">
                  <hr />
                  <p>
                    <sup>4</sup>&nbsp;Neither of us was pope at the time
                    <br />
                    <sup>5</sup>&nbsp;Cake
                    <br />
                  </p>
                </section>
              </section>
            </Tabs.Panel>
          </Tabs.Root>
        </div>
      </section>
    </div>
  );
}
