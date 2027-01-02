import type { Route } from './+types/home';
import { SiteLink as Link } from '../styles/page-transition';
import { useRef, type ReactNode } from 'react';
import { useAtom, useAtomValue } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import {
  CategoryNavigation,
  homeCategories,
  useCategorySection,
} from '../components/category-navigation/category-navigation';
import chrisLouiseSpin from '../images/chris-louise-spin-960.webp';
import chrisLouiseSpinSmall from '../images/chris-louise-spin-480.webp';
import { HomeMosaic } from '../home/home-mosaic';
import { DotIcon } from '../components/dot-icon/dot-icon';
import { BioMark } from '../components/bio-mark/bio-mark';
import { Select } from '../components/select/select';
import { formatCrosswordStreak } from '../utilities/crossword';
import { shareLoader, shareMetadata } from '../utilities/share-metadata';
import '../styles/homepage.css';

export const loader = shareLoader;

export function meta({ data }: Route.MetaArgs) {
  return shareMetadata('home', data?.shareOrigin, data?.sharePalette);
}

type BioPerson = 'first' | 'third';
type BioSection = 'software' | 'music' | 'misc';
const legacyBioPersonAtom = atomWithStorage<BioPerson>('@chrislopresto/website/bioPerson', 'first');
const bioPeopleAtom = atomWithStorage<Partial<Record<BioSection, BioPerson>>>('@chrislopresto/website/bioPeople', {});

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
    <span className="home-bio-person">
      <span aria-hidden="true">… in the</span>
      <Select
        variant="inline"
        name={`bio-person-${section}`}
        aria-label={`${label} bio voice`}
        value={value}
        onChange={(event) => onChange(event.target.value === 'third' ? 'third' : 'first')}
      >
        <option value="first" aria-label="1st person">
          1st
        </option>
        <option value="third" aria-label="3rd person">
          3rd
        </option>
      </Select>
      <span aria-hidden="true">person</span>
    </span>
  );
}

function noteRef(number: number) {
  return (
    <sup>
      <a id={`bio-footnote-reference-${number}`} href={`#bio-footnote-${number}`} aria-label={`Footnote ${number}`}>
        {number}
      </a>
    </sup>
  );
}

function BioFootnote({ number, children }: { number: number; children: ReactNode }) {
  return (
    <li id={`bio-footnote-${number}`} tabIndex={-1}>
      <sup>{number}</sup>&nbsp;{children}{' '}
      <a
        className="bio-footnote-backlink"
        href={`#bio-footnote-reference-${number}`}
        aria-label={`Back to footnote ${number} reference`}
      >
        <DotIcon name="returnArrow" size={16} />
      </a>
    </li>
  );
}

