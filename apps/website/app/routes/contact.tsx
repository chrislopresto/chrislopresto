import type { MetaFunction } from 'react-router';
import { shareLoader, shareMetadata } from '../utilities/share-metadata';
import { css } from '../../styled-system/css';
import { Page } from '../components/page/page';
import { DotIcon } from '../components/dot-icon/dot-icon';
import { ObfuscatedContact } from '../music/components/obfuscated-contact/obfuscated-contact';
import { MusicDotArt } from '../music/components/music-dot-art/music-dot-art';
import { contactParts } from '../music/content';
import { musicVars } from '../music/theme';
import '../styles/contact.css';

export const loader = shareLoader;
export const meta: MetaFunction<typeof loader> = ({ data }) =>
  shareMetadata('contact', data?.shareOrigin, data?.sharePalette);

export default function Contact() {
  return (
    <Page className={`contact-page ${css(musicVars)}`}>
      <Page.Header compact title="Contact" />
      <Page.Section className="contact-details" aria-label="Contact details">
        <ObfuscatedContact
          contact={contactParts}
          className="contact-business-card"
          accessory={<MusicDotArt kind="contact" />}
        />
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
