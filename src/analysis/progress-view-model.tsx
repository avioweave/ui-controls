import './analysis-surface.css';

/*
 * Everything above the bar is optional. Omit a field, or pass an empty string,
 * and that part is left out; omit all of them and the meter renders as a bare
 * progress bar with no header row.
 */
export type ProgressViewModel = {
  label?: string;
  processed?: number;
  total?: number;
  unitLabel?: string;
  etaLabel?: string;
  ratio: number;
};
