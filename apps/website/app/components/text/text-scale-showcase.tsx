import { css } from '../../../styled-system/css';
import { textStyles } from '../../../theme/text-styles';

type StoryComponent = { demoText?: string };
const textStyleNames = Object.keys(textStyles);

export function TextScaleShowcase({ demoText }: StoryComponent) {
  return (
    <>
      {textStyleNames.map((textStyle) => (
        <div key={`example-${textStyle}`}>
          <p
            className={css({
              textStyle: 'body',
              mb: '1',
            })}
          >
            {textStyle}
          </p>
          <div className={css({ mb: '6' })}>
            <span className={css({ textStyle })}>{demoText}</span>
          </div>
        </div>
      ))}
    </>
  );
}
