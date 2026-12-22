import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _errorInfo: ErrorInfo) {
    // Point d'extension futur pour le suivi d'erreurs en production (ex. Sentry)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg-page)] px-4 py-16">
          <div className="max-w-md w-full bg-white border border-[var(--color-border)] rounded-[var(--radius-xl)] p-8 text-center space-y-4 shadow-[var(--shadow-card)]">
            <h1 className="font-display font-bold text-2xl text-[var(--color-brand-950)]">
              Une erreur inattendue est survenue
            </h1>
            <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
              L’affichage de cette page a été interrompu. Rechargez la page ou revenez à l’accueil pour continuer votre visite.
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <a
                href="/"
                className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium rounded-[var(--radius-md)] bg-[var(--color-brand-900)] text-white hover:bg-[var(--color-brand-800)] min-h-[44px]"
              >
                Revenir à l’accueil
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
