import type { ReactNode } from 'react';
import './analysis-surface.css';

export type AssessmentTone = 'good' | 'watch' | 'bad';

export type AssessmentItem = {
  tone: AssessmentTone;
  summary: ReactNode;
  target: ReactNode;
};
