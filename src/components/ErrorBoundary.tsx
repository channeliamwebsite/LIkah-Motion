import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering issue occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#141311] text-[#FAF8F4] flex items-center justify-center p-8">
          <div className="max-w-lg border border-[#FAF8F4]/15 bg-[#1B1916] p-8">
            <span className="text-xs tracking-[0.22em] text-[#B59168]">LIKAH Design Studio</span>
            <h1 className="font-editorial text-3xl font-light mt-3">
              Something interrupted the tour.
            </h1>
            <p className="mt-3 text-sm text-[#DDD6CB]/80 leading-relaxed break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-6 py-3 bg-[#FAF8F4] text-[#141311] text-xs tracking-[0.16em] hover:bg-[#9E7B56] hover:text-[#FAF8F4] transition-colors"
            >
              Reload Experience
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
