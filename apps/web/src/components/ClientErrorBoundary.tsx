import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  title: string;
  message: string;
  reloadLabel: string;
};

type State = {
  error: Error | null;
};

/** Catches render errors so a bad bundle does not leave an empty parchment screen. */
export class ClientErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("[qr-adventure] UI error", error, info.componentStack);
  }

  render(): ReactNode {
    if (this.state.error) {
      const { title, message, reloadLabel } = this.props;
      return (
        <div className="app install-app menu-screen-app">
          <main className="main install-main">
            <section className="panel status-panel">
              <h1>{title}</h1>
              <p className="room-text">{message}</p>
              <p className="error-text">{this.state.error.message}</p>
              <button
                type="button"
                className="btn primary install-continue"
                onClick={() => window.location.reload()}
              >
                {reloadLabel}
              </button>
            </section>
          </main>
        </div>
      );
    }
    return this.props.children;
  }
}