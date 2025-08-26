'use client'

import { Suspense, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import VideoCall from "@/components/videocall/page"
import ReservationInfor from '@/components/reservationAndListing/reservationInformation';
import ListingInfor from '@/components/reservationAndListing/listingInformation';
import { useCallInfoConfirmationCode } from "./use-call-infor-confirmation-code";
import { useSearchReservation } from "./use-search-reservation";
import ReservationSearch from '@/components/reservationAndListing/ReservationSearch';
import GuestInfor from '@/components/guestInfor/guestInformation';
import Identity from '@/components/guestInfor/guestIdentity';
import GuestProfile from '@/components/guestInfor/guestProfile';
import React from 'react';

function CallPageContent() {
    const searchParams = useSearchParams();
    const callId = searchParams?.get("callId");
    const roomName = searchParams?.get("room");
    const operatorToken = searchParams?.get("token");

    const codeConfirmed = useCallInfoConfirmationCode(callId);
    const { reservation, listing, passports, reservationError } = useSearchReservation(codeConfirmed);

    const [selectedGuestIdx, setSelectedGuestIdx] = useState(0);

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
        <div className="  flex w-full flex-col items-center justify-center">
            <ReservationSearch />
            <div className="w-full flex flex-col items-center justify-center">
                {/* <div className='w-full h-full flex flex-col items-start justify-center gap-4'> */}
                <div className="w-full flex flex-row gap-7 items-start justify-center">
                    <div className='flex-grow mt-4'>

                        <VideoCall
                            callId={callId ?? undefined}
                            roomData={roomData}
                        />
                    </div>

                    {/* Show selected guest's identity and profile */}
                    <div className='flex flex-row items-center justify-center gap-4'>
                        {passports && passports.length > 0 && (
                            <>
                                <Identity passportUrl={passports[selectedGuestIdx]?.passport_url} />
                                <GuestProfile selfiePhoto={passports[selectedGuestIdx]?.selfie_photo} />
                            </>
                        )}
                    </div>
                </div>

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
                <div className="w-full flex justify-between items-center px-8 py-4">
                    <div className="flex w-full gap-6 rounded-lg p-4">
                        <div className="flex-1 flex flex-col items-stretch">
                            <div className="h-full"><ReservationInfor reservation={reservation} /></div>
                        </div>
                        <div className="flex-1 flex flex-col items-stretch">
                            <div className="h-full"><ListingInfor listing={listing} passport_option={reservation?.passport_option} /></div>
                        </div>
                        <div className="flex-1 flex flex-col items-stretch">
                            <div className="h-full"><GuestInfor passports={passports || []} selectedGuestIdx={selectedGuestIdx} setSelectedGuestIdx={setSelectedGuestIdx} /></div>
                        </div>
                    </div>
                </div>
            </div>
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