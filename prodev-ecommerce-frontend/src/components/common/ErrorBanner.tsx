import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorBannerProps {
  message: string;
  onRetry: () => void;
}

const ErrorBanner: React.FC<ErrorBannerProps> = ({ message, onRetry }) => {
  return (
    <div className="rounded-card border border-coral/30 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-coral/15 text-coral">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h3 className="text-title mt-4">Unable to Load Hair Catalog</h3>
      <p className="mx-auto mt-1.5 max-w-md text-[15px] text-ink/70">
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="btn-primary mt-5 gap-2"
      >
        <RefreshCw className="h-4 w-4" />
        Retry Connection
      </button>
    </div>
  );
};

export default ErrorBanner;