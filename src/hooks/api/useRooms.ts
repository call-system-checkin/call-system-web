import { useState, useEffect } from 'react';
import { roomsApi, CreateRoomRequest, CallHistoryItem } from '@/api/rooms';
import { parseError } from '@/utils/error-handler';

export const useRooms = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const createRoom = async (data: CreateRoomRequest) => {
    setLoading(true);
    setError('');
    try {
      const response = await roomsApi.createRoom(data);
      return response.data;
    } catch (err) {
      const errorMessage = parseError(err);
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const joinRoom = async (roomName: string, identity: string, userType: 'operator' | 'guest') => {
    setLoading(true);
    setError('');
    try {
      const response = await roomsApi.joinRoom({ roomName, identity, userType });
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
    createRoom,
    joinRoom,
    clearError: () => setError(''),
  };
};

export const useCallHistory = () => {
  const [history, setHistory] = useState<CallHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const fetchHistory = async (params?: { take?: number; skip?: number }) => {
    setLoading(true);
    setError('');
    try {
      const response = await roomsApi.getCallHistory(params);
      if (response.data.success) {
        setHistory(response.data.history);
      }
    } catch (err) {
      const errorMessage = parseError(err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return {
    history,
    loading,
    error,
    fetchHistory,
    refetch: () => fetchHistory(),
  };
};
