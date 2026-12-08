import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { GlassyIcon } from './GlassyIcon';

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
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('StudyLock ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed?.error) {
          friendlyMessage = `Cloud sync permission or configuration notice: ${parsed.error}`;
        }
      } catch {
        // Keep original message
      }

      return (
        <div className="min-h-screen bg-[#050509] flex items-center justify-center p-6 text-zinc-100">
          <div className="ios-glass-elevated max-w-md w-full rounded-3xl p-7 text-center space-y-4">
            <div className="flex justify-center">
              <GlassyIcon tone="crimson" size="lg">
                <AlertTriangle className="w-6 h-6" />
              </GlassyIcon>
            </div>
            <h2 className="text-lg font-extrabold text-white">Something went wrong</h2>
            <p className="text-xs text-zinc-400 leading-relaxed break-words">
              {friendlyMessage}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-[0_8px_24px_-6px_rgba(99,102,241,0.6)] transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reload StudyLock</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
