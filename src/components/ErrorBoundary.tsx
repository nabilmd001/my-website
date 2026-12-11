import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-slate-200 rounded-lg p-8">
            <h1 className="text-xl font-bold text-[#10233F] mb-2">Application Error</h1>
            <p className="text-sm text-slate-600 mb-4">
              Something interrupted this operation. Please reload the page or verify your permissions.
            </p>
            <pre className="text-xs font-mono bg-slate-50 border border-slate-200 rounded p-3 overflow-auto max-h-40 text-slate-700 mb-5">
              {this.state.message}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium bg-[#10233F] text-white rounded-md hover:bg-[#1a365d] transition-colors"
            >
              Reload Platform
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
