import { useId } from 'react';
import './layout.css';

export function PageIntro(props: {
  title: string;
  summary: string;
  utility: string;
  functions: readonly string[];
  eyebrow?: string;
  utilityHeading?: string;
}) {
  const detailsId = useId();

  return (
    <header className="kglab-page-intro">
      <div className="kglab-page-intro-head">
        <div className="kglab-page-intro-title-block">
          <p className="kglab-eyebrow">
            {props.eyebrow ?? 'Manual Testing Surface'}
          </p>
          <h2>{props.title}</h2>
        </div>
        <details className="kglab-page-intro-details">
          <summary
            className="kglab-page-intro-summary-toggle"
            aria-controls={detailsId}
            aria-label={`Show details for ${props.title}`}
            title={`Show details for ${props.title}`}
          >
            ?
          </summary>
          <div id={detailsId} className="kglab-page-intro-details-panel">
            <p>{props.summary}</p>
            <p>
              <strong>{props.utilityHeading ?? 'Why it matters:'}</strong>{' '}
              {props.utility}
            </p>
            <FunctionBadgeList functions={props.functions} />
          </div>
        </details>
      </div>
    </header>
  );
}

function FunctionBadgeList(props: { functions: readonly string[] }) {
  return (
    <p className="kglab-function-list">
      {props.functions.map((name) => (
        <code key={name}>{name}</code>
      ))}
    </p>
  );
}
