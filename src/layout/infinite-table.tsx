import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './infinite-table.css';

export type InfiniteTableColumn<T> = {
  /** Unique key for the column. */
  key: string;
  /** Header label. */
  header: ReactNode;
  /** Fixed column width in pixels. */
  width: number;
  /** Render the cell value from a row. */
  render: (row: T, index: number) => ReactNode;
};

export type InfiniteTableFetchResult<T> = {
  /** The rows for the requested page. */
  rows: T[];
  /** Total number of rows across all pages, if known. */
  totalRows?: number;
};

export type InfiniteTableProps<T> = {
  /** Column definitions. Widths are fixed so columns stay stable across pages. */
  columns: InfiniteTableColumn<T>[];
  /** Fetch a page of data. Called when a page scrolls into view. */
  fetchPage: (
    page: number,
    pageSize: number
  ) => Promise<InfiniteTableFetchResult<T>>;
  /** Number of rows per page. Default 50. */
  pageSize?: number;
  /** Height of each row in pixels. Default 36. */
  rowHeight?: number;
  /** Height of the scrollable viewport in pixels. Default 400. */
  height?: number;
  /** Number of rows to render beyond the visible area. Default 5. */
  overscan?: number;
  /** Shown when the first page returns zero rows. */
  emptyContent?: ReactNode;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
};

type PageState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'loaded'; rows: T[] }
  | { status: 'error'; error: unknown };

