import type { Route } from './+types/home';
import { Link } from 'react-router';
import { useRef } from 'react';
import { useAtom, useAtomValue } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import {
  CategoryNavigation,
  homeCategories,
  useCategorySection,
} from '../components/category-navigation/category-navigation';
import chrisLouiseSpin from '../images/chris-louise-spin.jpg';
import musicPhoto from '../music/images/chris-lopresto-stage-rig.jpg';
import nomosPhoto from '../images/good-things/nomos-ahoi-neomatik-siren-blue.webp';
import hotSaucePhoto from '../images/good-things/el-yucateco-green-chile-habanero.png';
import sambaPhoto from '../images/good-things/adidas-samba-og.jpg';
import railsConfPhoto from '../images/chris-lopresto-speaking-at-rails-conf-2018.jpg';
import emberConfPhoto from '../images/chris-lopresto-speaking-at-ember-conf-2016.jpg';
import { DotIcon } from '../components/dot-icon/dot-icon';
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

export function loader({ request }: Route.LoaderArgs) {
  return { shareOrigin: new URL(request.url).origin };
}

type BioPerson = 'first' | 'third';
type BioSection = 'software' | 'music' | 'misc';
const legacyBioPersonAtom = atomWithStorage<BioPerson>('@chrislopresto/website/bioPerson', 'first');
const bioPeopleAtom = atomWithStorage<Partial<Record<BioSection, BioPerson>>>('@chrislopresto/website/bioPeople', {});
const bioPersonLabels = { first: '1st', third: '3rd' } as const;

function BioPersonControl({
  section,
  label,
  value,
  onChange,
}: {
  section: BioSection;
  label: string;
  value: BioPerson;
  onChange: (person: BioPerson) => void;
}) {
  return (
    <fieldset className="home-bio-person">
      <legend className="home-bio-person-legend">{label} bio voice</legend>
      <span className="home-bio-person-context" aria-hidden="true">
        … in the
      </span>
      <div className="home-bio-person-options">
        {(['first', 'third'] as const).map((person) => (
          <label key={person}>
            <input
              type="radio"
              name={`bio-person-${section}`}
              value={person}
              aria-label={person === 'first' ? '1st person' : '3rd person'}
              checked={value === person}
              onChange={() => onChange(person)}
            />
            <span>{bioPersonLabels[person]}</span>
          </label>
        ))}
      </div>
      <span className="home-bio-person-context" aria-hidden="true">
        person
      </span>
    </fieldset>
  );
}

