import { useAudioCue } from '../audio/audio-cue-provider.tsx';
import type { AudioCueInput } from '../audio/audio-cue.ts';
import { useCommittedCue } from '../internal/use-committed-cue.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import './pagination.css';

export type PaginationProps = {
  page: number;
  setPage: (page: number) => void;
  totalPages?: number;
  hasNextPage?: boolean;
  showFirstLast?: boolean;
  disabled?: boolean;
  /** Published after the owner commits a page change. Null disables it. */
  cue?: AudioCueInput | null;
  className?: string;
};

/**
 * Page controls.
 *
 * The end-stop buttons are `aria-disabled` rather than `disabled`, and refuse
 * the activation themselves. A disabled element is not focusable, so pressing
 * Next onto the last page would disable the element that has focus and the user
 * agent would move focus to `document.body` - the keyboard user reaches the end
 * of the list and loses the toolbar. See `scripts/check-self-disabling-focus.mjs`.
 */
export function Pagination(props: PaginationProps) {
  const {
    page,
    setPage,
    totalPages,
    hasNextPage,
    showFirstLast = true,
    disabled = false,
    cue,
    className,
  } = props;
  const propose = useCommittedCue(page, useAudioCue());

  const isFirstPage = page <= 1;
  const isLastPage =
    totalPages !== undefined ? page >= totalPages : hasNextPage === false;

  return (
    <nav
      className={joinClassNames('kglab-pagination', className)}
      aria-label="Pagination"
    >
      {showFirstLast && (
        <button
          type="button"
          className="kglab-pagination-button"
          onClick={() => {
            if (disabled || isFirstPage) return;
            if (cue) propose(cue);
            setPage(1);
          }}
          aria-disabled={disabled || isFirstPage || undefined}
          aria-label="First page"
        >
          {'⏮'}
        </button>
      )}
      <button
        type="button"
        className="kglab-pagination-button"
        onClick={() => {
          if (disabled || isFirstPage) return;
          if (cue) propose(cue);
          setPage(Math.max(1, page - 1));
        }}
        aria-disabled={disabled || isFirstPage || undefined}
        aria-label="Previous page"
      >
        {'◀'}
      </button>
      <span className="kglab-pagination-label" aria-current="page">
        {totalPages !== undefined ? `${page} / ${totalPages}` : `${page}`}
      </span>
      <button
        type="button"
        className="kglab-pagination-button"
        onClick={() => {
          if (disabled || isLastPage) return;
          if (cue) propose(cue);
          setPage(page + 1);
        }}
        aria-disabled={disabled || isLastPage || undefined}
        aria-label="Next page"
      >
        {'▶'}
      </button>
      {showFirstLast && totalPages !== undefined && (
        <button
          type="button"
          className="kglab-pagination-button"
          onClick={() => {
            if (disabled || isLastPage) return;
            if (cue) propose(cue);
            setPage(totalPages);
          }}
          aria-disabled={disabled || isLastPage || undefined}
          aria-label="Last page"
        >
          {'⏭'}
        </button>
      )}
    </nav>
  );
}

export type PageSizeSelectorProps = {
  pageSize: number;
  setPageSize: (size: number) => void;
  options?: readonly number[];
  disabled?: boolean;
  /** Published after the owner commits a page-size change. Null disables it. */
  cue?: AudioCueInput | null;
  className?: string;
};

const DEFAULT_PAGE_SIZES = [10, 25, 50, 100] as const;

export function PageSizeSelector(props: PageSizeSelectorProps) {
  const {
    pageSize,
    setPageSize,
    options = DEFAULT_PAGE_SIZES,
    disabled = false,
    cue,
    className,
  } = props;
  const propose = useCommittedCue(pageSize, useAudioCue());

  return (
    <label className={joinClassNames('kglab-page-size-selector', className)}>
      <span className="kglab-page-size-label">Per page</span>
      <select
        className="kglab-page-size-select"
        value={pageSize}
        onChange={(event) => {
          const nextPageSize = Number(event.target.value);
          if (nextPageSize === pageSize) return;
          if (cue) propose(cue);
          setPageSize(nextPageSize);
        }}
        disabled={disabled}
      >
        {options.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select>
    </label>
  );
}

export type PaginationBarProps = PaginationProps & {
  pageSize?: number;
  setPageSize?: (size: number) => void;
  pageSizeOptions?: readonly number[];
  /** Published after the owner commits a page-size change. Null disables it. */
  pageSizeCue?: AudioCueInput | null;
};

export function PaginationBar(props: PaginationBarProps) {
  const {
    pageSize,
    setPageSize,
    pageSizeOptions,
    pageSizeCue,
    className,
    ...paginationProps
  } = props;

  return (
    <div className={joinClassNames('kglab-pagination-bar', className)}>
      <Pagination {...paginationProps} />
      {pageSize !== undefined && setPageSize !== undefined && (
        <PageSizeSelector
          pageSize={pageSize}
          setPageSize={(size) => {
            setPageSize(size);
            paginationProps.setPage(1);
          }}
          {...(pageSizeCue !== undefined ? { cue: pageSizeCue } : {})}
          {...(pageSizeOptions !== undefined
            ? { options: pageSizeOptions }
            : {})}
          {...(paginationProps.disabled !== undefined
            ? { disabled: paginationProps.disabled }
            : {})}
        />
      )}
    </div>
  );
}
