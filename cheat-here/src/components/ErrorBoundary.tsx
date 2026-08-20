import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("[ErrorBoundary] Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#08080a] text-white flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md space-y-4 rounded-2xl border border-white/10 bg-[#0e0e14] p-6 shadow-2xl">
            <span className="text-4xl">⚠️</span>
            <h1 className="text-xl font-bold text-white">Something went wrong</h1>
            <p className="text-sm text-[#999999]">
              An unexpected application error occurred.
            </p>
            {this.state.error?.message && (
              <pre className="text-left text-[11px] bg-black/50 p-3 rounded-lg text-rose-300 overflow-x-auto">
                {this.state.error.message}
              </pre>
            )}
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-semibold hover:bg-emerald-500/30 transition"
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
