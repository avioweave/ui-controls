import './layout.css';

export type DemoPageDefinition = {
  path: string;
  title: string;
  description: string;
  summary: string;
  utility: string;
  functions: readonly string[];
};
