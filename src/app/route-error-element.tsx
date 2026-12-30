import { useRouteError } from 'react-router-dom';
import { RouteErrorPanel } from './route-error-panel.tsx';

export function RouteErrorElement() {
  const error = useRouteError();
  return <RouteErrorPanel error={error} />;
}
