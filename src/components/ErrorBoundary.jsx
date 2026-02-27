import React from 'react';
import { Button } from './Button';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // You can also log the error to an error reporting service
    console.error("Uncaught error:", error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-red-50 p-6">
          <div className="bg-white p-8 rounded-2xl shadow-xl max-w-2xl w-full border border-red-100">
            <h1 className="text-2xl font-bold text-red-600 mb-4">Something went wrong</h1>
            <p className="text-gray-600 mb-6">
              The application encountered an unexpected error.
            </p>
            
            <div className="bg-gray-900 rounded-lg p-4 mb-6 overflow-auto max-h-64">
              <code className="text-red-300 font-mono text-sm block mb-2">
                {this.state.error && this.state.error.toString()}
              </code>
              <code className="text-gray-500 font-mono text-xs whitespace-pre">
                {this.state.errorInfo && this.state.errorInfo.componentStack}
              </code>
            </div>

            <div className="flex justify-end gap-4">
              <Button onClick={() => window.history.back()} variant="secondary">
                Go Back
              </Button>
              <Button onClick={this.handleReset} variant="danger">
                Reload Application
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children; 
  }
}
