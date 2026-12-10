import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HomePage from '../pages/HomePage';
import { apiClient } from '../services/api';

describe('HomePage component', () => {
  it('renders public blood inventory from API', async () => {
    apiClient.defaults.adapter = async (config) => ({
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
      data: {
        success: true,
        data: [
          { id: 1, bloodGroup: 'O+', unitsAvailable: 10, availabilityStatus: 'Available' },
          { id: 2, bloodGroup: 'AB-', unitsAvailable: 0, availabilityStatus: 'Out of Stock' }
        ]
      }
    });

    render(
      <MemoryRouter>
        <HomePage user={null} />
      </MemoryRouter>
    );

    expect(await screen.findByText('O+')).toBeInTheDocument();
    expect(screen.getByText('Available')).toBeInTheDocument();
    expect(screen.getByText('AB-')).toBeInTheDocument();
    expect(screen.getByText('Out of Stock')).toBeInTheDocument();
  });
});
