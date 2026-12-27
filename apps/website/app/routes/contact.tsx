import type { MetaFunction } from 'react-router';
import { css } from '../../styled-system/css';
import { Page } from '../components/page/page';
import { DotIcon } from '../components/dot-icon/dot-icon';
import { ObfuscatedContact } from '../music/components/obfuscated-contact/obfuscated-contact';
import { MusicDotArt } from '../music/components/music-dot-art/music-dot-art';
import { contactParts } from '../music/content';
import { musicVars } from '../music/theme';
import '../styles/contact.css';

export const meta: MetaFunction = () => {
  const title = 'Chris LoPresto | Contact';
  const description = 'Contact Chris LoPresto by email or phone.';
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: 'https://chrislopresto.com/contact' },
  ];
};

export default function Contact() {
  return (
    <Page className={`contact-page ${css(musicVars)}`}>
      <Page.Header title="Contact">
        <MusicDotArt kind="contact" />
      </Page.Header>
      <Page.Section className="contact-details" aria-label="Contact details">
        <ObfuscatedContact contact={contactParts} />
        <p className="contact-note">
          <span>
            <DotIcon name="human" size={18} /> Humans only.
          </span>
          <span>
            <span className="contact-no-bots-icon">
              <DotIcon name="robot" size={18} />
            </span>
            Please no bots.
          </span>
        </p>
      </Page.Section>
    </Page>
  );
}