export default function Index() {
  const legacyPerson = useAtomValue(legacyBioPersonAtom);
  const [storedPeople, setPeople] = useAtom(bioPeopleAtom);
  const getPerson = (section: BioSection): BioPerson => {
    const stored = storedPeople?.[section];
    return stored === 'first' || stored === 'third' ? stored : legacyPerson === 'third' ? 'third' : 'first';
  };
  const setPerson = (section: BioSection, person: BioPerson) =>
    setPeople((previous) => ({ ...previous, [section]: person }));
  const softwareFirst = getPerson('software') === 'first';
  const musicFirst = getPerson('music') === 'first';
  const miscFirst = getPerson('misc') === 'first';
  const pageRef = useRef<HTMLDivElement>(null);
  const activeSection = useCategorySection({
    page: 'home',
    pageRef,
    categories: homeCategories,
    legacyQueryKey: 'bio',
  });

  return (
    <div className="home-revision" ref={pageRef} data-category-page="home" data-active-section={activeSection}>
      <figure className="home-primary-print">
        <img src={chrisLouiseSpin} alt="Chris and Louise playing a game of ping pong" width="960" height="640" />
      </figure>

      <section className="home-about-intro" aria-labelledby="home-about-heading">
        <h2 className="home-about-heading" id="home-about-heading">
          About Chris
        </h2>
        <p>I am a software engineering leader and musician.</p>
      </section>

      <div className="home-bio-section">
        <CategoryNavigation
          items={homeCategories}
          activeSection={activeSection}
          label="Home sections"
          className="home-jump-nav"
        />

        <section className="home-primary-section" id="bio" aria-labelledby="home-bio-heading">
          <h2 id="home-bio-heading">
            <DotIcon name={homeCategories[0].icon} size={30} />
            Bio
          </h2>
          <div className="home-bio-group">
            <section className="home-bio-content" id="software" aria-labelledby="home-software-heading">
              <div className="home-bio-header">
                <h3 id="home-software-heading">
                  <DotIcon name="system" size={21} />
                  Software…
                </h3>
                <BioPersonControl
                  section="software"
                  label="Software"
                  value={getPerson('software')}
                  onChange={(person) => setPerson('software', person)}
                />
              </div>
              <BioMark kind="software" />
              <p>
                {softwareFirst ? 'I am' : 'Chris is'} an engineering leader with experience building teams and inspiring
                change. {softwareFirst ? 'I have' : 'He has'} a track record of accelerating product development while
                leveling up engineering and design orgs. Over the course of{' '}
                {softwareFirst ? 'my career, I have' : 'his career, Chris has'} played with Patriot Missile System
                schematics, been CTO of a venture-funded startup, given conference talks, and accrued several stories.
              </p>
              <p>
                {softwareFirst ? 'I am' : 'Chris is'} currently VP, Platform &amp; AI Engineering at{' '}
                <a href="https://www.betterment.com/">Betterment</a>. {softwareFirst ? 'I have' : 'He has'} a degree in
                Computer Science from <a href="https://www.rutgers.edu/">Rutgers University</a>.
              </p>
            </section>

            <section className="home-bio-content" id="bio-music" aria-labelledby="home-bio-music-heading">
              <div className="home-bio-header">
                <h3 id="home-bio-music-heading">
                  <DotIcon name="keyboard" size={21} />
                  Music…
                </h3>
                <BioPersonControl
                  section="music"
                  label="Music"
                  value={getPerson('music')}
                  onChange={(person) => setPerson('music', person)}
                />
              </div>
              <BioMark kind="music" />
              <p>
                {musicFirst ? 'I am' : 'Chris is'} a piano player, keyboardist, vocalist, and multi-instrumentalist.
              </p>
              <p>
                {musicFirst ? 'I have' : 'Chris has'} performed at iconic venues<sup>1</sup> and dive bars
                <sup>2</sup> around the world
                <sup>3</sup>, most notably with Roc Nation / Epic Records recording artist Hugo.{' '}
                {musicFirst ? 'I have' : 'Chris has'} performed on Late Show with David Letterman, Jimmy Kimmel Live!, X
                Factor, and morning shows that film far too early.
              </p>
              <p>
                {musicFirst ? 'I have' : 'He has'} a degree in Jazz Performance (piano) from the{' '}
                <a href="https://www.masongross.rutgers.edu/">Mason Gross School of the Arts</a> at{' '}
                <a href="https://www.rutgers.edu/">Rutgers University</a>.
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

            <section className="home-bio-content" id="misc" aria-labelledby="home-misc-heading">
              <div className="home-bio-header">
                <h3 id="home-misc-heading">
                  <DotIcon name="playingCard" size={21} />
                  Miscellaneous…
                </h3>
                <BioPersonControl
                  section="misc"
                  label="Miscellaneous"
                  value={getPerson('misc')}
                  onChange={(person) => setPerson('misc', person)}
                />
              </div>
              <BioMark kind="misc" />
              <p>
                {miscFirst ? 'I grew' : 'Chris grew'} up as an oldest child in{' '}
                <a href="https://delaware.gov/">Delaware</a>, the oldest state. {miscFirst ? 'I live' : 'He lives'}{' '}
                within striking distance of New York City with {miscFirst ? 'my' : 'his'} wife, daughter, and dog.
              </p>
              <p>
                {miscFirst ? 'I am' : 'Chris is'} an Eagle Scout who has visited 47 of the 50 states and ridden a
                private elevator with a pope
                <sup>4</sup>. {miscFirst ? 'I am' : 'He is'} always game to debate which is better, cake or pie
                <sup>5</sup>.
              </p>
              <div className="home-bio-footnotes">
                <hr />
                <p>
                  <sup>4</sup>&nbsp;Neither of {miscFirst ? 'us' : 'them'} was pope at the time
                  <br />
                  <sup>5</sup>&nbsp;Cake
                </p>
              </div>
            </section>
          </div>
        </section>

        <section className="home-primary-section" id="music" aria-labelledby="home-music-heading">
          <h2 id="home-music-heading">
            <DotIcon name={homeCategories[1].icon} size={30} />
            Music
          </h2>
          <div className="home-music-preview">
            <img
              src={musicPhoto}
              alt="Chris LoPresto at the keys under red stage lighting"
              loading="lazy"
              decoding="async"
            />
            <ul>
              <li>
                <Link to="/music#performances">
                  Hugo — Bread and Butter<span>Late Show with David Letterman</span>
                </Link>
              </li>
              <li>
                <Link to="/music#recordings">
                  Lena Hall — Somebody<span>Piano</span>
                </Link>
              </li>
            </ul>
          </div>
          <Link to="/music" className="home-section-link">
            Music page <span aria-hidden="true">→</span>
          </Link>
        </section>

        <section className="home-primary-section" id="good-things" aria-labelledby="home-good-things-heading">
          <h2 id="home-good-things-heading">
            <DotIcon name={homeCategories[2].icon} size={30} />
            Good Things
          </h2>
          <p>A few good things I appreciate in life.</p>
          <ul className="home-things-preview">
            {[
              { image: nomosPhoto, name: 'NOMOS Ahoi Neomatik Siren Blue' },
              { image: hotSaucePhoto, name: 'El Yucateco Green Chile Habanero' },
              { image: sambaPhoto, name: 'Adidas Samba OG' },
            ].map(({ image, name }) => (
              <li key={name}>
                <div className="home-thing-image">
                  <img src={image} alt="" loading="lazy" decoding="async" />
                </div>
                <span>{name}</span>
              </li>
            ))}
          </ul>
          <Link to="/good-things" className="home-section-link">
            All Good Things <span aria-hidden="true">→</span>
          </Link>
        </section>

        <section className="home-primary-section" id="thoughts" aria-labelledby="home-thoughts-heading">
          <h2 id="home-thoughts-heading">
            <DotIcon name={homeCategories[3].icon} size={30} />
            Thoughts
          </h2>
          <div className="home-talks-preview">
            <Link to="/thoughts/hot-swapping-our-rails-front-end-in-secret">
              <img src={railsConfPhoto} alt="" loading="lazy" decoding="async" />
              <span>
                Hot Swapping Our Rails Front End in Secret<small>RailsConf 2018</small>
              </span>
            </Link>
            <Link to="/thoughts/living-style-guide-driven-development">
              <img src={emberConfPhoto} alt="" loading="lazy" decoding="async" />
              <span>
                Living Style Guide Driven Development<small>EmberConf 2016</small>
              </span>
            </Link>
          </div>
          <Link to="/thoughts" className="home-section-link">
            All Thoughts <span aria-hidden="true">→</span>
          </Link>
        </section>
      </div>
    </div>
  );
}
