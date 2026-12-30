import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { AudioCueProvider } from '../audio/audio-cue-provider.tsx';
import { PageSizeSelector, Pagination, PaginationBar } from './pagination.tsx';

describe('Pagination', () => {
  it('renders prev/next buttons and the page label', () => {
    render(<Pagination page={3} setPage={vi.fn()} totalPages={10} />);

    expect(screen.getByLabelText('Previous page')).toBeInTheDocument();
    expect(screen.getByLabelText('Next page')).toBeInTheDocument();
    expect(screen.getByText('3 / 10')).toBeInTheDocument();
  });

  it('disables prev and first on page 1', () => {
    render(<Pagination page={1} setPage={vi.fn()} totalPages={5} />);

    expect(screen.getByLabelText('First page')).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    expect(screen.getByLabelText('Previous page')).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    expect(screen.getByLabelText('Next page')).not.toHaveAttribute(
      'aria-disabled'
    );
    expect(screen.getByLabelText('Last page')).not.toHaveAttribute(
      'aria-disabled'
    );
  });

  it('disables next and last on the last page', () => {
    render(<Pagination page={5} setPage={vi.fn()} totalPages={5} />);

    expect(screen.getByLabelText('First page')).not.toHaveAttribute(
      'aria-disabled'
    );
    expect(screen.getByLabelText('Previous page')).not.toHaveAttribute(
      'aria-disabled'
    );
    expect(screen.getByLabelText('Next page')).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    expect(screen.getByLabelText('Last page')).toHaveAttribute(
      'aria-disabled',
      'true'
    );
  });

  it('disables next when hasNextPage is false and totalPages is unknown', () => {
    render(<Pagination page={3} setPage={vi.fn()} hasNextPage={false} />);

    expect(screen.getByLabelText('Next page')).toHaveAttribute(
      'aria-disabled',
      'true'
    );
  });

  it('enables next when hasNextPage is true', () => {
    render(<Pagination page={3} setPage={vi.fn()} hasNextPage={true} />);

    expect(screen.getByLabelText('Next page')).not.toHaveAttribute(
      'aria-disabled'
    );
  });

  it('fires setPage with the correct values', async () => {
    const user = userEvent.setup();
    const setPage = vi.fn();

    render(<Pagination page={3} setPage={setPage} totalPages={10} />);

    await user.click(screen.getByLabelText('First page'));
    expect(setPage).toHaveBeenLastCalledWith(1);

    await user.click(screen.getByLabelText('Previous page'));
    expect(setPage).toHaveBeenLastCalledWith(2);

    await user.click(screen.getByLabelText('Next page'));
    expect(setPage).toHaveBeenLastCalledWith(4);

    await user.click(screen.getByLabelText('Last page'));
    expect(setPage).toHaveBeenLastCalledWith(10);
  });

  it('hides first/last buttons when showFirstLast is false', () => {
    render(
      <Pagination
        page={3}
        setPage={vi.fn()}
        totalPages={10}
        showFirstLast={false}
      />
    );

    expect(screen.queryByLabelText('First page')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Last page')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Previous page')).toBeInTheDocument();
    expect(screen.getByLabelText('Next page')).toBeInTheDocument();
  });

  it('hides last button when totalPages is unknown', () => {
    render(<Pagination page={2} setPage={vi.fn()} hasNextPage={true} />);

    expect(screen.queryByLabelText('Last page')).not.toBeInTheDocument();
    expect(screen.getByLabelText('First page')).toBeInTheDocument();
  });

  it('shows just the page number without total when totalPages is unknown', () => {
    render(<Pagination page={4} setPage={vi.fn()} hasNextPage={true} />);

    expect(screen.getByText('4')).toBeInTheDocument();
  });

  it('disables all buttons when disabled', () => {
    render(<Pagination page={3} setPage={vi.fn()} totalPages={10} disabled />);

    for (const button of screen.getAllByRole('button')) {
      expect(button).toHaveAttribute('aria-disabled', 'true');
    }
  });

  /**
   * A disabled element is not focusable, so disabling the element that has
   * focus hands focus to `document.body` - press Next onto the last page and
   * the toolbar is gone, not greyed out. jsdom does not run the focus fixup
   * rule, so what is checkable here is the property that prevents it: the
   * switched-off button still takes focus, and refuses the press itself.
   */
  it('keeps the end-stop buttons focusable when they switch off', () => {
    render(<Pagination page={5} setPage={vi.fn()} totalPages={5} />);

    const next = screen.getByLabelText('Next page');
    next.focus();

    expect(document.activeElement).toBe(next);
  });

  it('does nothing when a switched-off button is pressed', async () => {
    const user = userEvent.setup();
    const setPage = vi.fn();
    render(<Pagination page={5} setPage={setPage} totalPages={5} />);

    await user.click(screen.getByLabelText('Next page'));
    await user.click(screen.getByLabelText('Last page'));

    expect(setPage).not.toHaveBeenCalled();
  });

  it('keeps the buttons working away from the end stops', async () => {
    const user = userEvent.setup();
    const setPage = vi.fn();
    render(<Pagination page={3} setPage={setPage} totalPages={5} />);

    await user.click(screen.getByLabelText('Next page'));

    expect(setPage).toHaveBeenCalledWith(4);
  });

  it('refuses every button while the caller says disabled', async () => {
    const user = userEvent.setup();
    const setPage = vi.fn();
    render(<Pagination page={3} setPage={setPage} totalPages={5} disabled />);

    for (const button of screen.getAllByRole('button')) {
      await user.click(button);
    }

    expect(setPage).not.toHaveBeenCalled();
  });

  it('clamps prev to page 1', () => {
    render(<Pagination page={1} setPage={vi.fn()} hasNextPage={true} />);

    expect(screen.getByLabelText('Previous page')).toHaveAttribute(
      'aria-disabled',
      'true'
    );
  });

  it('emits its cue after a pointer page change commits', async () => {
    const user = userEvent.setup();
    const onCue = vi.fn();
    function Harness() {
      const [page, setPage] = useState(2);
      return (
        <Pagination
          page={page}
          setPage={setPage}
          totalPages={5}
          cue={{ name: 'ui.navigate', source: 'pagination' }}
        />
      );
    }

    render(
      <AudioCueProvider onCue={onCue}>
        <Harness />
      </AudioCueProvider>
    );

    await user.click(screen.getByLabelText('Next page'));

    expect(screen.getByText('3 / 5')).toBeInTheDocument();
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'ui.navigate',
        source: 'pagination',
      })
    );
  });

  it('emits its cue after a keyboard page change commits', async () => {
    const user = userEvent.setup();
    const onCue = vi.fn();
    function Harness() {
      const [page, setPage] = useState(3);
      return (
        <Pagination
          page={page}
          setPage={setPage}
          totalPages={5}
          cue={{ name: 'ui.navigate' }}
        />
      );
    }

    render(
      <AudioCueProvider onCue={onCue}>
        <Harness />
      </AudioCueProvider>
    );

    const previous = screen.getByLabelText('Previous page');
    previous.focus();
    await user.keyboard('{Enter}');

    expect(screen.getByText('2 / 5')).toBeInTheDocument();
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.navigate' })
    );
  });

  it('keeps focus and stays silent at an end stop for pointer and keyboard', async () => {
    const user = userEvent.setup();
    const onCue = vi.fn();
    render(
      <AudioCueProvider onCue={onCue}>
        <Pagination
          page={5}
          setPage={vi.fn()}
          totalPages={5}
          cue={{ name: 'ui.navigate' }}
        />
      </AudioCueProvider>
    );

    const next = screen.getByLabelText('Next page');
    next.focus();
    await user.click(next);
    await user.keyboard('{Enter}');

    expect(document.activeElement).toBe(next);
    expect(onCue).not.toHaveBeenCalled();
  });

  it('stays silent when the page owner refuses a requested change', async () => {
    const user = userEvent.setup();
    const onCue = vi.fn();
    render(
      <AudioCueProvider onCue={onCue}>
        <Pagination
          page={2}
          setPage={vi.fn()}
          totalPages={5}
          cue={{ name: 'ui.navigate' }}
        />
      </AudioCueProvider>
    );

    await user.click(screen.getByLabelText('Next page'));

    expect(onCue).not.toHaveBeenCalled();
  });
});

