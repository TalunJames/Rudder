import { Component } from 'react';
import type { ReactNode, ErrorInfo } from 'react';

interface Props {
  children: ReactNode;
  onReset: () => void;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Kiosk error:', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false });
    this.props.onReset();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="fixed inset-0 flex flex-col items-center justify-center text-center px-12"
          style={{ background: 'linear-gradient(160deg, #152440 0%, #1E3354 50%, #152440 100%)' }}
        >
          <div className="w-20 h-20 rounded-full bg-gold/15 flex items-center justify-center mb-6">
            <span className="text-4xl">⚠️</span>
          </div>
          <h1 className="font-serif text-3xl font-semibold text-white mb-3">
            Something went wrong
          </h1>
          <p className="text-white/50 text-lg mb-8 max-w-md">
            Don't worry — tap below to restart the kiosk.
          </p>
          <button
            onClick={this.handleReset}
            className="bg-gold hover:bg-gold-dark text-navy-dark font-semibold text-xl px-10 py-4
                       rounded-2xl shadow-lg active:scale-[0.98] transition-all"
          >
            Restart Kiosk
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
