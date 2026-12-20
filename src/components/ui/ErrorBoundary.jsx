import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected error' }
  }

  componentDidCatch(error) {
    if (!this.props.silent) {
      console.error('UI ErrorBoundary caught:', error)
    }
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback !== undefined) {
        return this.props.fallback
      }
      return (
        <div className="empty-state-card" role="alert">
          <div className="empty-state-icon">⚠</div>
          <h3>Something went wrong</h3>
          <p>{this.state.message || 'Please refresh the page to continue.'}</p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => window.location.reload()}
          >
            Reload A❤️B Vibe
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