export function InfiniteTable<T>(props: InfiniteTableProps<T>) {
  const {
    columns,
    fetchPage,
    pageSize = 50,
    rowHeight = 36,
    height = 400,
    overscan = 5,
    disabled = false,
  } = props;

  const [pages, setPages] = useState<Map<number, PageState<T>>>(new Map());
  const [totalRows, setTotalRows] = useState<number | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [highestLoadedPage, setHighestLoadedPage] = useState(-1);
  const [lastPageShort, setLastPageShort] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const pageLifecycleRef = useRef(new Map<string, true>());
  const prevResetInputsRef = useRef<{
    fetchPage: typeof fetchPage;
    pageSize: number;
  } | null>(null);
  const generationRef = useRef(0);

  if (
    prevResetInputsRef.current?.fetchPage !== fetchPage ||
    prevResetInputsRef.current?.pageSize !== pageSize
  ) {
    prevResetInputsRef.current = { fetchPage, pageSize };
    generationRef.current += 1;
    pageLifecycleRef.current = new Map();
  }

  const pageKey = (gen: number, pageIndex: number, tag: string) =>
    `${gen}:${pageIndex}:${tag}`;

  const loadPage = useCallback(
    (pageIndex: number, gen: number) => {
      const lc = pageLifecycleRef.current;
      if (lc.has(pageKey(gen, pageIndex, 'flight'))) return;
      if (lc.has(pageKey(gen, pageIndex, 'loaded'))) return;
      if (lc.has(pageKey(gen, pageIndex, 'failed'))) return;

      lc.set(pageKey(gen, pageIndex, 'flight'), true);
      setPages((prev) => {
        const next = new Map(prev);
        next.set(pageIndex, { status: 'loading' });
        return next;
      });

      void fetchPage(pageIndex, pageSize)
        .then((result) => {
          if (generationRef.current !== gen) return;
          lc.delete(pageKey(gen, pageIndex, 'flight'));
          lc.set(pageKey(gen, pageIndex, 'loaded'), true);
          setPages((p) => {
            const updated = new Map(p);
            updated.set(pageIndex, {
              status: 'loaded',
              rows: result.rows,
            });
            return updated;
          });
          if (result.totalRows !== undefined) {
            setTotalRows(result.totalRows);
          }
          setHighestLoadedPage((prev) => Math.max(prev, pageIndex));
          if (result.rows.length < pageSize) {
            setLastPageShort(true);
            if (result.totalRows === undefined) {
              setTotalRows(pageIndex * pageSize + result.rows.length);
            }
          }
        })
        .catch((error: unknown) => {
          if (generationRef.current !== gen) return;
          lc.delete(pageKey(gen, pageIndex, 'flight'));
          lc.set(pageKey(gen, pageIndex, 'failed'), true);
          setPages((p) => {
            const updated = new Map(p);
            updated.set(pageIndex, { status: 'error', error });
            return updated;
          });
        });
    },
    [fetchPage, pageSize]
  );

  useEffect(() => {
    const gen = generationRef.current;
    setPages(new Map());
    setTotalRows(null);
    setScrollTop(0);
    setHighestLoadedPage(-1);
    setLastPageShort(false);
    if (containerRef.current !== null) {
      containerRef.current.scrollTop = 0;
    }
    loadPage(0, gen);
  }, [fetchPage, pageSize, loadPage]);

  const estimatedTotal =
    totalRows ??
    (lastPageShort
      ? (highestLoadedPage + 1) * pageSize
      : (highestLoadedPage + 2) * pageSize);
  const totalHeight = estimatedTotal * rowHeight;

  const startRow = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const endRow = Math.min(
    estimatedTotal,
    Math.ceil((scrollTop + height) / rowHeight) + overscan
  );
  const clampedStartRow = Math.min(startRow, endRow);

  const visiblePages = new Set<number>();
  for (let row = clampedStartRow; row < endRow; row++) {
    visiblePages.add(Math.floor(row / pageSize));
  }

  useEffect(() => {
    const gen = generationRef.current;
    for (const pageIndex of visiblePages) {
      loadPage(pageIndex, gen);
    }
  }, [clampedStartRow, endRow, loadPage, pageSize, visiblePages.size]);

  const handleScroll = () => {
    if (containerRef.current !== null) {
      setScrollTop(containerRef.current.scrollTop);
    }
  };

  const retryPage = useCallback(
    (pageIndex: number) => {
      const gen = generationRef.current;
      pageLifecycleRef.current.delete(pageKey(gen, pageIndex, 'failed'));
      pageLifecycleRef.current.delete(pageKey(gen, pageIndex, 'flight'));
      setPages((prev) => {
        const next = new Map(prev);
        next.set(pageIndex, { status: 'idle' });
        return next;
      });
      loadPage(pageIndex, gen);
    },
    [loadPage]
  );

  const totalWidth = columns.reduce((sum, col) => sum + col.width, 0);

  const firstPage = pages.get(0);
  const isEmpty =
    firstPage?.status === 'loaded' &&
    firstPage.rows.length === 0 &&
    totalRows === 0;

  const rows: ReactNode[] = [];
  for (let rowIndex = clampedStartRow; rowIndex < endRow; rowIndex++) {
    const pageIndex = Math.floor(rowIndex / pageSize);
    const pageOffset = rowIndex % pageSize;
    const page = pages.get(pageIndex);
    const top = rowIndex * rowHeight;

    if (page?.status === 'loaded' && pageOffset < page.rows.length) {
      const row = page.rows[pageOffset] as T;
      rows.push(
        <div
          key={rowIndex}
          className="kglab-infinite-table-row"
          data-testid="kglab-infinite-table-row"
          style={{ top, height: rowHeight }}
          role="row"
          aria-rowindex={rowIndex + 2}
        >
          {columns.map((col) => (
            <div
              key={col.key}
              className="kglab-infinite-table-cell"
              style={{ width: col.width }}
              role="cell"
            >
              {col.render(row, rowIndex)}
            </div>
          ))}
        </div>
      );
    } else if (page?.status === 'error') {
      const isFirstVisible = pageOffset === 0 || rowIndex === clampedStartRow;
      rows.push(
        <div
          key={rowIndex}
          className="kglab-infinite-table-error"
          data-testid="kglab-infinite-table-error"
          style={{ top, height: rowHeight }}
          role="row"
          aria-rowindex={rowIndex + 2}
        >
          {isFirstVisible ? (
            <div className="kglab-infinite-table-error-content" role="cell">
              <span>Failed to load page {pageIndex + 1}</span>
              <button
                type="button"
                className="kglab-infinite-table-retry"
                onClick={() => retryPage(pageIndex)}
              >
                Retry
              </button>
            </div>
          ) : (
            <div
              className="kglab-infinite-table-error-placeholder"
              role="cell"
            />
          )}
        </div>
      );
    } else if (page?.status === 'loading') {
      rows.push(
        <div
          key={rowIndex}
          className="kglab-infinite-table-skeleton"
          data-testid="kglab-infinite-table-skeleton"
          style={{ top, height: rowHeight }}
          role="row"
          aria-rowindex={rowIndex + 2}
        >
          {columns.map((col) => (
            <div
              key={col.key}
              className="kglab-infinite-table-skeleton-cell"
              style={{ width: col.width }}
              role="cell"
            >
              <div
                className="kglab-infinite-table-skeleton-bar"
                style={{
                  width: `${Math.min(80, ((col.width - 24) / col.width) * 100)}%`,
                }}
              />
            </div>
          ))}
        </div>
      );
    }
  }

  return (
    <div
      ref={containerRef}
      className={joinClassNames(
        'kglab-infinite-table',
        disabled ? 'kglab-infinite-table--disabled' : undefined,
        props.className
      )}
      data-testid="kglab-infinite-table"
      role="table"
      aria-label={props.ariaLabel}
      aria-rowcount={totalRows !== null ? totalRows + 1 : -1}
      aria-disabled={disabled || undefined}
      style={{ height, maxHeight: height }}
      onScroll={handleScroll}
    >
      <div
        className="kglab-infinite-table-inner"
        style={{ minWidth: totalWidth }}
      >
        <div
          className="kglab-infinite-table-header"
          data-testid="kglab-infinite-table-header"
          role="row"
          aria-rowindex={1}
        >
          {columns.map((col) => (
            <div
              key={col.key}
              className="kglab-infinite-table-header-cell"
              style={{ width: col.width }}
              role="columnheader"
            >
              {col.header}
            </div>
          ))}
        </div>
        {isEmpty ? (
          <div
            className="kglab-infinite-table-empty"
            data-testid="kglab-infinite-table-empty"
          >
            {props.emptyContent ?? 'No data'}
          </div>
        ) : (
          <div
            className="kglab-infinite-table-body"
            data-testid="kglab-infinite-table-body"
            style={{ height: totalHeight }}
            role="rowgroup"
          >
            {rows}
          </div>
        )}
      </div>
    </div>
  );
}
