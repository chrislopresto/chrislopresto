import { create } from 'storybook/theming';
import { signaturePath } from '../app/components/signature/signature-path';

// Match the footer's print-registration treatment using the light manager's ink.
// Explicit padding keeps the offset layers inside the logo at small sidebar sizes.
const signatureImage = `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="54" viewBox="-8 -8 614 230">
  <defs><path id="signature" d="${signaturePath}"/></defs>
  <use href="#signature" fill="#EE8BB6" transform="translate(8 8)"/>
  <use href="#signature" fill="#30C6C4" transform="translate(4 4)"/>
  <use href="#signature" fill="#153933"/>
</svg>`;

export default create({
  base: 'light',
  brandTitle: 'Chris LoPresto',
  brandUrl: 'https://chrislopresto.com',
  brandImage: `data:image/svg+xml,${encodeURIComponent(signatureImage)}`,
  brandTarget: '_self',
});
