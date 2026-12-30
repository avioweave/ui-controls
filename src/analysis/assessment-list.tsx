import type { AnalysisAssessment } from './analysis-types.ts';
import './analysis-surface.css';

export function AssessmentList(props: {
  items: readonly AnalysisAssessment[];
  idPrefix: string;
}) {
  return (
    <div className="kglab-assessment-panel">
      {props.items.map((assessment, index) => (
        <div
          key={`${props.idPrefix}-${index}`}
          className={`kglab-assessment-card kglab-assessment-${assessment.tone}`}
        >
          <strong>{assessment.summary}</strong>
          <span>{assessment.target}</span>
        </div>
      ))}
    </div>
  );
}
