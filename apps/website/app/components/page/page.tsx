import type { HTMLAttributes, ReactNode } from 'react';

type HeaderProps = Omit<HTMLAttributes<HTMLElement>, 'title'> & {
  title: string;
  children?: ReactNode;
  compact?: boolean;
};

function Header({ title, children, compact = false, className = '', ...props }: HeaderProps) {
  return (
    <header className={`page-header${compact ? ' page-header--compact' : ''} ${className}`} {...props}>
      <h1 className="page-title display-type">{title}</h1>
      {children && <div className="page-intro">{children}</div>}
    </header>
  );
}

function Section({ className = '', ...props }: HTMLAttributes<HTMLElement>) {
  return <section className={`page-section ${className}`} {...props} />;
}

function PageRoot({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`content-page ${className}`} {...props} />;
}

export const Page = Object.assign(PageRoot, { Header, Section });
