import { useState } from 'react';
import { authApi, LoginOperatorRequest, RegisterOperatorRequest } from '@/api/auth';
import { parseError } from '@/utils/error-handler';

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const loginOperator = async (data: LoginOperatorRequest) => {
    setLoading(true);
    setError('');
    try {
      const response = await authApi.loginOperator(data);
      return response.data;
    } catch (err) {
      const errorMessage = parseError(err);
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const registerOperator = async (data: RegisterOperatorRequest) => {
    setLoading(true);
    setError('');
    try {
      const response = await authApi.registerOperator(data);
      return response.data;
    } catch (err) {
      const errorMessage = parseError(err);
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    loginOperator,
    registerOperator,
    clearError: () => setError(''),
  };
};
