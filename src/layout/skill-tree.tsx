import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './skill-tree.css';
import { hasCommandModifier } from '../internal/keyboard-modifiers.ts';

export type SkillTreeNode = {
  id: string;
  label: string;
  icon?: ReactNode;
  description?: string;
  unlocked?: boolean;
  active?: boolean;
  disabled?: boolean;
  x: number;
  y: number;
};

export type SkillTreeEdge = {
  from: string;
  to: string;
};

function getNodeState(node: SkillTreeNode) {
  if (node.active) return 'active';
  if (node.unlocked && !node.disabled) return 'unlocked';
  return 'locked';
}

function nodeCenter(
  node: SkillTreeNode,
  nodeSize: number,
  gap: number,
  offsetX: number,
  offsetY: number
) {
  const step = nodeSize + gap;
  return {
    cx: (node.x - offsetX) * step + nodeSize / 2,
    cy: (node.y - offsetY) * step + nodeSize / 2,
  };
}

export function SkillTree(props: {
  nodes: readonly SkillTreeNode[];
  edges: readonly SkillTreeEdge[];
  onNodeSelect?: (id: string) => void;
  ariaLabel?: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  const nodeSize = 64;
  const gap = 48;
  const step = nodeSize + gap;

  const nodeMap = useMemo(
    () => new Map(props.nodes.map((n) => [n.id, n])),
    [props.nodes]
  );

  const minX =
    props.nodes.length > 0
      ? props.nodes.reduce((m, n) => Math.min(m, n.x), Infinity)
      : 0;
  const minY =
    props.nodes.length > 0
      ? props.nodes.reduce((m, n) => Math.min(m, n.y), Infinity)
      : 0;
  const maxX =
    props.nodes.length > 0
      ? props.nodes.reduce((m, n) => Math.max(m, n.x), -Infinity)
      : 0;
  const maxY =
    props.nodes.length > 0
      ? props.nodes.reduce((m, n) => Math.max(m, n.y), -Infinity)
      : 0;

  const spanX = maxX - minX;
  const spanY = maxY - minY;
  const width = props.nodes.length > 0 ? (spanX + 1) * step - gap : 0;
  const height = props.nodes.length > 0 ? (spanY + 1) * step - gap : 0;

  const firstUnlocked = props.nodes.find((n) => getNodeState(n) !== 'locked');
  const fallbackActiveId = firstUnlocked?.id ?? props.nodes[0]?.id ?? '';
  const [storedActiveId, setStoredActiveId] = useState(fallbackActiveId);
  const activeId = props.nodes.some((n) => n.id === storedActiveId)
    ? storedActiveId
    : fallbackActiveId;

  const handleNodeClick = useCallback(
    (node: SkillTreeNode) => {
      const state = getNodeState(node);
      if (state === 'unlocked') {
        props.onNodeSelect?.(node.id);
      }
    },
    [props.onNodeSelect]
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // Alt+Arrow is the browser's history and Ctrl+Home is the document's.
      if (hasCommandModifier(event)) return;

      const container = containerRef.current;
      if (!container) return;

      const focused = document.activeElement;
      if (!focused || !container.contains(focused)) return;

      const currentId = focused.getAttribute('data-node-id');
      if (!currentId) return;

      const currentNode = nodeMap.get(currentId);
      if (!currentNode) return;

      // Physical: nodes are placed with a physical `left` below, so the
      // drawing does not mirror under `dir="rtl"` and neither does the walk
      // over it. Mirroring only one of the two is the bug (#336).
      let dx = 0;
      let dy = 0;

      switch (event.key) {
        case 'ArrowRight':
          dx = 1;
          break;
        case 'ArrowLeft':
          dx = -1;
          break;
        case 'ArrowDown':
          dy = 1;
          break;
        case 'ArrowUp':
          dy = -1;
          break;
        default:
          return;
      }

      event.preventDefault();

      let best: SkillTreeNode | null = null;
      let bestDist = Infinity;

      for (const node of props.nodes) {
        if (node.id === currentId) continue;

        const ndx = node.x - currentNode.x;
        const ndy = node.y - currentNode.y;

        const inDirection =
          (dx > 0 && ndx > 0) ||
          (dx < 0 && ndx < 0) ||
          (dy > 0 && ndy > 0) ||
          (dy < 0 && ndy < 0);

        if (!inDirection) continue;

        const dist = Math.abs(ndx) + Math.abs(ndy);
        if (dist < bestDist) {
          bestDist = dist;
          best = node;
        }
      }

      if (best) {
        setStoredActiveId(best.id);
        const el = container.querySelector<HTMLElement>(
          `[data-node-id="${best.id}"]`
        );
        el?.focus();
      }
    },
    [props.nodes, nodeMap]
  );

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label={props.ariaLabel ?? 'Skill tree'}
      className={joinClassNames('kglab-skill-tree', props.className)}
      style={{ width, height }}
      onKeyDown={handleKeyDown}
    >
      <svg
        className="kglab-skill-tree-edges"
        width={width}
        height={height}
        aria-hidden="true"
      >
        {props.edges.map((edge, edgeIndex) => {
          const fromNode = nodeMap.get(edge.from);
          const toNode = nodeMap.get(edge.to);
          if (!fromNode || !toNode) return null;

          const from = nodeCenter(fromNode, nodeSize, gap, minX, minY);
          const to = nodeCenter(toNode, nodeSize, gap, minX, minY);

          const toState = getNodeState(toNode);
          const fromState = getNodeState(fromNode);
          const dimmed = toState === 'locked' || fromState === 'locked';

          return (
            <line
              key={`${edge.from}-${edge.to}-${edgeIndex}`}
              x1={from.cx}
              y1={from.cy}
              x2={to.cx}
              y2={to.cy}
              className={joinClassNames(
                'kglab-skill-tree-edge',
                dimmed && 'kglab-skill-tree-edge-dimmed'
              )}
            />
          );
        })}
      </svg>

      {props.nodes.map((node) => {
        const state = getNodeState(node);
        const isLocked = state === 'locked';
        const isActive = state === 'active';
        const isUnlocked = state === 'unlocked';

        return (
          <button
            key={node.id}
            type="button"
            data-node-id={node.id}
            tabIndex={node.id === activeId ? 0 : -1}
            aria-pressed={isActive || undefined}
            aria-disabled={isLocked || undefined}
            title={node.description}
            className={joinClassNames(
              'kglab-skill-tree-node',
              isActive && 'kglab-skill-tree-node-active',
              isUnlocked && 'kglab-skill-tree-node-unlocked',
              isLocked && 'kglab-skill-tree-node-locked'
            )}
            style={{
              left: (node.x - minX) * step,
              top: (node.y - minY) * step,
            }}
            onClick={() => handleNodeClick(node)}
            onFocus={() => setStoredActiveId(node.id)}
          >
            {node.icon ? (
              <span className="kglab-skill-tree-node-icon" aria-hidden="true">
                {node.icon}
              </span>
            ) : null}
            <span className="kglab-skill-tree-node-label">{node.label}</span>
          </button>
        );
      })}
    </div>
  );
}
