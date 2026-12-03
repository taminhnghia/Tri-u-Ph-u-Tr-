import React from 'react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#060D1C] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#0E1A30] border border-white/10 p-6 space-y-4">
            <h2 className="text-xl font-bold text-[#F2C964]">Đã xảy ra sự cố</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Ứng dụng gặp lỗi không mong muốn. Dữ liệu cục bộ và bộ câu hỏi ngoại tuyến của bạn vẫn được bảo toàn.
            </p>
            <button
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
              className="w-full min-h-[44px] rounded-xl bg-[#E5B84B] text-[#060D1C] font-semibold text-sm hover:bg-[#F2C964] transition-colors"
            >
              Thử lại ngay
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
