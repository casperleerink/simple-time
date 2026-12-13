import type { ReactNode } from "react";

export type CardProps = { title?: string; action?: ReactNode; children: ReactNode };

export const Card = ({ title, action, children }: CardProps) => (
  <section data-part="card">
    {(title || action) && (
      <header data-part="card-head">
        {title && <h3 data-part="card-title">{title}</h3>}
        {action}
      </header>
    )}
    {children}
  </section>
);
