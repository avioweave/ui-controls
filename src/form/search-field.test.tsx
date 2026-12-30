import { useState, type FormEvent } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AudioCueProvider } from '../audio/audio-cue-provider.tsx';
import { ModalDialog } from '../dialog/dialog.tsx';
import { SearchField } from './search-field.tsx';

describe('SearchField', () => {
  it('renders a search input with the correct role', () => {
    render(<SearchField value="" setValue={vi.fn()} />);

    expect(
      screen.getByRole('searchbox', { name: 'Search' })
    ).toBeInTheDocument();
  });

  it('wraps the input in a search landmark', () => {
    render(<SearchField value="" setValue={vi.fn()} />);

    expect(screen.getByRole('search')).toBeInTheDocument();
  });

  it('calls setValue on input change', async () => {
    const user = userEvent.setup();
    const setValue = vi.fn();

    render(<SearchField value="" setValue={setValue} />);

    await user.type(screen.getByRole('searchbox'), 'hello');

    expect(setValue).toHaveBeenCalledWith('h');
  });

  it('calls onSearch when Enter is pressed', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchField value="test" setValue={vi.fn()} onSearch={onSearch} />);

    screen.getByRole('searchbox').focus();
    await user.keyboard('{Enter}');

    expect(onSearch).toHaveBeenCalledWith('test');
  });

  it('emits a search cue after an Enter search', () => {
    const onCue = vi.fn();
    render(
      <AudioCueProvider onCue={onCue}>
        <SearchField value="test" setValue={vi.fn()} onSearch={vi.fn()} />
      </AudioCueProvider>
    );

    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Enter' });

    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.search', channel: 'ui' })
    );
  });

  it('clears the value and calls onSearch when Escape is pressed', async () => {
    const user = userEvent.setup();
    const setValue = vi.fn();
    const onSearch = vi.fn();

    render(
      <SearchField value="test" setValue={setValue} onSearch={onSearch} />
    );

    screen.getByRole('searchbox').focus();
    await user.keyboard('{Escape}');

    expect(setValue).toHaveBeenCalledWith('');
    expect(onSearch).toHaveBeenCalledWith('');
  });

  it('emits one clear cue for both pointer and Escape clears', async () => {
    const onCue = vi.fn();
    const user = userEvent.setup();
    function ControlledSearch() {
      const [value, setValue] = useState('test');
      return <SearchField value={value} setValue={setValue} />;
    }

    const renderSearch = () =>
      render(
        <AudioCueProvider onCue={onCue}>
          <ControlledSearch />
        </AudioCueProvider>
      );

    const first = renderSearch();

    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(onCue).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: 'ui.clear', channel: 'ui' })
    );

    first.unmount();
    renderSearch();
    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Escape' });

    await vi.waitFor(() => expect(onCue).toHaveBeenCalledTimes(2));
    expect(onCue).toHaveBeenCalledTimes(2);
    expect(onCue).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: 'ui.clear', channel: 'ui' })
    );
  });

  it('does not emit cues for disabled, empty, unhandled, or composing actions', () => {
    const onCue = vi.fn();
    const { rerender } = render(
      <AudioCueProvider onCue={onCue}>
        <SearchField
          value="test"
          setValue={vi.fn()}
          disabled
          onSearch={vi.fn()}
        />
      </AudioCueProvider>
    );
    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Enter' });

    rerender(
      <AudioCueProvider onCue={onCue}>
        <SearchField value="" setValue={vi.fn()} onSearch={vi.fn()} />
      </AudioCueProvider>
    );
    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Escape' });

    rerender(
      <AudioCueProvider onCue={onCue}>
        <SearchField value="test" setValue={vi.fn()} />
      </AudioCueProvider>
    );
    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Enter' });
    fireEvent.keyDown(screen.getByRole('searchbox'), {
      key: 'Enter',
      isComposing: true,
    });

    expect(onCue).not.toHaveBeenCalled();
  });

  it('does not call onSearch on Escape when value is empty', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchField value="" setValue={vi.fn()} onSearch={onSearch} />);

    screen.getByRole('searchbox').focus();
    await user.keyboard('{Escape}');

    expect(onSearch).not.toHaveBeenCalled();
  });

  it('shows a clear button when value is non-empty', () => {
    render(<SearchField value="query" setValue={vi.fn()} />);

    expect(
      screen.getByRole('button', { name: 'Clear search' })
    ).toBeInTheDocument();
  });

  it('hides the clear button when value is empty', () => {
    render(<SearchField value="" setValue={vi.fn()} />);

    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
  });

  it('clears value and refocuses input when clear button is clicked', async () => {
    const user = userEvent.setup();
    const setValue = vi.fn();

    render(<SearchField value="query" setValue={setValue} />);

    await user.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(setValue).toHaveBeenCalledWith('');
    expect(screen.getByRole('searchbox')).toHaveFocus();
  });

  it('accepts a custom aria-label', () => {
    render(<SearchField value="" setValue={vi.fn()} ariaLabel="Find items" />);

    expect(
      screen.getByRole('searchbox', { name: 'Find items' })
    ).toBeInTheDocument();
  });

  it('accepts a custom clear button label', () => {
    render(<SearchField value="q" setValue={vi.fn()} clearLabel="Reset" />);

    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument();
  });

  it('disables the input when disabled is true', () => {
    render(<SearchField value="" setValue={vi.fn()} disabled />);

    expect(screen.getByRole('searchbox')).toBeDisabled();
  });

  it('disables the clear button too, so a disabled field cannot be emptied', () => {
    const setValue = vi.fn();
    render(<SearchField value="potion" setValue={setValue} disabled />);

    const clear = screen.getByRole('button', { name: 'Clear search' });
    expect(clear).toBeDisabled();

    fireEvent.click(clear);
    expect(setValue).not.toHaveBeenCalled();
  });

  it('applies the placeholder text', () => {
    render(
      <SearchField value="" setValue={vi.fn()} placeholder="Type to search" />
    );

    expect(screen.getByPlaceholderText('Type to search')).toBeInTheDocument();
  });
  /** `Ctrl+Enter` is not a search and `Alt+Escape` is not a clear. */
  it('leaves a modified press to the browser', async () => {
    const user = userEvent.setup();
    const setValue = vi.fn();
    const onSearch = vi.fn();

    render(
      <SearchField value="test" setValue={setValue} onSearch={onSearch} />
    );

    screen.getByRole('searchbox').focus();
    await user.keyboard('{Control>}{Enter}{/Control}');
    await user.keyboard('{Alt>}{Escape}{/Alt}');

    expect(onSearch).not.toHaveBeenCalled();
    expect(setValue).not.toHaveBeenCalled();
  });

  it('does not search on the Enter that commits an IME candidate', () => {
    const onSearch = vi.fn();
    const setValue = vi.fn();

    render(
      <SearchField value="こんにち" setValue={setValue} onSearch={onSearch} />
    );

    const input = screen.getByRole('searchbox');
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });

    expect(onSearch).not.toHaveBeenCalled();
  });

  it('does not clear on the Escape that cancels an IME candidate', () => {
    const setValue = vi.fn();

    render(<SearchField value="こんにち" setValue={setValue} />);

    const input = screen.getByRole('searchbox');
    fireEvent.keyDown(input, { key: 'Escape', keyCode: 229 });

    expect(setValue).not.toHaveBeenCalled();
  });

  it('still searches on a plain Enter', () => {
    const onSearch = vi.fn();

    render(
      <SearchField value="query" setValue={vi.fn()} onSearch={onSearch} />
    );

    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Enter' });

    expect(onSearch).toHaveBeenCalledWith('query');
  });

  it('does not submit a host form on the Enter it searches on', async () => {
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    const onSearch = vi.fn();
    const user = userEvent.setup();

    render(
      <form onSubmit={onSubmit}>
        <SearchField value="query" setValue={vi.fn()} onSearch={onSearch} />
        <button type="submit">Go</button>
      </form>
    );

    await user.type(screen.getByRole('searchbox'), '{Enter}');

    expect(onSearch).toHaveBeenCalledWith('query');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('leaves the host form its Enter when there is no search to run', async () => {
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    const user = userEvent.setup();

    render(
      <form onSubmit={onSubmit}>
        <SearchField value="query" setValue={vi.fn()} />
        <button type="submit">Go</button>
      </form>
    );

    await user.type(screen.getByRole('searchbox'), '{Enter}');

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  describe('the Escape it clears on', () => {
    function DialogHost(props: { initial: string; onClose: () => void }) {
      const [value, setValue] = useState(props.initial);

      return (
        <ModalDialog
          title="Settings"
          titleId="settings"
          onClose={props.onClose}
        >
          <SearchField value={value} setValue={setValue} ariaLabel="Find" />
        </ModalDialog>
      );
    }

    it('stops where it was taken, so the dialog around it stays open', () => {
      const onClose = vi.fn();
      render(<DialogHost initial="hello" onClose={onClose} />);
      const input = screen.getByLabelText('Find');

      fireEvent.keyDown(input, { key: 'Escape' });

      expect((input as HTMLInputElement).value).toBe('');
      expect(onClose).not.toHaveBeenCalled();
    });

    it("leaves an empty field's Escape to the dialog", () => {
      const onClose = vi.fn();
      render(<DialogHost initial="" onClose={onClose} />);

      fireEvent.keyDown(screen.getByLabelText('Find'), { key: 'Escape' });

      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });
});
