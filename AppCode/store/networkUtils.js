export const isNetworkError = (error) =>
  error?.message === 'Network Error' ||
  error?.message?.includes('Network');