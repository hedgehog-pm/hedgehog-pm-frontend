import React, { useRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import PanelResizer from 'ui/molecules/panel-resizer/PanelResizer';
import usePanelResize from 'ui/molecules/panel-resizer/usePanelResize';

type THarnessProps = {
  panelWidth: number;
  fillWidth: number;
};

function Harness(props: THarnessProps) {
  const { panelWidth, fillWidth } = props;

  const panelRef = useRef({ offsetWidth: panelWidth } as HTMLElement);
  const fillRef = useRef({ offsetWidth: fillWidth } as HTMLElement);
  const { width, resizerProps } = usePanelResize({
    panelRef, fillRef, minWidth: 400, fillMinWidth: 400,
  });

  return (
    <>
      <PanelResizer label="Resize panel" {...resizerProps} />
      <output>{width ?? 'auto'}</output>
    </>
  );
}

describe('PanelResizer', () => {
  it('widens the panel with the left arrow and narrows it with the right one', async () => {
    const user = userEvent.setup();
    render(<Harness panelWidth={500} fillWidth={1000} />);

    screen.getByRole('separator', { name: 'Resize panel' }).focus();
    await user.keyboard('{ArrowLeft}');

    expect(screen.getByRole('status')).toHaveTextContent('516');

    await user.keyboard('{ArrowRight}{ArrowRight}');

    expect(screen.getByRole('status')).toHaveTextContent('484');
  });

  it('keeps the panel at its minimum width', async () => {
    const user = userEvent.setup();
    render(<Harness panelWidth={405} fillWidth={1000} />);

    screen.getByRole('separator').focus();
    await user.keyboard('{ArrowRight}');

    expect(screen.getByRole('status')).toHaveTextContent('400');
  });

  it('stops widening once the neighbour reaches its minimum width', async () => {
    const user = userEvent.setup();
    render(<Harness panelWidth={500} fillWidth={410} />);

    screen.getByRole('separator').focus();
    await user.keyboard('{ArrowLeft}');

    expect(screen.getByRole('status')).toHaveTextContent('510');
  });

  it('returns to the automatic width on double click', async () => {
    const user = userEvent.setup();
    render(<Harness panelWidth={500} fillWidth={1000} />);

    const resizer = screen.getByRole('separator');
    resizer.focus();
    await user.keyboard('{ArrowLeft}');
    fireEvent.doubleClick(resizer);

    expect(screen.getByRole('status')).toHaveTextContent('auto');
  });
});