describe('PageSizeSelector', () => {
  it('renders a select with default options', () => {
    render(<PageSizeSelector pageSize={25} setPageSize={vi.fn()} />);

    const select = screen.getByRole('combobox');
    expect(select).toHaveValue('25');

    const options = screen.getAllByRole('option');
    expect(options.map((option) => option.textContent)).toEqual([
      '10',
      '25',
      '50',
      '100',
    ]);
  });

  it('fires setPageSize on change', async () => {
    const user = userEvent.setup();
    const setPageSize = vi.fn();

    render(<PageSizeSelector pageSize={10} setPageSize={setPageSize} />);

    await user.selectOptions(screen.getByRole('combobox'), '50');
    expect(setPageSize).toHaveBeenCalledWith(50);
  });

  it('renders custom options', () => {
    render(
      <PageSizeSelector
        pageSize={5}
        setPageSize={vi.fn()}
        options={[5, 15, 30]}
      />
    );

    const options = screen.getAllByRole('option');
    expect(options.map((option) => option.textContent)).toEqual([
      '5',
      '15',
      '30',
    ]);
  });

  it('emits its cue only after the page-size owner commits a change', async () => {
    const user = userEvent.setup();
    const onCue = vi.fn();
    function Harness() {
      const [pageSize, setPageSize] = useState(10);
      return (
        <PageSizeSelector
          pageSize={pageSize}
          setPageSize={setPageSize}
          cue={{ name: 'ui.navigate', source: 'page-size' }}
        />
      );
    }

    render(
      <AudioCueProvider onCue={onCue}>
        <Harness />
      </AudioCueProvider>
    );

    await user.selectOptions(screen.getByRole('combobox'), '50');

    expect(screen.getByRole('combobox')).toHaveValue('50');
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'ui.navigate',
        source: 'page-size',
      })
    );
  });
});

