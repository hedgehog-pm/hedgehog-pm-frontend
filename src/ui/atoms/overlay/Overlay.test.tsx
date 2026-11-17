import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import Overlay from 'ui/atoms/overlay/Overlay';

describe('Overlay', () => {
  it('shows its content over the children only while open', () => {
    const { rerender } = render(
      <Overlay open={false} content="Broken">
        <p>Diagram</p>
      </Overlay>,
    );

    expect(screen.getByText('Diagram')).toBeInTheDocument();
    expect(screen.queryByText('Broken')).not.toBeInTheDocument();

    rerender(
      <Overlay open content="Broken">
        <p>Diagram</p>
      </Overlay>,
    );

    expect(screen.getByText('Diagram')).toBeInTheDocument();
    expect(screen.getByText('Broken')).toBeInTheDocument();
  });
});
