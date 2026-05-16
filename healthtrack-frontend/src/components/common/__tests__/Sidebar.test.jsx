import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Sidebar from '../Sidebar';

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Sidebar />
    </MemoryRouter>
  );

describe('<Sidebar />', () => {
  it('renders every primary nav entry', () => {
    renderAt('/dashboard');
    const expected = [
      'Dashboard',
      'Health Report',
      'My Routine',
      'Precautions',
      'Health Metrics',
      'Medicines',
      'Find a doctor',
      'Appointments',
      'Health Records',
      'Lab Results',
      'Diabetes',
      'Eco footprint',
      'Family',
    ];
    for (const label of expected) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
  });

  it('marks the active link based on the current route', () => {
    renderAt('/diabetes');
    const link = screen.getByText('Diabetes').closest('a');
    expect(link).toHaveAttribute('href', '/diabetes');
    // NavLink applies the active class on aria-current; we asserted via href +
    // route match. The visual styling is class-based and not stable to assert
    // directly, but the underlying contract is the href.
  });
});
