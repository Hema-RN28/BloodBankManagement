import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';
import { apiClient } from '../services/api';

describe('LoginPage component', () => {
  it('submits credentials and invokes onAuthSuccess on 200', async () => {
    const onAuthSuccess = vi.fn();
    apiClient.defaults.adapter = async (config) => ({
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
      data: {
        success: true,
        token: 'token-abc',
        user: { id: '1', name: 'Admin', email: 'admin@bloodbank.com', role: 'admin' }
      }
    });

    render(
      <MemoryRouter>
        <LoginPage onAuthSuccess={onAuthSuccess} />
      </MemoryRouter>
    );

    await userEvent.type(screen.getByLabelText('Email'), 'admin@bloodbank.com');
    await userEvent.type(screen.getByLabelText('Password'), 'Admin@12345');
    await userEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(onAuthSuccess).toHaveBeenCalledWith(
      'token-abc',
      expect.objectContaining({ role: 'admin' })
    );
  });

  it('displays error message on invalid login', async () => {
    apiClient.defaults.adapter = async (config) => {
      const response = {
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config,
        data: { success: false, message: 'Invalid email or password' }
      };
      throw Object.assign(new Error('Request failed with status code 401'), { response });
    };

    render(
      <MemoryRouter>
        <LoginPage onAuthSuccess={vi.fn()} />
      </MemoryRouter>
    );

    await userEvent.type(screen.getByLabelText('Email'), 'bad@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'wrongpass');
    await userEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument();
  });
});
