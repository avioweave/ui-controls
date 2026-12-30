import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  SkillTree,
  type SkillTreeEdge,
  type SkillTreeNode,
} from './skill-tree.tsx';

const NODES: SkillTreeNode[] = [
  { id: 'a', label: 'Slash', x: 1, y: 0, active: true },
  { id: 'b', label: 'Parry', x: 0, y: 1, unlocked: true },
  { id: 'c', label: 'Shield', x: 2, y: 1 },
  { id: 'd', label: 'Charge', x: 1, y: 2, disabled: true },
];

const EDGES: SkillTreeEdge[] = [
  { from: 'a', to: 'b' },
  { from: 'a', to: 'c' },
  { from: 'b', to: 'd' },
];

describe('SkillTree', () => {
  it('renders all nodes', () => {
    render(<SkillTree nodes={NODES} edges={EDGES} />);

    expect(screen.getByText('Slash')).toBeInTheDocument();
    expect(screen.getByText('Parry')).toBeInTheDocument();
    expect(screen.getByText('Shield')).toBeInTheDocument();
    expect(screen.getByText('Charge')).toBeInTheDocument();
  });

  it('renders edges as SVG lines', () => {
    const { container } = render(<SkillTree nodes={NODES} edges={EDGES} />);

    const lines = container.querySelectorAll('line');
    expect(lines).toHaveLength(3);
  });

  it('applies role="group" and default aria-label', () => {
    render(<SkillTree nodes={NODES} edges={EDGES} />);

    const tree = screen.getByRole('group');
    expect(tree).toHaveAttribute('aria-label', 'Skill tree');
  });

  it('accepts a custom ariaLabel', () => {
    render(
      <SkillTree nodes={NODES} edges={EDGES} ariaLabel="Warrior skills" />
    );

    expect(screen.getByRole('group')).toHaveAttribute(
      'aria-label',
      'Warrior skills'
    );
  });

  it('renders all nodes as buttons', () => {
    render(<SkillTree nodes={NODES} edges={EDGES} />);

    const items = screen.getAllByRole('button');
    expect(items).toHaveLength(4);
  });

  it('marks active nodes with aria-pressed', () => {
    render(<SkillTree nodes={NODES} edges={EDGES} />);

    const slash = screen.getByText('Slash').closest('button');
    expect(slash).toHaveAttribute('aria-pressed', 'true');
  });

  it('marks locked nodes with aria-disabled', () => {
    render(<SkillTree nodes={NODES} edges={EDGES} />);

    const shield = screen.getByText('Shield').closest('button');
    expect(shield).toHaveAttribute('aria-disabled', 'true');
  });

  it('applies active class to active nodes', () => {
    const { container } = render(<SkillTree nodes={NODES} edges={EDGES} />);

    expect(
      container.querySelector('.kglab-skill-tree-node-active')
    ).toBeInTheDocument();
  });

  it('applies unlocked class to unlocked nodes', () => {
    const { container } = render(<SkillTree nodes={NODES} edges={EDGES} />);

    expect(
      container.querySelector('.kglab-skill-tree-node-unlocked')
    ).toBeInTheDocument();
  });

  it('applies locked class to locked nodes', () => {
    const { container } = render(<SkillTree nodes={NODES} edges={EDGES} />);

    expect(
      container.querySelector('.kglab-skill-tree-node-locked')
    ).toBeInTheDocument();
  });

  it('calls onNodeSelect when clicking an unlocked node', () => {
    const onSelect = vi.fn();
    render(<SkillTree nodes={NODES} edges={EDGES} onNodeSelect={onSelect} />);

    const parry = screen.getByText('Parry').closest('button')!;
    fireEvent.click(parry);

    expect(onSelect).toHaveBeenCalledWith('b');
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('does NOT call onNodeSelect when clicking a locked node', () => {
    const onSelect = vi.fn();
    render(<SkillTree nodes={NODES} edges={EDGES} onNodeSelect={onSelect} />);

    const shield = screen.getByText('Shield').closest('button')!;
    fireEvent.click(shield);

    expect(onSelect).not.toHaveBeenCalled();
  });

  it('does NOT call onNodeSelect when clicking a disabled node', () => {
    const onSelect = vi.fn();
    render(<SkillTree nodes={NODES} edges={EDGES} onNodeSelect={onSelect} />);

    const charge = screen.getByText('Charge').closest('button')!;
    fireEvent.click(charge);

    expect(onSelect).not.toHaveBeenCalled();
  });

  it('does NOT call onNodeSelect when clicking an active node', () => {
    const onSelect = vi.fn();
    render(<SkillTree nodes={NODES} edges={EDGES} onNodeSelect={onSelect} />);

    const slash = screen.getByText('Slash').closest('button')!;
    fireEvent.click(slash);

    expect(onSelect).not.toHaveBeenCalled();
  });

  it('dims edges connected to locked nodes', () => {
    const { container } = render(<SkillTree nodes={NODES} edges={EDGES} />);

    const dimmed = container.querySelectorAll('.kglab-skill-tree-edge-dimmed');
    // a->c (c is locked), b->d (d is disabled/locked) should be dimmed
    expect(dimmed.length).toBe(2);
  });

  it('does not dim edges between active and unlocked nodes', () => {
    const { container } = render(<SkillTree nodes={NODES} edges={EDGES} />);

    const lines = container.querySelectorAll('.kglab-skill-tree-edge');
    const nonDimmed = container.querySelectorAll(
      '.kglab-skill-tree-edge:not(.kglab-skill-tree-edge-dimmed)'
    );
    // a->b (both active/unlocked) should not be dimmed
    expect(nonDimmed.length).toBe(1);
    expect(lines.length).toBe(3);
  });

  it('renders with empty nodes and edges', () => {
    const { container } = render(<SkillTree nodes={[]} edges={[]} />);

    expect(screen.getByRole('group')).toBeInTheDocument();
    expect(container.querySelectorAll('line')).toHaveLength(0);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('passes through className', () => {
    const { container } = render(
      <SkillTree nodes={NODES} edges={EDGES} className="custom" />
    );

    expect(
      container.querySelector('.kglab-skill-tree.custom')
    ).toBeInTheDocument();
  });

  it('renders node icons', () => {
    const nodes: SkillTreeNode[] = [
      { id: 'a', label: 'Slash', icon: '⚔️', x: 0, y: 0, active: true },
    ];
    const { container } = render(<SkillTree nodes={nodes} edges={[]} />);

    expect(
      container.querySelector('.kglab-skill-tree-node-icon')
    ).toBeInTheDocument();
    expect(
      container.querySelector('.kglab-skill-tree-node-icon')
    ).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders node description as title attribute', () => {
    const nodes: SkillTreeNode[] = [
      {
        id: 'a',
        label: 'Slash',
        description: 'A powerful slash',
        x: 0,
        y: 0,
        active: true,
      },
    ];
    render(<SkillTree nodes={nodes} edges={[]} />);

    const item = screen.getByRole('button');
    expect(item).toHaveAttribute('title', 'A powerful slash');
  });

  it('ignores edges referencing non-existent nodes', () => {
    const edges: SkillTreeEdge[] = [{ from: 'missing', to: 'also-missing' }];
    const { container } = render(<SkillTree nodes={NODES} edges={edges} />);

    const lines = container.querySelectorAll('line');
    expect(lines).toHaveLength(0);
  });

  it('navigates right with ArrowRight', () => {
    const nodes: SkillTreeNode[] = [
      { id: 'left', label: 'Left', x: 0, y: 0, active: true },
      { id: 'right', label: 'Right', x: 2, y: 0, unlocked: true },
    ];
    const { container } = render(<SkillTree nodes={nodes} edges={[]} />);

    const leftNode = container.querySelector('[data-node-id="left"]')!;
    (leftNode as HTMLElement).focus();

    fireEvent.keyDown(container.querySelector('.kglab-skill-tree')!, {
      key: 'ArrowRight',
    });

    expect(document.activeElement).toBe(
      container.querySelector('[data-node-id="right"]')
    );
  });

  it('navigates left with ArrowLeft', () => {
    const nodes: SkillTreeNode[] = [
      { id: 'left', label: 'Left', x: 0, y: 0, active: true },
      { id: 'right', label: 'Right', x: 2, y: 0, unlocked: true },
    ];
    const { container } = render(<SkillTree nodes={nodes} edges={[]} />);

    const rightNode = container.querySelector('[data-node-id="right"]')!;
    (rightNode as HTMLElement).focus();

    fireEvent.keyDown(container.querySelector('.kglab-skill-tree')!, {
      key: 'ArrowLeft',
    });

    expect(document.activeElement).toBe(
      container.querySelector('[data-node-id="left"]')
    );
  });

  it('navigates down with ArrowDown', () => {
    const nodes: SkillTreeNode[] = [
      { id: 'top', label: 'Top', x: 0, y: 0, active: true },
      { id: 'bottom', label: 'Bottom', x: 0, y: 2, unlocked: true },
    ];
    const { container } = render(<SkillTree nodes={nodes} edges={[]} />);

    const topNode = container.querySelector('[data-node-id="top"]')!;
    (topNode as HTMLElement).focus();

    fireEvent.keyDown(container.querySelector('.kglab-skill-tree')!, {
      key: 'ArrowDown',
    });

    expect(document.activeElement).toBe(
      container.querySelector('[data-node-id="bottom"]')
    );
  });

  it('navigates up with ArrowUp', () => {
    const nodes: SkillTreeNode[] = [
      { id: 'top', label: 'Top', x: 0, y: 0, active: true },
      { id: 'bottom', label: 'Bottom', x: 0, y: 2, unlocked: true },
    ];
    const { container } = render(<SkillTree nodes={nodes} edges={[]} />);

    const bottomNode = container.querySelector('[data-node-id="bottom"]')!;
    (bottomNode as HTMLElement).focus();

    fireEvent.keyDown(container.querySelector('.kglab-skill-tree')!, {
      key: 'ArrowUp',
    });

    expect(document.activeElement).toBe(
      container.querySelector('[data-node-id="top"]')
    );
  });

  it('does not move focus when no node exists in the arrow direction', () => {
    const nodes: SkillTreeNode[] = [
      { id: 'only', label: 'Only', x: 0, y: 0, active: true },
    ];
    const { container } = render(<SkillTree nodes={nodes} edges={[]} />);

    const onlyNode = container.querySelector('[data-node-id="only"]')!;
    (onlyNode as HTMLElement).focus();

    fireEvent.keyDown(container.querySelector('.kglab-skill-tree')!, {
      key: 'ArrowRight',
    });

    expect(document.activeElement).toBe(onlyNode);
  });

  it('picks the nearest node in the arrow direction', () => {
    const nodes: SkillTreeNode[] = [
      { id: 'start', label: 'Start', x: 0, y: 0, active: true },
      { id: 'near', label: 'Near', x: 1, y: 0, unlocked: true },
      { id: 'far', label: 'Far', x: 3, y: 0, unlocked: true },
    ];
    const { container } = render(<SkillTree nodes={nodes} edges={[]} />);

    const startNode = container.querySelector('[data-node-id="start"]')!;
    (startNode as HTMLElement).focus();

    fireEvent.keyDown(container.querySelector('.kglab-skill-tree')!, {
      key: 'ArrowRight',
    });

    expect(document.activeElement).toBe(
      container.querySelector('[data-node-id="near"]')
    );
  });

  it('ignores non-arrow keys', () => {
    const nodes: SkillTreeNode[] = [
      { id: 'a', label: 'A', x: 0, y: 0, active: true },
      { id: 'b', label: 'B', x: 1, y: 0, unlocked: true },
    ];
    const { container } = render(<SkillTree nodes={nodes} edges={[]} />);

    const nodeA = container.querySelector('[data-node-id="a"]')!;
    (nodeA as HTMLElement).focus();

    fireEvent.keyDown(container.querySelector('.kglab-skill-tree')!, {
      key: 'Enter',
    });

    expect(document.activeElement).toBe(nodeA);
  });

  it('sets tabIndex 0 on first non-locked node and -1 on others', () => {
    const { container } = render(<SkillTree nodes={NODES} edges={EDGES} />);

    const buttons = container.querySelectorAll('.kglab-skill-tree-node');
    // node 'a' (active) is the first non-locked node
    expect(buttons[0]).toHaveAttribute('tabindex', '0');
    expect(buttons[1]).toHaveAttribute('tabindex', '-1');
    expect(buttons[2]).toHaveAttribute('tabindex', '-1');
    expect(buttons[3]).toHaveAttribute('tabindex', '-1');
  });

  it('roves the tab stop to the focused node via arrow key', () => {
    const nodes: SkillTreeNode[] = [
      { id: 'a', label: 'A', x: 0, y: 0, active: true },
      { id: 'b', label: 'B', x: 1, y: 0, unlocked: true },
    ];
    const { container } = render(<SkillTree nodes={nodes} edges={[]} />);

    const nodeA = container.querySelector<HTMLElement>('[data-node-id="a"]')!;
    nodeA.focus();

    fireEvent.keyDown(container.querySelector('.kglab-skill-tree')!, {
      key: 'ArrowRight',
    });

    expect(container.querySelector('[data-node-id="a"]')).toHaveAttribute(
      'tabindex',
      '-1'
    );
    expect(container.querySelector('[data-node-id="b"]')).toHaveAttribute(
      'tabindex',
      '0'
    );
  });

  it('initialises the tab stop on the first unlocked node', () => {
    const nodes: SkillTreeNode[] = [
      { id: 'locked0', label: 'Locked', x: 0, y: 0 },
      { id: 'unlocked1', label: 'Open', x: 1, y: 0, unlocked: true },
    ];
    const { container } = render(<SkillTree nodes={nodes} edges={[]} />);

    expect(container.querySelector('[data-node-id="locked0"]')).toHaveAttribute(
      'tabindex',
      '-1'
    );
    expect(
      container.querySelector('[data-node-id="unlocked1"]')
    ).toHaveAttribute('tabindex', '0');
  });

  it('sizes the container based on node positions', () => {
    // maxX=2, maxY=2, minX=0, minY=0, step=112, so width=(2+1)*112-48=288, height=(2+1)*112-48=288
    const { container } = render(<SkillTree nodes={NODES} edges={EDGES} />);

    const tree = container.querySelector('.kglab-skill-tree')!;
    expect((tree as HTMLElement).style.width).toBe('288px');
    expect((tree as HTMLElement).style.height).toBe('288px');
  });

  it('sets container size to 0 when no nodes', () => {
    const { container } = render(<SkillTree nodes={[]} edges={[]} />);

    const tree = container.querySelector('.kglab-skill-tree')!;
    expect((tree as HTMLElement).style.width).toBe('0px');
    expect((tree as HTMLElement).style.height).toBe('0px');
  });

  it('maintains a tab stop after nodes are swapped', () => {
    const nodesA: SkillTreeNode[] = [
      { id: 'a', label: 'A', x: 0, y: 0, active: true },
      { id: 'b', label: 'B', x: 1, y: 0, unlocked: true },
    ];
    const nodesB: SkillTreeNode[] = [
      { id: 'x', label: 'X', x: 0, y: 0, unlocked: true },
      { id: 'y', label: 'Y', x: 1, y: 0, unlocked: true },
    ];
    const { container, rerender } = render(
      <SkillTree nodes={nodesA} edges={[]} />
    );

    expect(container.querySelectorAll('[tabindex="0"]')).toHaveLength(1);

    rerender(<SkillTree nodes={nodesB} edges={[]} />);

    expect(container.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
  });

  it('gains a tab stop when populated after mounting empty', () => {
    const populated: SkillTreeNode[] = [
      { id: 'a', label: 'A', x: 0, y: 0, unlocked: true },
      { id: 'b', label: 'B', x: 1, y: 0, unlocked: true },
    ];
    const { container, rerender } = render(<SkillTree nodes={[]} edges={[]} />);

    expect(container.querySelectorAll('[tabindex="0"]')).toHaveLength(0);

    rerender(<SkillTree nodes={populated} edges={[]} />);

    expect(container.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
    expect(container.querySelector('[data-node-id="a"]')).toHaveAttribute(
      'tabindex',
      '0'
    );
  });

  it('lays out nodes at negative coordinates inside the container', () => {
    const nodes: SkillTreeNode[] = [
      { id: 'center', label: 'Center', x: 0, y: 0, active: true },
      { id: 'left', label: 'Left', x: -1, y: 0, unlocked: true },
    ];
    const { container } = render(<SkillTree nodes={nodes} edges={[]} />);

    const leftNode = container.querySelector<HTMLElement>(
      '[data-node-id="left"]'
    )!;
    const leftPx = parseInt(leftNode.style.left, 10);
    expect(leftPx).toBeGreaterThanOrEqual(0);

    const tree = container.querySelector<HTMLElement>('.kglab-skill-tree')!;
    // span is 1 (0 - (-1)), so width = (1+1)*112 - 48 = 176
    expect(tree.style.width).toBe('176px');
  });
  /** `Alt+Arrow` is the browser's history, not a move across the tree. */
  it('leaves a modified arrow press to the browser', () => {
    const nodes: SkillTreeNode[] = [
      { id: 'left', label: 'Left', x: 0, y: 0, active: true },
      { id: 'right', label: 'Right', x: 2, y: 0, unlocked: true },
    ];
    const { container } = render(<SkillTree nodes={nodes} edges={[]} />);

    const leftNode = container.querySelector('[data-node-id="left"]')!;
    (leftNode as HTMLElement).focus();

    fireEvent.keyDown(container.querySelector('.kglab-skill-tree')!, {
      key: 'ArrowRight',
      altKey: true,
    });

    expect(document.activeElement).toBe(leftNode);
  });
});
