import { css, cva, type RecipeVariantProps } from '../../../styled-system/css';
import type { SystemStyleObject } from '../../../styled-system/types';
import { signaturePath } from './signature-path';

type ComponentProps = {
  css?: SystemStyleObject;
  description?: string;
};
type SignatureVariants = RecipeVariantProps<typeof signatureCss>;
type SignatureProps = ComponentProps & SignatureVariants & React.SVGAttributes<SVGElement>;

export const signatureCss = cva({
  variants: {
    variant: {
      default: {},
      hyper: {
        filter: 'drop-shadow(2px 2px 2px token(colors.teal.200)) drop-shadow(1px 1px 1px token(colors.indigo.400))',
      },
    },
  },
});

export function Signature({ css: cssProp = {}, variant = 'default', description }: SignatureProps) {
  return (
    <svg
      role="img"
      viewBox="0, 0, 590, 204"
      width={118}
      height={40}
      className={css(signatureCss.raw({ variant }), cssProp)}
    >
      <title>Chris LoPresto</title>
      <desc>{description || "Chris LoPresto's signature"}</desc>
      <path fill="currentColor" d={signaturePath} />
    </svg>
  );
}
