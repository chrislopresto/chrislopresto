import { Button } from '../button/button';
import './animation-toggle.css';

export function AnimationToggle({
  paused,
  onToggle,
  className = '',
}: {
  paused: boolean;
  onToggle: () => void;
  className?: string;
}) {
  const label = paused ? 'Resume animation' : 'Pause animation';
  return (
    <Button
      variant="bare"
      className={`animation-toggle ${className}`}
      aria-label={label}
      title={label}
      onClick={onToggle}
    >
      <svg aria-hidden="true" focusable="false" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
        {paused ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h4v14H7zM13 5h4v14h-4z" />}
      </svg>
    </Button>
  );
}
