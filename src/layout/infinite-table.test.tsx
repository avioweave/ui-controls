import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { StrictMode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  InfiniteTable,
  type InfiniteTableColumn,
  type InfiniteTableFetchResult,
} from './infinite-table.tsx';

function noop() {
  // intentionally pending forever
}

type Row = { id: number; name: string; value: number };

const columns: InfiniteTableColumn<Row>[] = [
  { key: 'id', header: 'ID', width: 60, render: (r) => r.id },
  { key: 'name', header: 'Name', width: 200, render: (r) => r.name },
  { key: 'value', header: 'Value', width: 100, render: (r) => r.value },
];

function makeRows(count: number, offset = 0): Row[] {
  return Array.from({ length: count }, (_, i) => ({
    id: offset + i,
    name: `Item ${offset + i}`,
    value: (offset + i) * 10,
  }));
}

function makeFetchPage(
  totalRows: number
): (page: number, pageSize: number) => Promise<InfiniteTableFetchResult<Row>> {
  return (page, pageSize) => {
    const start = page * pageSize;
    const rows = makeRows(Math.min(pageSize, totalRows - start), start);
    return Promise.resolve({ rows, totalRows });
  };
}

const el = () => screen.getByTestId('kglab-infinite-table');

describe('InfiniteTable', () => {
  it('renders the table with header columns', async () => {
    const fetchPage = vi.fn(makeFetchPage(100));
    render(
      <InfiniteTable columns={columns} fetchPage={fetchPage} pageSize={20} />
    );
    await waitFor(() => {
      expect(
        screen.getAllByTestId('kglab-infinite-table-row').length
      ).toBeGreaterThan(0);
    });
    expect(el()).toHaveAttribute('role', 'table');
    const header = screen.getByTestId('kglab-infinite-table-header');
    expect(header).toBeInTheDocument();
    expect(header.textContent).toContain('ID');
    expect(header.textContent).toContain('Name');
    expect(header.textContent).toContain('Value');
  });

  it('fetches the first page on mount', async () => {
    const fetchPage = vi.fn(makeFetchPage(10));
    render(
      <InfiniteTable
        columns={columns}
        fetchPage={fetchPage}
        pageSize={10}
        rowHeight={36}
        height={400}
      />
    );
    await waitFor(() => {
      expect(fetchPage).toHaveBeenCalledWith(0, 10);
    });
  });

  it('renders loaded rows', async () => {
    const fetchPage = vi.fn(makeFetchPage(5));
    render(
      <InfiniteTable
        columns={columns}
        fetchPage={fetchPage}
        pageSize={10}
        rowHeight={36}
        height={400}
      />
    );
    await waitFor(() => {
      expect(screen.getAllByTestId('kglab-infinite-table-row').length).toBe(5);
    });
    expect(screen.getByText('Item 0')).toBeInTheDocument();
    expect(screen.getByText('Item 4')).toBeInTheDocument();
  });

  it('shows skeleton rows while a page is loading', () => {
    const fetchPage = vi.fn(
      () => new Promise<InfiniteTableFetchResult<Row>>(noop)
    );
    render(
      <InfiniteTable
        columns={columns}
        fetchPage={fetchPage}
        pageSize={10}
        rowHeight={36}
        height={200}
      />
    );
    expect(
      screen.getAllByTestId('kglab-infinite-table-skeleton').length
    ).toBeGreaterThan(0);
  });

  it('shows empty state when first page returns zero rows', async () => {
    const fetchPage = vi.fn(() => Promise.resolve({ rows: [], totalRows: 0 }));
    render(
      <InfiniteTable
        columns={columns}
        fetchPage={fetchPage}
        pageSize={10}
        emptyContent="Nothing here"
      />
    );
    await waitFor(() => {
      expect(
        screen.getByTestId('kglab-infinite-table-empty')
      ).toBeInTheDocument();
    });
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
  });

  it('shows default empty text when emptyContent is not provided', async () => {
    const fetchPage = vi.fn(() => Promise.resolve({ rows: [], totalRows: 0 }));
    render(
      <InfiniteTable columns={columns} fetchPage={fetchPage} pageSize={10} />
    );
    await waitFor(() => {
      expect(screen.getByText('No data')).toBeInTheDocument();
    });
  });

  it('sets aria-rowcount from totalRows', async () => {
    const fetchPage = vi.fn(makeFetchPage(200));
    render(
      <InfiniteTable columns={columns} fetchPage={fetchPage} pageSize={50} />
    );
    await waitFor(() => {
      expect(el()).toHaveAttribute('aria-rowcount', '201');
    });
  });

  it('sets aria-rowcount to -1 when totalRows is unknown', () => {
    const fetchPage = vi.fn(
      () => new Promise<InfiniteTableFetchResult<Row>>(noop)
    );
    render(
      <InfiniteTable columns={columns} fetchPage={fetchPage} pageSize={50} />
    );
    expect(el()).toHaveAttribute('aria-rowcount', '-1');
  });

  it('applies ariaLabel', () => {
    const fetchPage = vi.fn(makeFetchPage(5));
    render(
      <InfiniteTable
        columns={columns}
        fetchPage={fetchPage}
        ariaLabel="Inventory table"
      />
    );
    expect(el()).toHaveAttribute('aria-label', 'Inventory table');
  });

  it('applies disabled class', () => {
    const fetchPage = vi.fn(makeFetchPage(5));
    render(<InfiniteTable columns={columns} fetchPage={fetchPage} disabled />);
    expect(el().className).toContain('kglab-infinite-table--disabled');
  });

  it('applies custom className', () => {
    const fetchPage = vi.fn(makeFetchPage(5));
    render(
      <InfiniteTable
        columns={columns}
        fetchPage={fetchPage}
        className="my-table"
      />
    );
    expect(el().className).toContain('my-table');
  });

  it('does not re-fetch a page that is already loaded', async () => {
    const fetchPage = vi.fn(makeFetchPage(5));
    render(
      <InfiniteTable
        columns={columns}
        fetchPage={fetchPage}
        pageSize={50}
        height={400}
      />
    );
    await waitFor(() => {
      expect(screen.getAllByTestId('kglab-infinite-table-row').length).toBe(5);
    });
    expect(fetchPage).toHaveBeenCalledTimes(1);
  });

  it('fetches the next page when scrolling brings it into view', async () => {
    const fetchPage = vi.fn(makeFetchPage(100));
    render(
      <InfiniteTable
        columns={columns}
        fetchPage={fetchPage}
        pageSize={10}
        rowHeight={36}
        height={200}
      />
    );
    await waitFor(() => {
      expect(fetchPage).toHaveBeenCalledWith(0, 10);
    });

    const container = el();
    Object.defineProperty(container, 'scrollTop', {
      writable: true,
      value: 400,
    });
    act(() => {
      container.dispatchEvent(new Event('scroll'));
    });

    await waitFor(() => {
      expect(fetchPage).toHaveBeenCalledWith(1, 10);
    });
  });

  it('renders error rows with retry when a page fails', async () => {
    const fetchPage = vi.fn(() => Promise.reject(new Error('network')));
    render(
      <InfiniteTable columns={columns} fetchPage={fetchPage} pageSize={10} />
    );
    await waitFor(() => {
      expect(
        screen.getAllByTestId('kglab-infinite-table-error').length
      ).toBeGreaterThan(0);
    });
    expect(screen.getByText(/Failed to load/)).toBeInTheDocument();
    expect(screen.getByText('Retry')).toBeInTheDocument();
  });

  it('retries a failed page when the retry button is clicked', async () => {
    let callCount = 0;
    const fetchPage = vi.fn(
      (
        page: number,
        pageSize: number
      ): Promise<InfiniteTableFetchResult<Row>> => {
        callCount++;
        if (callCount <= 1) return Promise.reject(new Error('network'));
        return Promise.resolve({
          rows: makeRows(pageSize, page * pageSize),
          totalRows: pageSize,
        });
      }
    );
    render(
      <InfiniteTable columns={columns} fetchPage={fetchPage} pageSize={10} />
    );
    await waitFor(() => {
      expect(screen.getByText('Retry')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('Retry'));
    await waitFor(() => {
      expect(screen.getAllByTestId('kglab-infinite-table-row').length).toBe(10);
    });
  });

  it('does not re-fetch a failed page on scroll', async () => {
    let callCount = 0;
    const fetchPage = vi.fn((): Promise<InfiniteTableFetchResult<Row>> => {
      callCount++;
      return Promise.reject(new Error('fail'));
    });
    render(
      <InfiniteTable
        columns={columns}
        fetchPage={fetchPage}
        pageSize={10}
        rowHeight={36}
        height={200}
      />
    );
    await waitFor(() => {
      expect(
        screen.getAllByTestId('kglab-infinite-table-error').length
      ).toBeGreaterThan(0);
    });

    const countAfterError = callCount;

    const container = el();
    Object.defineProperty(container, 'scrollTop', {
      writable: true,
      value: 10,
    });
    act(() => {
      container.dispatchEvent(new Event('scroll'));
    });
    Object.defineProperty(container, 'scrollTop', { value: 20 });
    act(() => {
      container.dispatchEvent(new Event('scroll'));
    });

    expect(callCount).toBe(countAfterError);
  });

  it('resets state when fetchPage changes', async () => {
    const fetchA = vi.fn(makeFetchPage(3));
    const fetchB = vi.fn(makeFetchPage(2));
    const { rerender } = render(
      <InfiniteTable columns={columns} fetchPage={fetchA} pageSize={10} />
    );
    await waitFor(() => {
      expect(screen.getAllByTestId('kglab-infinite-table-row').length).toBe(3);
    });
    rerender(
      <InfiniteTable columns={columns} fetchPage={fetchB} pageSize={10} />
    );
    await waitFor(() => {
      expect(screen.getAllByTestId('kglab-infinite-table-row').length).toBe(2);
    });
  });

  it('sets fixed column widths on cells', async () => {
    const fetchPage = vi.fn(makeFetchPage(1));
    render(
      <InfiniteTable columns={columns} fetchPage={fetchPage} pageSize={10} />
    );
    await waitFor(() => {
      expect(screen.getAllByTestId('kglab-infinite-table-row').length).toBe(1);
    });
    const cells = screen.getAllByRole('cell');
    expect(cells[0]).toHaveStyle({ width: '60px' });
    expect(cells[1]).toHaveStyle({ width: '200px' });
    expect(cells[2]).toHaveStyle({ width: '100px' });
  });

  it('sets the viewport height', () => {
    const fetchPage = vi.fn(makeFetchPage(5));
    render(
      <InfiniteTable columns={columns} fetchPage={fetchPage} height={300} />
    );
    expect(el()).toHaveStyle({ height: '300px', maxHeight: '300px' });
  });

  it('positions rows absolutely by their index', async () => {
    const fetchPage = vi.fn(makeFetchPage(3));
    render(
      <InfiniteTable
        columns={columns}
        fetchPage={fetchPage}
        pageSize={10}
        rowHeight={40}
      />
    );
    await waitFor(() => {
      expect(screen.getAllByTestId('kglab-infinite-table-row').length).toBe(3);
    });
    const rows = screen.getAllByTestId('kglab-infinite-table-row');
    expect(rows[0]).toHaveStyle({ top: '0px', height: '40px' });
    expect(rows[1]).toHaveStyle({ top: '40px', height: '40px' });
    expect(rows[2]).toHaveStyle({ top: '80px', height: '40px' });
  });

  it('fences stale in-flight requests when fetchPage changes', async () => {
    let resolveA: (v: InfiniteTableFetchResult<Row>) => void = () => {
      // will be replaced by the promise constructor
    };
    const fetchA = vi.fn(
      () =>
        new Promise<InfiniteTableFetchResult<Row>>((r) => {
          resolveA = r;
        })
    );
    const fetchB = vi.fn(makeFetchPage(2));

    const { rerender } = render(
      <InfiniteTable
        columns={columns}
        fetchPage={fetchA}
        pageSize={5}
        height={200}
        rowHeight={36}
      />
    );

    await waitFor(() => {
      expect(fetchA).toHaveBeenCalledWith(0, 5);
    });

    rerender(
      <InfiniteTable
        columns={columns}
        fetchPage={fetchB}
        pageSize={5}
        height={200}
        rowHeight={36}
      />
    );

    await waitFor(() => {
      expect(fetchB).toHaveBeenCalledWith(0, 5);
    });

    act(() => {
      resolveA({ rows: makeRows(5), totalRows: 5 });
    });

    await waitFor(() => {
      expect(screen.getAllByTestId('kglab-infinite-table-row').length).toBe(2);
    });

    expect(screen.getByText('Item 0')).toBeInTheDocument();
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.queryByText('Item 4')).not.toBeInTheDocument();
  });

  it('grows the scroll area when totalRows is unknown', async () => {
    const fetchPage = vi.fn(
      (
        page: number,
        pageSize: number
      ): Promise<InfiniteTableFetchResult<Row>> =>
        Promise.resolve({ rows: makeRows(pageSize, page * pageSize) })
    );

    render(
      <InfiniteTable
        columns={columns}
        fetchPage={fetchPage}
        pageSize={10}
        rowHeight={10}
        height={50}
      />
    );

    await waitFor(() => {
      expect(fetchPage).toHaveBeenCalledWith(0, 10);
    });

    const body = screen.getByTestId('kglab-infinite-table-body');
    const initialHeight = parseInt(body.style.height, 10);
    expect(initialHeight).toBeGreaterThan(0);

    const container = el();
    Object.defineProperty(container, 'scrollTop', {
      writable: true,
      value: initialHeight - 50,
    });
    act(() => {
      container.dispatchEvent(new Event('scroll'));
    });

    await waitFor(() => {
      expect(fetchPage.mock.calls.length).toBeGreaterThan(1);
    });
  });

  it('stops growing when a short page is returned', async () => {
    const fetchPage = vi.fn(
      (page: number): Promise<InfiniteTableFetchResult<Row>> => {
        if (page === 0) return Promise.resolve({ rows: makeRows(3, 0) });
        return Promise.resolve({ rows: [] });
      }
    );

    render(
      <InfiniteTable
        columns={columns}
        fetchPage={fetchPage}
        pageSize={10}
        rowHeight={36}
        height={200}
      />
    );

    await waitFor(() => {
      expect(screen.getAllByTestId('kglab-infinite-table-row').length).toBe(3);
    });

    expect(el()).toHaveAttribute('aria-rowcount', '4');
  });

  it('adds aria-disabled when disabled', () => {
    const fetchPage = vi.fn(makeFetchPage(5));
    render(<InfiniteTable columns={columns} fetchPage={fetchPage} disabled />);
    expect(el()).toHaveAttribute('aria-disabled', 'true');
  });

  it('includes header row in aria-rowcount', async () => {
    const fetchPage = vi.fn(makeFetchPage(200));
    render(
      <InfiniteTable columns={columns} fetchPage={fetchPage} pageSize={50} />
    );
    await waitFor(() => {
      expect(el()).toHaveAttribute('aria-rowcount', '201');
    });
  });

  it('shows error rows when scrolled past offset 0 of a failed page', async () => {
    const fetchPage = vi.fn(
      (
        page: number,
        pageSize: number
      ): Promise<InfiniteTableFetchResult<Row>> => {
        if (page === 0)
          return Promise.resolve({
            rows: makeRows(pageSize, 0),
            totalRows: 100,
          });
        return Promise.reject(new Error('fail'));
      }
    );
    render(
      <InfiniteTable
        columns={columns}
        fetchPage={fetchPage}
        pageSize={10}
        rowHeight={36}
        height={200}
      />
    );
    await waitFor(() => {
      expect(screen.getAllByTestId('kglab-infinite-table-row').length).toBe(10);
    });

    const container = el();
    Object.defineProperty(container, 'scrollTop', {
      writable: true,
      value: 400,
    });
    act(() => {
      container.dispatchEvent(new Event('scroll'));
    });

    await waitFor(() => {
      expect(
        screen.getAllByTestId('kglab-infinite-table-error').length
      ).toBeGreaterThan(0);
    });
    expect(screen.getAllByText(/Failed to load/).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Retry').length).toBeGreaterThan(0);
  });

  it('fetches page 0 exactly once under StrictMode', async () => {
    const fetchPage = vi.fn(makeFetchPage(5));
    render(
      <StrictMode>
        <InfiniteTable
          columns={columns}
          fetchPage={fetchPage}
          pageSize={10}
          rowHeight={36}
          height={200}
        />
      </StrictMode>
    );
    await waitFor(() => {
      expect(screen.getAllByTestId('kglab-infinite-table-row').length).toBe(5);
    });
    const page0Calls = fetchPage.mock.calls.filter(
      ([page]: [number, number]) => page === 0
    );
    expect(page0Calls).toHaveLength(1);
  });

  it('preserves failed-page markers across rerenders with stable fetchPage', async () => {
    let callCount = 0;
    const fetchPage = vi.fn((): Promise<InfiniteTableFetchResult<Row>> => {
      callCount++;
      return Promise.reject(new Error('fail'));
    });
    const { rerender } = render(
      <InfiniteTable
        columns={columns}
        fetchPage={fetchPage}
        pageSize={10}
        rowHeight={36}
        height={200}
        ariaLabel="test"
      />
    );
    await waitFor(() => {
      expect(
        screen.getAllByTestId('kglab-infinite-table-error').length
      ).toBeGreaterThan(0);
    });
    const countAfterFail = callCount;

    rerender(
      <InfiniteTable
        columns={columns}
        fetchPage={fetchPage}
        pageSize={10}
        rowHeight={36}
        height={200}
        ariaLabel="updated"
      />
    );
    rerender(
      <InfiniteTable
        columns={columns}
        fetchPage={fetchPage}
        pageSize={10}
        rowHeight={36}
        height={200}
        ariaLabel="updated again"
      />
    );

    expect(callCount).toBe(countAfterFail);
  });
});
