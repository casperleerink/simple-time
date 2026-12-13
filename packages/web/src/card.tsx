import type { ReactNode } from "react";

export type CardProps = {
  title?: string;
  description?: string;
  /** What acts on the whole card: a small button, a menu, a toolbar. It stands at the end of the head. */
  action?: ReactNode;
  /** The buttons that answer the card, the main one last. */
  footer?: ReactNode;
  children: ReactNode;
};

export const Card = ({ title, description, action, footer, children }: CardProps) => (
  <section data-part="card">
    {(title || action) && (
      <header data-part="card-head">
        <div data-part="card-words">
          {title && <h3 data-part="card-title">{title}</h3>}
          {description && <p data-part="card-description">{description}</p>}
        </div>
        {action}
      </header>
    )}
    <div data-part="card-body">
      {children}
      {footer && <footer data-part="card-actions">{footer}</footer>}
    </div>
  </section>
);
