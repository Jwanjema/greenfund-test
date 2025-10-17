import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Login from '../../pages/Login';

jest.mock('../../api/auth', () => ({
  authService: {
    login: jest.fn().mockResolvedValue({ access_token: 'fake-token' }),
  },
}));

describe('Login page', () => {
  test('renders inputs and login button', () => {
    const setIsAuthenticated = jest.fn();
    render(<Login setIsAuthenticated={setIsAuthenticated} />);
    expect(screen.getByPlaceholderText(/email/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  test('can type and submit', async () => {
    const setIsAuthenticated = jest.fn();
    render(<Login setIsAuthenticated={setIsAuthenticated} />);
    fireEvent.change(screen.getByPlaceholderText(/email/i), { target: { value: 'user@example.com' } });
    fireEvent.change(screen.getByPlaceholderText(/password/i), { target: { value: 'password' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
    await waitFor(() => expect(setIsAuthenticated).toHaveBeenCalled());
  });
});
jest.mock('react-router-dom', () => {
  const actual = jest.requireActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => jest.fn(),
    Link: ({ children, ...props }) => <a {...props}>{children}</a>,
  };
});