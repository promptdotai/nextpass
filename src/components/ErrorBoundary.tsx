import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, Shield } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Nextpass ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    } else {
      window.location.reload();
    }
  };

  handleGoHome = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#F5F4EF] dark:bg-[#1C1B19] text-[#1A1918] dark:text-[#F0EFEA] select-none">
          <div className="w-full max-w-md p-6 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] flex flex-col items-center text-center space-y-4">
            <div className="w-14 h-14 rounded-[10px] bg-[#D97757]/15 text-[#D97757] flex items-center justify-center border border-[#D97757]/30">
              <Shield className="w-7 h-7" />
            </div>

            <div>
              <h2 className="font-serif text-lg font-bold text-[#1A1918] dark:text-[#F0EFEA]">
                {this.props.fallbackTitle || 'Nextpass Recovery Console'}
              </h2>
              <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] mt-1">
                A component rendering error was safely intercepted to protect your application state.
              </p>
            </div>

            {this.state.error && (
              <div className="w-full p-2.5 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[11px] font-mono text-rose-600 dark:text-rose-400 text-left overflow-x-auto max-h-24">
                {this.state.error.message || 'Unknown runtime error'}
              </div>
            )}

            <div className="flex items-center gap-3 w-full pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="flex-1 py-2.5 px-4 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] text-white font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reload Component</span>
              </button>

              <button
                type="button"
                onClick={this.handleGoHome}
                className="py-2.5 px-4 rounded-[8px] bg-[#F5F4EF] hover:bg-[#E0DDD5] dark:bg-[#1C1B19] dark:hover:bg-[#302E2A] text-[#1A1918] dark:text-[#F0EFEA] font-semibold text-xs flex items-center justify-center gap-1.5 border border-[#E0DDD5] dark:border-[#363430] transition-all active:scale-95"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
