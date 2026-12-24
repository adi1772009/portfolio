import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('3D scene fallback activated:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div
            aria-hidden="true"
            className="fixed inset-0 z-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(60% 50% at 62% 46%, rgba(217,119,69,0.12) 0%, rgba(17,17,20,0.6) 44%, rgba(9,9,11,1) 80%)',
            }}
          />
        )
      )
    }
    return this.props.children
  }
}