describe('PaginationBar', () => {
  it('renders pagination and page size selector together', () => {
    render(
      <PaginationBar
        page={2}
        setPage={vi.fn()}
        totalPages={5}
        pageSize={25}
        setPageSize={vi.fn()}
      />
    );

    expect(screen.getByLabelText('Pagination')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toBeInTheDocument();
    expect(screen.getByText('2 / 5')).toBeInTheDocument();
  });

  it('resets page to 1 when page size changes', async () => {
    const user = userEvent.setup();
    const setPage = vi.fn();
    const setPageSize = vi.fn();

    render(
      <PaginationBar
        page={3}
        setPage={setPage}
        totalPages={10}
        pageSize={10}
        setPageSize={setPageSize}
      />
    );

    await user.selectOptions(screen.getByRole('combobox'), '50');

    expect(setPageSize).toHaveBeenCalledWith(50);
    expect(setPage).toHaveBeenCalledWith(1);
  });

  it('omits page size selector when not provided', () => {
    render(<PaginationBar page={1} setPage={vi.fn()} totalPages={3} />);

    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('passes pageSizeCue to the page-size selector', async () => {
    const user = userEvent.setup();
    const onCue = vi.fn();
    function Harness() {
      const [page, setPage] = useState(3);
      const [pageSize, setPageSize] = useState(10);
      return (
        <PaginationBar
          page={page}
          setPage={setPage}
          totalPages={10}
          pageSize={pageSize}
          setPageSize={setPageSize}
          pageSizeCue={{ name: 'ui.navigate', source: 'page-size' }}
        />
      );
    }

    render(
      <AudioCueProvider onCue={onCue}>
        <Harness />
      </AudioCueProvider>
    );

    await user.selectOptions(screen.getByRole('combobox'), '50');

    expect(screen.getByText('1 / 10')).toBeInTheDocument();
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ source: 'page-size' })
    );
  });
});
