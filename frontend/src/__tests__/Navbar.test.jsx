import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Navbar from '../components/Navbar';

describe('Navbar component', () => {
  it('shows Login and Sign Up when user is logged out', () => {
    render(
      <MemoryRouter>
        <Navbar user={null} onLogout={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.getByText('Sign Up')).toBeInTheDocument();
  });

  it('shows role-specific link for needed user and handles logout', async () => {
    const onLogout = vi.fn();
    render(
      <MemoryRouter>
        <Navbar user={{ name: 'Rohan', role: 'needed' }} onLogout={onLogout} />
      </MemoryRouter>
    );

    expect(screen.getByText('My Blood Requests')).toBeInTheDocument();
    expect(screen.getByText('Rohan (needed)')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Logout' }));
    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  it('shows Admin Dashboard link for admin user', () => {
    render(
      <MemoryRouter>
        <Navbar user={{ name: 'Admin', role: 'admin' }} onLogout={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
  });
});
