import type { ProgressViewModel } from './progress-view-model.tsx';
import {
  formatCount,
  formatPercent,
} from '../internal/analysis-formatters.tsx';
import { clampToRange } from '../internal/gauge-math.ts';
import './analysis-surface.css';

function hasText(value: string | undefined) {
  return value !== undefined && value.trim().length > 0;
}

export function ProgressMeter(props: ProgressViewModel) {
  const { processed, total, unitLabel } = props;

  const unitSuffix = hasText(unitLabel) ? ` ${unitLabel}` : '';
  const counts =
    typeof processed === 'number' && typeof total === 'number'
      ? `${formatCount(processed)} / ${formatCount(total)}${unitSuffix}`
      : null;
  const label = hasText(props.label) ? props.label : null;
  const eta = hasText(props.etaLabel) ? `ETA: ${props.etaLabel}` : null;
  const ratio = clampToRange(props.ratio, 0, 1);
  const percent = Math.round(ratio * 100);

  return (
    <div className="kglab-progress-stack">
      {label === null && counts === null && eta === null ? null : (
        <div className="kglab-progress-meta-row">
          {label === null ? null : <strong>{label}</strong>}
          {counts === null ? null : <span>{counts}</span>}
          {eta === null ? null : <span>{eta}</span>}
        </div>
      )}
      <div
        className="kglab-progress-track"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? 'Progress'}
      >
        <div
          className="kglab-progress-fill"
          style={{
            width: formatPercent(ratio, 1),
          }}
        />
      </div>
    </div>
  );
}
