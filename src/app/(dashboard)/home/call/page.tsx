'use client'

import { Suspense, useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import VideoCall from "@/components/videocall/page"
import ReservationInfor from '@/components/reservationAndListing/reservationInformation';
import ListingInfor from '@/components/reservationAndListing/listingInformation';
import { useCallInfoConfirmationCode } from "./use-call-infor-confirmation-code";
import { useSearchReservation } from "./use-search-reservation";
import ReservationSearch from '@/components/reservationAndListing/ReservationSearch';

function CallPageContent() {
    const searchParams = useSearchParams();
    const callId = searchParams?.get("callId");
    const roomName = searchParams?.get("room");
    const operatorToken = searchParams?.get("token");

    const codeConfirmed = useCallInfoConfirmationCode(callId);
    const { reservation, listing, reservationError } = useSearchReservation(codeConfirmed);

    // Defensive checks
    if (!roomName || !operatorToken) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
                    <p className="text-gray-600">Missing room name or token. Cannot join call.</p>
                    <button
                        onClick={() => window.location.href = "/home"}
                        className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    const roomData = useMemo(() => ({
        roomName,
        operatorToken,
        guestToken: "", // leave blank for operator
    }), [roomName, operatorToken]);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
            <VideoCall
                callId={callId ?? undefined}
                roomData={roomData}
            />
            <ReservationSearch />
            {/* Show warning if code_confirmed is empty */}
            {codeConfirmed === null && (
                <div className="p-2 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded text-sm mb-2">
                    No reservation code was provided for this call. Reservation details cannot be displayed.
                </div>
            )}
            {/* Display reservation and listing info if available */}
            {reservationError && (
                <div className="p-2 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
                    {reservationError}
                </div>
            )}
            {reservation && <ReservationInfor reservation={reservation} />}
            {listing && <ListingInfor listing={listing} passport_option={reservation?.passport_option} />}
        </div>
    );
}

export default function CallPage() {

    return (
        <Suspense fallback={<div>Loading...</div>}>
            <CallPageContent />
        </Suspense>
    );
}