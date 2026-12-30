export function RouteHydrateFallback(props?: {
  eyebrow?: string;
  title?: string;
  summary?: string;
}) {
  return (
    <div className="kglab-panel">
      <p className="kglab-eyebrow">{props?.eyebrow ?? 'Loading'}</p>
      <h3>{props?.title ?? 'Preparing Route'}</h3>
      <p>{props?.summary ?? 'Loading the selected tool page.'}</p>
    </div>
  );
}
