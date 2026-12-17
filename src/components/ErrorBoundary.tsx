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
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFFBF7] text-[#2D2129] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-white border border-[#EBD8D4] p-8 text-center shadow-sm">
            <h1 className="font-display text-3xl font-semibold text-[#2D2129]">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm text-[#5C4B56] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-6 py-2.5 rounded-full bg-[#B8736A] text-white text-sm font-medium cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
