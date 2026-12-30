import { useMemo } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './minimap.css';

export type MinimapMarker = {
  /**
   * A stable identity for this marker, so it keeps its DOM node while it
   * moves.
   *
   * `.kglab-minimap-marker` transitions `left` and `top`, and a transition
   * interpolates between two computed styles of the *same* element. Keying a
   * marker by its coordinates - which is what this control did before #354 -
   * remounts it on every move, so the glide never runs, two entities standing
   * on one tile collide on the key, and a collision that later separates
   * leaves a stale marker behind.
   *
   * Optional because a caller with a fixed set of markers does not need it:
   * the fallback is the array index, which is stable exactly as long as the
   * caller keeps the order stable. Anything that adds, removes or reorders
   * markers while they move should pass an `id`.
   */
  id?: string;
  x: number;
  y: number;
  variant?: 'player' | 'target' | 'item' | 'danger';
  label?: string;
};

export function Minimap(props: {
  width: number;
  height: number;
  markers: readonly MinimapMarker[];
  ariaLabel?: string;
  className?: string;
}) {
  const containerStyle = useMemo(
    () => ({ aspectRatio: `${props.width} / ${props.height}` }),
    [props.width, props.height]
  );

  return (
    <div
      role="img"
      aria-label={props.ariaLabel ?? 'Minimap'}
      className={joinClassNames('kglab-minimap', props.className)}
      style={containerStyle}
    >
      {props.markers.map((marker, index) => {
        const leftPct = ((marker.x + 0.5) / props.width) * 100;
        const topPct = ((marker.y + 0.5) / props.height) * 100;

        return (
          <div
            key={marker.id ?? index}
            className={joinClassNames(
              'kglab-minimap-marker',
              `kglab-minimap-marker-${marker.variant ?? 'target'}`
            )}
            style={{ left: `${leftPct}%`, top: `${topPct}%` }}
            role={marker.label ? 'img' : 'presentation'}
            aria-label={marker.label}
          />
        );
      })}
    </div>
  );
}
