import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle } from "lucide-react";

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-primary-theme flex items-center justify-center p-4">
          <div className="bg-secondary-theme border border-red-500/20 rounded-2xl p-8 max-w-md w-full text-center">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="text-red-500 w-8 h-8" />
            </div>
            <h1 className="text-xl font-bold text-primary-theme mb-2 font-display uppercase tracking-wider">
              The Drama Was Too Much
            </h1>
            <p className="text-zinc-400 text-sm mb-6 leading-relaxed">
              Something went wrong in the LoreLab context engine. Try refreshing the page to clear the state.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-[#FF3B5C] text-white font-bold font-mono text-sm uppercase tracking-wider py-3 rounded-xl hover:bg-red-600 transition-colors"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    // @ts-ignore: Props missing from Component in current TS definition
    return this.props.children;
  }
}
