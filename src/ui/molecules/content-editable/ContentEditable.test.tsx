import React from 'react';
import {
  describe, expect, it, vi,
} from 'vitest';
import { fireEvent, render } from '@testing-library/react';

import ContentEditable, { ContentEditableEvent } from './ContentEditable';

const typeInto = (element: HTMLElement, text: string) => {
  element.textContent = text;
  fireEvent.input(element);
};

describe('a plain text content editable', () => {
  it('shows markup-like text as it is written', () => {
    const { container } = render(<ContentEditable html="<<entity>> & List<T>" plainText />);

    expect(container.firstElementChild?.textContent).toBe('<<entity>> & List<T>');
  });

  it('reports the typed text, not its escaped markup', () => {
    const values: string[] = [];
    const onChange = vi.fn((e: ContentEditableEvent) => { values.push(e.target.value); });
    const { container } = render(<ContentEditable html="" plainText onChange={onChange} />);

    typeInto(container.firstElementChild as HTMLElement, '<<entity>> &');

    expect(values).toEqual(['<<entity>> &']);
  });
});

describe('a rich content editable', () => {
  it('renders its html as markup', () => {
    const { container } = render(<ContentEditable html="<b>bold</b>" />);

    expect(container.querySelector('b')?.textContent).toBe('bold');
  });
});

describe('an editable opened by double click', () => {
  it('keeps a selected word selected when it re-renders', () => {
    const { container, rerender } = render(
      <ContentEditable html="one two three" plainText editOnDoubleClick />,
    );
    const element = container.firstElementChild as HTMLElement;

    fireEvent.doubleClick(element);
    const range = document.createRange();
    range.setStart(element.firstChild as Text, 4);
    range.setEnd(element.firstChild as Text, 7);
    window.getSelection()?.removeAllRanges();
    window.getSelection()?.addRange(range);

    rerender(<ContentEditable html="one two three" plainText editOnDoubleClick className="focused" />);

    expect(window.getSelection()?.toString()).toBe('two');
  });
});
