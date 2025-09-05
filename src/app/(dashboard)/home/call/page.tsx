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
        <div className="min-h-screen bg-gray-50 p-6">
            {/* Search Section */}
            <div className="max-w-6xl mx-auto mb-8">
                <ReservationSearch />
            </div>

            {/* Main Content */}
            <div className="max-w-[1600px] mx-auto">
                {/* Video Call and Guest Info Row */}
                <div className="mb-8">
                    <div className="flex flex-col xl:flex-row gap-8">
                        {/* Video Call - Takes most space */}
                        <div className="flex-1">
                            <VideoCall
                                callId={callId ?? undefined}
                                roomData={roomData}
                            />
                        </div>

                        {/* Guest Identity & Profile - Much wider side panel */}
                        {passports && passports.length > 0 && (
                            <div className="xl:w-[800px] w-full">
                                <div className="flex flex-row gap-6 h-full">
                                    <div className="flex-1">
                                        <Identity passportUrl={passports[selectedGuestIdx]?.passport_url} />
                                    </div>
                                    <div className="flex-1">
                                        <GuestProfile selfiePhoto={passports[selectedGuestIdx]?.selfie_photo} />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Status Messages */}
                <div className="mb-8 space-y-4">
                    {codeConfirmed === null && (
                        <div className="max-w-4xl mx-auto bg-yellow-50 border border-yellow-200 text-yellow-700 rounded-lg p-4">
                            <div className="flex items-center">
                                <svg className="w-5 h-5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                                No reservation code was provided for this call. Reservation details cannot be displayed.
                            </div>
                        </div>
                    )}

                    {reservationError && (
                        <div className="max-w-4xl mx-auto bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
                            <div className="flex items-center">
                                <svg className="w-5 h-5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                </svg>
                                {reservationError}
                            </div>
                        </div>
                    )}
                </div>

                {/* Information Cards Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div>
                        <ReservationInfor reservation={reservation} />
                    </div>
                    <div>
                        <ListingInfor listing={listing} passport_option={reservation?.passport_option} />
                    </div>
                    <div>
                        <GuestInfor 
                            passports={passports || []} 
                            selectedGuestIdx={selectedGuestIdx} 
                            setSelectedGuestIdx={setSelectedGuestIdx} 
                        />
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