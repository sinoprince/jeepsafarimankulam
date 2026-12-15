export {};

declare global {
  interface RazorpayInstance {
    open: () => void;
    on: (event: string, callback: (response?: unknown) => void) => void;
  }

  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}
