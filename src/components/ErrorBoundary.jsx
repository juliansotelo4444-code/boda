import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Error inesperado en la interfaz'
    };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info?.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            background: '#F6F0E8',
            textAlign: 'center'
          }}
        >
          <div
            className="card-luxury"
            style={{
              maxWidth: '460px',
              width: '100%',
              padding: '2.2rem 1.8rem'
            }}
          >
            <span className="editorial-kicker">YANET &amp; JULIÁN • 2027</span>
            <h2
              className="font-serif"
              style={{ color: 'var(--burgundy-800)', margin: '0.5rem 0 0.75rem 0' }}
            >
              Ocurrió un inconveniente temporal
            </h2>
            <p
              style={{
                fontSize: '0.88rem',
                color: 'var(--text-secondary)',
                marginBottom: '1.4rem'
              }}
            >
              Tus datos están a salvo. Podés recargar la pantalla para continuar normalmente.
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => window.location.reload()}
            >
              Recargar aplicación
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
