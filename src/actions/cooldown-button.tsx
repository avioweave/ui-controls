import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { ActionButtonVariant } from './action-button.tsx';
import { useAudioCue } from '../audio/audio-cue-provider.tsx';
import { CUE_PRESS } from '../audio/audio-cue-names.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import './cooldown-button.css';

export function CooldownButton(props: {
  children: ReactNode;
  cooldownPercent?: number;
  disabled?: boolean;
  variant?: ActionButtonVariant;
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
  ready?: boolean;
  readyIcon?: ReactNode;
}) {
  const cooldown = Math.max(0, Math.min(100, props.cooldownPercent ?? 0));
  const onCooldown = cooldown > 0;
  const ready = props.ready ?? (!onCooldown && !props.disabled);
  const wasOnCooldown = useRef(onCooldown);
  const [flipping, setFlipping] = useState(false);
  const publish = useAudioCue();

  // `readyIcon` is a ReactNode, so `readyIcon={<Icon />}` is a new identity on
  // every render of the parent. Depending on the node would re-run this effect
  // for repaints that have nothing to do with the cooldown; only whether there
  // is an icon at all decides anything here.
  const hasReadyIcon = props.readyIcon != null;

  useEffect(() => {
    // The edge is `was && !is`, so the memory has to be written on both paths.
    // Updating it only where the edge was missed leaves it stuck on the value
    // that fires, and every later run of this effect replays the flourish.
    const crossed = wasOnCooldown.current && !onCooldown;
    wasOnCooldown.current = onCooldown;

    if (!crossed || !hasReadyIcon) return;

    setFlipping(true);
    const timer = setTimeout(() => setFlipping(false), 800);
    return () => clearTimeout(timer);
  }, [onCooldown, hasReadyIcon]);

  return (
    <button
      type="button"
      disabled={props.disabled ?? onCooldown}
      onClick={() => {
        // `disabled` is `props.disabled ?? onCooldown`, so an explicit
        // `disabled={false}` leaves the button clickable *through* a cooldown -
        // both demo call sites pass one. The DOM therefore blocks fewer presses
        // than the control permits, and the cue answers to the control. A
        // `disabled` of `true` is already the DOM's answer, so it is not
        // spelled again here.
        if (!onCooldown) publish({ name: CUE_PRESS });
        props.onClick?.();
      }}
      aria-label={props.ariaLabel}
      aria-busy={onCooldown || undefined}
      className={joinClassNames(
        'kglab-cooldown-button',
        props.variant ? `kglab-cooldown-button--${props.variant}` : undefined,
        ready ? 'kglab-cooldown-button--ready' : undefined,
        flipping ? 'kglab-cooldown-button--flip' : undefined,
        props.className
      )}
    >
      {onCooldown ? (
        <div
          className="kglab-cooldown-overlay"
          style={{ clipPath: buildSweepClipPath(cooldown) }}
          aria-hidden="true"
        />
      ) : null}
      <span className="kglab-cooldown-label kglab-cooldown-front">
        {props.children}
      </span>
      {props.readyIcon ? (
        <span className="kglab-cooldown-label kglab-cooldown-back" aria-hidden>
          {props.readyIcon}
        </span>
      ) : null}
    </button>
  );
}

function buildSweepClipPath(percent: number): string {
  const angle = (percent / 100) * 360;
  const rad = (angle - 90) * (Math.PI / 180);
  const cx = 50;
  const cy = 50;
  const r = 70;
  const x = cx + r * Math.cos(rad);
  const y = cy + r * Math.sin(rad);

  const points = [`${cx}% ${cy}%`, `${cx}% 0%`];

  if (angle > 45) points.push('100% 0%');
  if (angle > 135) points.push('100% 100%');
  if (angle > 225) points.push('0% 100%');
  if (angle > 315) points.push('0% 0%');

  points.push(`${x}% ${y}%`);

  return `polygon(${points.join(', ')})`;
}
