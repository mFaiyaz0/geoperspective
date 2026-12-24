import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected interface error' };
  }

  componentDidCatch(error, info) {
    console.error('[GeoPerspective UI]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-paper px-4">
          <div className="panel w-full max-w-lg p-7">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center border border-amber/70 bg-amber/10 font-serif text-[17px] font-bold text-amber">G</div>
              <span className="font-serif text-[19px] font-bold">GeoPerspective</span>
            </div>
            <p className="eyebrow mt-6 text-crimson">Interface exception</p>
            <h1 className="mt-2 font-serif text-[28px] font-semibold leading-tight">This view could not be rendered.</h1>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">
              The intelligence desk hit an unexpected interface error. Your personas and saved scenarios are safe in MongoDB. Reload the desk to continue; if the problem persists, check the browser console for the component trace.
            </p>
            <p className="mt-3 rounded border border-line bg-paper/60 px-3 py-2 font-mono text-[10px] text-faint">{this.state.message}</p>
            <div className="mt-5 flex gap-2">
              <button type="button" onClick={() => window.location.assign('/')} className="btn btn-primary">Reload desk</button>
              <button type="button" onClick={() => this.setState({ hasError: false, message: '' })} className="btn">Try again</button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
