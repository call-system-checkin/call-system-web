import { useEffect, useState } from "react";
import axiosInstance from "@/libs/axios";

export function useCallInfoConfirmationCode(callId: string | null) {
    const [codeConfirmed, setCodeConfirmed] = useState<string | null>(null);

    useEffect(() => {
        if (callId) {
            axiosInstance.get(`/online-checkin/call-info/${callId}`, {
                headers: {
                    "X-API-KEY": "your_default_device_api_key"
                }
            })
            .then(res => {
                const data = res.data as { success?: boolean; code_confirmed?: string };
                if (data.success && data.code_confirmed) {
                    console.log("[EXTERNAL DATA]", data);
                    setCodeConfirmed(data.code_confirmed);
                }
            })
            .catch((e) => {
                console.log("[GETTING EXTERNAL DATA ERROR]", e);
            });
        }
        console.log("[CALL ID]", callId);
    }, [callId]);

    return codeConfirmed;
}
