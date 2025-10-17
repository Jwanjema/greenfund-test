import { render, screen } from '@testing-library/react';
import SoilScan from '../../pages/SoilScan';

jest.mock('../../api/axios', () => ({
  get: jest.fn().mockResolvedValue({ data: [] }),
  post: jest.fn().mockResolvedValue({ data: { success: true } }),
}));

jest.mock('../../components/AIChat', () => () => <div data-testid="ai-chat" />);
jest.mock('../../components/SoilScanCard', () => () => <div data-testid="soil-scan-card" />);

describe('SoilScan page', () => {
  test('renders heading and form fields', () => {
    render(<SoilScan />);
    expect(screen.getByText(/Soil Scans/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Field name/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Moisture/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/^pH$/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Submit Scan/i })).toBeInTheDocument();
  });
});