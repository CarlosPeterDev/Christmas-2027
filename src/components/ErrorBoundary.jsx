import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="center-note" role="alert">
        <h3>This part couldn’t load</h3>
        <p>If you’re offline, it may not have been saved yet — open it once while online and it will work offline afterwards.</p>
        <p style={{ marginTop: '1rem' }}>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>Try again</button>{' '}
          <button className="btn" onClick={this.props.onBack}>Back to home</button>
        </p>
      </div>
    );
  }
}
