import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NeededDashboard from '../pages/NeededDashboard';
import { apiClient } from '../services/api';

describe('NeededDashboard component', () => {
  it('loads user requests and creates a new blood request', async () => {
    let requestsList = [];
    apiClient.defaults.adapter = async (config) => {
      if (config.method === 'post') {
        const body = JSON.parse(config.data);
        const created = { id: 1, status: 'Pending', ...body };
        requestsList = [created];
        return { status: 201, statusText: 'Created', headers: {}, config, data: { success: true, data: created } };
      }
      return { status: 200, statusText: 'OK', headers: {}, config, data: { success: true, data: requestsList } };
    };

    render(<NeededDashboard />);
    expect(await screen.findByText(/have not submitted any blood requests/i)).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Patient Name'), 'Kiran');
    await userEvent.type(screen.getByLabelText('Hospital'), 'Apollo');
    await userEvent.type(screen.getByLabelText('City'), 'Chennai');
    await userEvent.type(screen.getByLabelText('Contact Phone'), '9876543210');
    await userEvent.click(screen.getByRole('button', { name: 'Submit Request' }));

    expect(await screen.findByText('Blood request created successfully.')).toBeInTheDocument();
    expect(screen.getByText('Kiran')).toBeInTheDocument();
  });
});
