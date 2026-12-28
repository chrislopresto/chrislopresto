import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import './mosaic-detail.css';

export type MosaicDetailProps = {
  name: string;
  category: string;
  categoryLabel?: string;
  image: string;
  imageAlt?: string;
  description: ReactNode;
  imageCredit?: ReactNode;
  children?: ReactNode;
  onClose: () => void;
};

export function MosaicDetail({
  name,
  category,
  categoryLabel = category,
  image,
  imageAlt = name,
  description,
  imageCredit,
  children,
  onClose,
}: MosaicDetailProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [closing, setClosing] = useState(false);
  const closingRef = useRef(false);
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const element = dialog.current;
    if (!element?.open) element?.showModal();
    closeButton.current?.focus({ preventScroll: true });
    return () => window.clearTimeout(closeTimer.current);
  }, []);

  function closeNow() {
    window.clearTimeout(closeTimer.current);
    dialog.current?.close();
  }

  function dismiss() {
    if (!dialog.current?.open || closingRef.current) return;
    const motion = document.documentElement.dataset.motion;
    if (motion === 'reduced' || (motion !== 'on' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      closeNow();
      return;
    }
    closingRef.current = true;
    setClosing(true);
    closeTimer.current = window.setTimeout(closeNow, 220);
  }

  return (
    // Native dialog backdrop click supplements Escape and the Close button.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={dialog}
      className="thing-detail"
      data-tag={category}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      data-closing={closing}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onAnimationEnd={(event) => {
        if (
          event.target === dialog.current &&
          event.animationName === 'thing-detail-out' &&
          !event.pseudoElement &&
          closingRef.current
        )
          closeNow();
      }}
      onClick={(event) => {
        const element = dialog.current;
        if (!element || event.target !== element) return;
        const rect = element.getBoundingClientRect();
        if (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        )
          dismiss();
      }}
    >
      <div className="thing-detail-header">
        <p className="thing-category">{categoryLabel}</p>
        <button
          ref={closeButton}
          type="button"
          onClick={dismiss}
          className="thing-detail-close"
          aria-label="Close details"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <div className="thing-detail-body">
        <figure className="thing-detail-media">
          <div className="thing-detail-image">
            <img src={image} alt={imageAlt} />
          </div>
          {imageCredit && <figcaption className="thing-image-credit">{imageCredit}</figcaption>}
        </figure>
        <div className="thing-detail-copy">
          <h2 id={titleId} className="thing-title">
            {name}
          </h2>
          <p id={descriptionId} className="thing-description">
            {description}
          </p>
          {children}
        </div>
      </div>
    </dialog>
  );
}

export function useMosaicSelection<T>() {
  const [selected, setSelected] = useState<T | null>(null);
  const returnFocus = useRef<HTMLButtonElement | null>(null);

  function showDetail(item: T, trigger: HTMLButtonElement) {
    returnFocus.current = trigger;
    setSelected(item);
  }

  function closeDetail() {
    setSelected(null);
    // Native dialog normally restores focus. Only fill in when it leaves focus in the dialog or body.
    const active = document.activeElement;
    if (!active || active === document.body || active.closest('.thing-detail')) {
      returnFocus.current?.focus({ preventScroll: true });
    }
  }

  return { selected, showDetail, closeDetail };
}
