import { useState } from 'react';
import axiosInstance from '@/libs/axios';

export function useApprovePassport() {
    const [isApproving, setIsApproving] = useState(false);
    const [approvalMessage, setApprovalMessage] = useState('');
    const [isApprovalSuccess, setIsApprovalSuccess] = useState<boolean | null>(null);

    const approvePassport = async (confirmationCode: string, approved: boolean) => {
        if (!confirmationCode) {
            setApprovalMessage('No confirmation code available');
            setIsApprovalSuccess(false);
            return false;
        }

        setIsApproving(true);
        setApprovalMessage('');
        setIsApprovalSuccess(null);

        try {
            const response = await axiosInstance.post('/online-checkin/approve-passport', {
                confirmation_code: confirmationCode,
                approved: approved
            }, {
                headers: {
                    'X-API-KEY': 'your_default_device_api_key'
                }
            });

            const data = response.data as { success?: boolean; message?: string };
            
            if (data.success) {
                setApprovalMessage(data.message || 'Passport status updated');
                setIsApprovalSuccess(true);
                return true;
            } else {
                setApprovalMessage(data.message || 'Failed to update passport status');
                setIsApprovalSuccess(false);
                return false;
            }
        } catch (error: any) {
            console.error('Error approving passport:', error);
            setApprovalMessage('Error updating passport status');
            setIsApprovalSuccess(false);
            return false;
        } finally {
            setIsApproving(false);
        }
    };

    const clearMessage = () => {
        setApprovalMessage('');
        setIsApprovalSuccess(null);
    };

    return {
        isApproving,
        approvalMessage,
        isApprovalSuccess,
        approvePassport,
        clearMessage
    };
}