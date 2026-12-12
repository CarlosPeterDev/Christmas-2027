import { Component } from 'react';
import { useT } from '../lib/i18n';

function Fallback({ onBack }) {
  const { t } = useT();
  return (
    <div className="center-note" role="alert">
      <h3>{t('loadFail')}</h3>
      <p>{t('loadFailText')}</p>
      <p style={{ marginTop: '1rem' }}>
        <button className="btn btn-primary" onClick={() => window.location.reload()}>{t('tryAgain')}</button>{' '}
        <button className="btn" onClick={onBack}>{t('backHome')}</button>
      </p>
    </div>
  );
}

export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return <Fallback onBack={this.props.onBack} />;
  }
}
