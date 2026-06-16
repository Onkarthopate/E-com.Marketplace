import React from 'react';
import { Box, Typography, Button, Container } from '@mui/material';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Log the error to an error reporting service
    console.error('ErrorBoundary caught an error', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <Container maxWidth="sm">
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              minHeight: '80vh',
              textAlign: 'center',
              gap: 3,
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '72px', color: '#ba1a1a' }}>
              error_outline
            </span>
            <Typography variant="h3" color="text.primary">
              Something went wrong.
            </Typography>
            <Typography variant="body1" color="text.secondary">
              An unexpected error occurred in the component tree. Don't worry, your cart and session are safe.
            </Typography>
            {this.state.error && (
              <Box
                sx={{
                  background: '#f2f4f7',
                  p: 2,
                  borderRadius: 1,
                  fontFamily: 'monospace',
                  fontSize: '13px',
                  width: '100%',
                  textAlign: 'left',
                  maxHeight: '150px',
                  overflowY: 'auto',
                  border: '1px solid #c5c6cc',
                }}
              >
                {this.state.error.toString()}
              </Box>
            )}
            <Button variant="contained" color="primary" onClick={this.handleReset} size="large">
              Go to Homepage
            </Button>
          </Box>
        </Container>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
