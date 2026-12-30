import { formatFixedNumber } from '../internal/analysis-formatters.tsx';
import './analysis-surface.css';

export function SampleCodeBlock(props: {
  values: readonly number[];
  emptyMessage: string;
  fractionDigits: number;
}) {
  return (
    <pre className="kglab-code-block">
      {props.values.length > 0
        ? props.values
            .map((value) => formatFixedNumber(value, props.fractionDigits))
            .join('\n')
        : props.emptyMessage}
    </pre>
  );
}
