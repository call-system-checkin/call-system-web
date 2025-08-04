import { onMessage } from "firebase/messaging";
import { messaging } from "@/libs/firebase"; // adjust import as needed

if (messaging) {
  onMessage(messaging, (payload) => {
    if (payload.data?.type === 'CALL_BACK') {
      const { roomName, guestToken, callId } = payload.data;
      // Always show a prompt, even if guest is at /login
      setTimeout(() => {
        const accept = window.confirm("Operator is calling you. Do you want to join the video call?");
        if (accept) {
          window.location.href = `/guest/call?room=${roomName}&token=${guestToken}&callId=${callId}`;
        }
        // else do nothing or send decline info to backend
      }, 100); // slight delay to ensure UI is ready
    }
  });
}