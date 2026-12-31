import './pull-quote.css';

type PullQuoteProps = {
  text: string;
  speaker: string;
  source?: string;
};

export function PullQuote({ text, speaker, source }: PullQuoteProps) {
  return (
    <figure className="pull-quote">
      <blockquote cite={source}>
        <span>“</span>
        {text}
        <span>”</span>
      </blockquote>
      <figcaption>
        <span className="pull-quote-signature">
          <span>–</span> {speaker}
        </span>
      </figcaption>
    </figure>
  );
}
