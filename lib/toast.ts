import { toast } from 'sonner';

export const toastSuccess = (message: string, description?: string) => {
  if (description) {
    toast.success(message, {
      description,
    });
  } else {
    toast.success(message);
  }
};

export const toastError = (message: string, description?: string) => {
  if (description) {
    toast.error(message, {
      description,
    });
  } else {
    toast.error(message);
  }
};

export const toastWarning = (message: string, description?: string) => {
  if (description) {
    toast.warning(message, {
      description,
    });
  } else {
    toast.warning(message);
  }
};

export const toastInfo = (message: string, description?: string) => {
  if (description) {
    toast.info(message, {
      description,
    });
  } else {
    toast.info(message);
  }
};

export const toastPromise = <T,>(
  promise: Promise<T>,
  {
    loading,
    success,
    error,
  }: {
    loading: string;
    success: string | ((data: T) => string);
    error: string | ((error: Error) => string);
  }
) => {
  return toast.promise(promise, {
    loading,
    success,
    error,
  });
};

export default toast;
