import { Component, type ErrorInfo, type ReactNode } from 'react';

type ErrorBoundaryProps = {
  children: ReactNode;
  fallback?: ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
  error: Error | null;
};

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <main className="reading-page">
          <div style={{ textAlign: 'center', padding: '48px 24px' }}>
            <h1 style={{ color: 'var(--color-gold)', marginBottom: 16 }}>星象暂时紊乱</h1>
            <p style={{ color: 'var(--color-muted)', marginBottom: 24 }}>
              {this.state.error?.message || '页面发生未知错误，请稍后再试。'}
            </p>
            <button
              className="glow-button"
              onClick={this.handleReset}
              style={{ cursor: 'pointer' }}
            >
              <span>重新尝试</span>
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
