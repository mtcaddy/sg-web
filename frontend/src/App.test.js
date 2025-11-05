import { render, screen } from '@testing-library/react';
import App from './App';

test('renders SG Web Application heading', () => {
  render(<App />);
  const headingElement = screen.getByText(/SG Web Application/i);
  expect(headingElement).toBeInTheDocument();
});

test('renders API Status section', () => {
  render(<App />);
  const statusElement = screen.getByText(/API Status/i);
  expect(statusElement).toBeInTheDocument();
});