function resolveHomeFootnoteHash(hash: string) {
  if (/^#bio-footnote-reference-[1-5]$/.test(hash)) return 'bio';
  // The footnotes follow Thoughts, so the dock reflects their position on the page.
  if (/^#bio-footnote-[1-5]$/.test(hash)) return 'thoughts';
  return undefined;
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
  const miscPersonalDetails = [
    `${miscFirst ? 'My wife and I have' : 'Chris and his wife have'} a ${formatCrosswordStreak()}-day New York Times crossword streak.`,
    `${miscFirst ? 'I am' : 'Chris is'} a lifelong Mets fan — next year is the year of the Mets!`,
  ].join(' ');
  const pageRef = useRef<HTMLDivElement>(null);
  const activeSection = useCategorySection({
    page: 'home',
    pageRef,
    categories: homeCategories,
    legacyQueryKey: 'bio',
    resolveHash: resolveHomeFootnoteHash,
  });

  return (
    <div className="home-revision" ref={pageRef} data-category-page="home" data-active-section={activeSection}>
      <figure className="home-primary-print">
        <img
          src={chrisLouiseSpin}
          srcSet={`${chrisLouiseSpinSmall} 480w, ${chrisLouiseSpin} 960w`}
          sizes="(min-width: 56rem) 32rem, calc(100vw - 2rem)"
          alt="Chris and Louise playing a game of ping pong"
          width="960"
          height="640"
          fetchPriority="high"
        />
      </figure>

      <section className="home-about-intro" aria-labelledby="home-about-heading">
        <h1 className="home-about-heading display-type" id="home-about-heading">
          Engineering Leader.
          <br />
          Musician.
        </h1>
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
                Computer Science from <a href="https://www.rutgers.edu/">Rutgers University</a> from a thoroughly bygone
                era.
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
                {musicFirst ? 'I have' : 'Chris has'} performed at iconic venues{noteRef(1)} and dive bars
                {noteRef(2)} around the world
                {noteRef(3)}, most notably with Roc Nation / Epic Records recording artist Hugo.{' '}
                {musicFirst ? 'I have' : 'Chris has'} performed on Late Show with David Letterman, Jimmy Kimmel Live!, X
                Factor, and morning shows that film far too early.
              </p>
              <p>
                {musicFirst ? 'I have' : 'He has'} a degree in Jazz Performance (piano) from the{' '}
                <a href="https://www.masongross.rutgers.edu/">Mason Gross School of the Arts</a> at{' '}
                <a href="https://www.rutgers.edu/">Rutgers University</a>.
              </p>
            </section>

            <section className="home-bio-content" id="misc" aria-labelledby="home-misc-heading">
              <div className="home-bio-header">
                <h3 id="home-misc-heading">
                  <DotIcon name="playingCard" size={21} />
                  Misc…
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
                {noteRef(4)}. {miscFirst ? 'I am' : 'He is'} always game to debate which is better, cake or pie
                {noteRef(5)}. A late bloomer, {miscFirst ? 'I had my' : 'Chris had his'} first cup of coffee at age 30
                at Cafe du Monde in New Orleans.
              </p>
              <p>{miscPersonalDetails}</p>
            </section>
          </div>
        </section>

        <section className="home-primary-section" id="music" aria-labelledby="home-music-heading">
          <h2 id="home-music-heading">
            <DotIcon name={homeCategories[1].icon} size={30} />
            Music
          </h2>
          <HomeMosaic section="music" />
          <div className="home-section-more">
            <p>See performances, recordings, gear, and photos.</p>
            <Link to="/music" className="home-action-link">
              Explore Music <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        <section className="home-primary-section" id="good-things" aria-labelledby="home-good-things-heading">
          <h2 id="home-good-things-heading">
            <DotIcon name={homeCategories[2].icon} size={30} />
            Good Things
          </h2>
          <p>A few good things I appreciate in life.</p>
          <HomeMosaic section="good-things" />
          <div className="home-section-more">
            <p>Browse the wider collection by category or search.</p>
            <Link to="/good-things" className="home-action-link">
              All Good Things <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        <section className="home-primary-section" id="thoughts" aria-labelledby="home-thoughts-heading">
          <h2 id="home-thoughts-heading">
            <DotIcon name={homeCategories[3].icon} size={30} />
            Thoughts
          </h2>
          <HomeMosaic section="thoughts" />
          <div className="home-section-more">
            <p>Explore the talks, slides, transcripts, and articles.</p>
            <Link to="/thoughts" className="home-action-link">
              All Thoughts <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        <aside className="home-bio-footnotes" aria-label="Bio footnotes">
          <hr />
          {/* eslint-disable-next-line jsx-a11y/no-redundant-roles -- Safari drops list semantics without native markers. */}
          <ol role="list">
            <BioFootnote number={1}>Carnegie Hall</BioFootnote>
            <BioFootnote number={2}>The Ground Floor</BioFootnote>
            <BioFootnote number={3}>Olympic arena in Beijing</BioFootnote>
            <BioFootnote number={4}>Neither of {miscFirst ? 'us' : 'them'} was pope at the time</BioFootnote>
            <BioFootnote number={5}>Cake</BioFootnote>
          </ol>
        </aside>
      </div>
    </div>
  );
}
