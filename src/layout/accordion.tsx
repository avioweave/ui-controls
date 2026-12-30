import {
  memo,
  useCallback,
  useId,
  useState,
  type PropsWithChildren,
  type ReactNode,
} from 'react';
import { useAudioCue } from '../audio/audio-cue-provider.tsx';
import { CUE_EXPAND, CUE_COLLAPSE } from '../audio/audio-cue-names.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import './accordion.css';

export type AccordionItem = {
  id: string;
  title: ReactNode;
  content: ReactNode;
};

function ChevronIcon(props: { className?: string }) {
  return (
    <svg
      className={props.className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 6 l4 4 l4 -4" />
    </svg>
  );
}

const AccordionEntry = memo(function AccordionEntry(props: {
  item: AccordionItem;
  open: boolean;
  onToggle: (id: string) => void;
  idPrefix: string;
}) {
  const triggerId = `${props.idPrefix}-trigger-${props.item.id}`;
  const panelId = `${props.idPrefix}-panel-${props.item.id}`;

  return (
    <div
      className={joinClassNames(
        'kglab-accordion-item',
        props.open ? 'kglab-accordion-item-open' : undefined
      )}
    >
      <button
        id={triggerId}
        className="kglab-accordion-trigger"
        type="button"
        aria-expanded={props.open}
        aria-controls={panelId}
        onClick={() => props.onToggle(props.item.id)}
      >
        {props.item.title}
        <ChevronIcon className="kglab-accordion-chevron" />
      </button>
      <div
        id={panelId}
        className="kglab-accordion-panel"
        role="region"
        aria-labelledby={triggerId}
      >
        <div className="kglab-accordion-panel-inner">
          <div className="kglab-accordion-panel-content">
            {props.item.content}
          </div>
        </div>
      </div>
    </div>
  );
});

export function Accordion(props: {
  items: AccordionItem[];
  multiple?: boolean;
  defaultOpen?: string[];
  className?: string;
}) {
  const idPrefix = useId();
  const publish = useAudioCue();
  const [openIds, setOpenIds] = useState<Set<string>>(
    () => new Set(props.defaultOpen ?? [])
  );

  const toggle = useCallback(
    (id: string) => {
      const wasOpen = openIds.has(id);
      publish({ name: wasOpen ? CUE_COLLAPSE : CUE_EXPAND });
      setOpenIds((prev) => {
        const next = new Set(prev);
        if (wasOpen) {
          next.delete(id);
        } else {
          if (!props.multiple) next.clear();
          next.add(id);
        }
        return next;
      });
    },
    [openIds, props.multiple, publish]
  );

  return (
    <div className={joinClassNames('kglab-accordion', props.className)}>
      {props.items.map((item) => (
        <AccordionEntry
          key={item.id}
          item={item}
          open={openIds.has(item.id)}
          onToggle={toggle}
          idPrefix={idPrefix}
        />
      ))}
    </div>
  );
}

export function CollapsibleSection(
  props: PropsWithChildren<{
    title: ReactNode;
    defaultOpen?: boolean;
    className?: string;
  }>
) {
  const idPrefix = useId();
  const publishCue = useAudioCue();
  const [open, setOpen] = useState(props.defaultOpen ?? false);
  const triggerId = `${idPrefix}-trigger`;
  const panelId = `${idPrefix}-panel`;

  return (
    <div className={joinClassNames('kglab-accordion', props.className)}>
      <div
        className={joinClassNames(
          'kglab-accordion-item',
          open ? 'kglab-accordion-item-open' : undefined
        )}
      >
        <button
          id={triggerId}
          className="kglab-accordion-trigger"
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => {
            publishCue({ name: open ? CUE_COLLAPSE : CUE_EXPAND });
            setOpen((v) => !v);
          }}
        >
          {props.title}
          <ChevronIcon className="kglab-accordion-chevron" />
        </button>
        <div
          id={panelId}
          className="kglab-accordion-panel"
          role="region"
          aria-labelledby={triggerId}
        >
          <div className="kglab-accordion-panel-inner">
            <div className="kglab-accordion-panel-content">
              {props.children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
