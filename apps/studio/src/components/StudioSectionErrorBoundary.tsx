import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode; sectionName: string };
type State = { error: Error | null };

/** Catches render errors so one Studio section does not blank the whole app. */
export class StudioSectionErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(`Studio section "${this.props.sectionName}" crashed`, error, info);
  }

  componentDidUpdate(prevProps: Props): void {
    if (prevProps.children !== this.props.children && this.state.error) {
      this.setState({ error: null });
    }
  }

  render(): ReactNode {
    if (this.state.error) {
      return (
        <div className="studio-section-error panel" role="alert">
          <h3>Something went wrong in this section</h3>
          <p className="studio-lead">
            {this.props.sectionName} could not be displayed. Check the browser console for details,
            then refresh the page (Ctrl+Shift+R).
          </p>
          <pre className="studio-section-error-detail">{this.state.error.message}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}