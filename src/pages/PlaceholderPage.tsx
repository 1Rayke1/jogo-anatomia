import type { ReactNode } from 'react';

interface Props {
  title: string;
  description: string;
  icon: ReactNode;
}

export function PlaceholderPage({ title, description, icon }: Props) {
  return (
    <div className="page-container">
      <div className="card placeholder-page">
        <div className="placeholder-icon">{icon}</div>
        <h2>{title}</h2>
        <p>{description}</p>
        <div className="placeholder-tag">
          <span className="pill">Em desenvolvimento</span>
        </div>
      </div>
    </div>
  );
}
