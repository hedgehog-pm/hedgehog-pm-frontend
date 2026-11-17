import React from 'react';
import {
  describe, expect, it, vi,
} from 'vitest';
import {
  act, render, screen, waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';

import Form from 'ui/molecules/form/Form';
import FormRichEditor from 'ui/molecules/form/FormRichEditor';

function getEditable(): HTMLElement {
  const editable = document.querySelector('[contenteditable]');

  if (!(editable instanceof HTMLElement)) {
    throw new Error('No editable region rendered');
  }

  return editable;
}

async function placeCaretAfter(text: string) {
  const walker = document.createTreeWalker(getEditable(), NodeFilter.SHOW_TEXT);
  let textNode: Text | null = null;

  while (walker.nextNode()) {
    const node = walker.currentNode as Text;

    if (node.data.includes(text)) {
      textNode = node;
      break;
    }
  }

  if (textNode === null) {
    throw new Error(`No text node containing "${text}" in the editor`);
  }

  const range = document.createRange();
  range.setStart(textNode, textNode.data.indexOf(text) + text.length);
  range.collapse(true);
  const selection = window.getSelection();

  if (selection === null) {
    throw new Error('Selection API unavailable');
  }

  getEditable().dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
  getEditable().focus();
  await act(async () => {
    selection.removeAllRanges();
    selection.addRange(range);
    document.dispatchEvent(new Event('selectionchange'));
    await Promise.resolve();
  });
}

type Values = { content: string };

type HarnessProps = {
  onSubmit: (values: Values) => void;
  defaultContent?: string;
  label?: string;
  onChange?: (value: string) => void;
};

function Harness({
  onSubmit,
  defaultContent = '',
  label,
  onChange,
}: HarnessProps) {
  const methods = useForm<Values>({
    defaultValues: { content: defaultContent },
  });

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <FormRichEditor
        name="content"
        id="post-content"
        label={label}
        onChange={onChange}
      />
      <button type="submit">save</button>
      <button type="button" onClick={() => methods.reset({ content: '<p>reset text</p>' })}>reset</button>
    </Form>
  );
}

describe('FormRichEditor', () => {
  it('shows the label it is given', async () => {
    render(<Harness onSubmit={vi.fn()} label="Post text" />);

    expect(screen.getByText('Post text')).toBeInTheDocument();
  });

  it('renders no label when none is given', async () => {
    const { container } = render(<Harness onSubmit={vi.fn()} />);

    expect(container.querySelector('label')).toBeNull();
  });

  it('shows the value the form starts with', async () => {
    render(<Harness onSubmit={vi.fn()} defaultContent="<p>saved text</p>" />);

    expect(await screen.findByText('saved text')).toBeInTheDocument();
  });

  it('submits the html the editor produced', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();

    render(<Harness onSubmit={onSubmit} defaultContent="<p>draft</p>" />);
    await screen.findByText('draft');

    await placeCaretAfter('draft');
    await user.keyboard(' edited');

    await waitFor(() => {
      expect(getEditable()).toHaveTextContent('draft edited');
    });

    await user.click(screen.getByRole('button', { name: 'save' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0][0].content).toContain('draft edited');
  });

  it('passes the change on to its own onChange as well', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();

    render(
      <Harness
        onSubmit={vi.fn()}
        defaultContent="<p>draft</p>"
        onChange={onChange}
      />,
    );
    await screen.findByText('draft');

    onChange.mockClear();
    await placeCaretAfter('draft');
    await user.keyboard('!');

    await waitFor(() => {
      expect(onChange).toHaveBeenCalledWith(expect.stringContaining('draft!'));
    });
  });

  it('tracks form resets', async () => {
    const user = userEvent.setup();

    render(<Harness onSubmit={vi.fn()} defaultContent="<p>draft</p>" />);
    await screen.findByText('draft');

    await user.click(screen.getByRole('button', { name: 'reset' }));

    expect(await screen.findByText('reset text')).toBeInTheDocument();
  });

  it('submits an empty editor as empty markup', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();

    render(<Harness onSubmit={onSubmit} />);

    await user.click(screen.getByRole('button', { name: 'save' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(getEditable().textContent).toBe('');
  });
});
