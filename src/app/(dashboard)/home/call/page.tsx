'use client'

import { Suspense, useMemo, useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import VideoCall from "@/components/videocall/page"
import ReservationInfor from '@/components/reservationAndListing/reservationInformation';
import ListingInfor from '@/components/reservationAndListing/listingInformation';
import { useCallInfoConfirmationCode } from "./use-call-infor-confirmation-code";
import { useSearchReservation } from "./use-search-reservation";
import { useApprovePassport } from "./use-approve-passport";
import ReservationSearch from '@/components/reservationAndListing/ReservationSearch';
import GuestInfor from '@/components/guestInfor/guestInformation';
import Identity from '@/components/guestInfor/guestIdentity';
import GuestProfile from '@/components/guestInfor/guestProfile';
import GuestSign from '@/components/guestInfor/guestSign';
import { useVideoCallFloating, markVideoCallContainer } from './handle-scroll';
import Toast from '@/app/(dashboard)/home/call/Toast';
import React from 'react';

function CallPageContent() {
    const searchParams = useSearchParams();
    const callId = searchParams?.get("callId");
    const roomName = searchParams?.get("room");
    const operatorToken = searchParams?.get("token");

    const codeConfirmed = useCallInfoConfirmationCode(callId);
    const { reservation: hookReservation, listing: hookListing, passports: hookPassports, reservationError: hookReservationError } = useSearchReservation(codeConfirmed);

    // State for manual search results
    const [searchReservation, setSearchReservation] = useState<any>(null);
    const [searchListing, setSearchListing] = useState<any>(null);
    const [searchPassports, setSearchPassports] = useState<any[]>([]);
    const [searchError, setSearchError] = useState("");

    // Use search results if available, otherwise use hook results
    const reservation = searchReservation || hookReservation;
    const listing = searchListing || hookListing;
    const passports = searchPassports.length > 0 ? searchPassports : hookPassports;
    // Only show hook reservation error if no search has been made
    const reservationError = searchReservation === null ? hookReservationError : "";

    const [selectedGuestIdx, setSelectedGuestIdx] = useState(0);
    const videoContainerRef = useRef<HTMLDivElement>(null);
    
    // Use custom hook for passport approval
    const { isApproving, approvalMessage, isApprovalSuccess, approvePassport, clearMessage } = useApprovePassport();
    
    // Get confirmation code from either search or hook
    const confirmationCode = searchReservation?.code_confirmed || hookReservation?.code_confirmed || codeConfirmed;
    
    // // Initialize floating video call functionality
    // const { isFloating } = useVideoCallFloating();

    // // Mark the video container for floating functionality
    // useEffect(() => {
    //     if (videoContainerRef.current) {
    //         markVideoCallContainer(videoContainerRef.current);
    //     }
    // }, []);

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

    // Handle search results from ReservationSearch component
    const handleSearchResults = (results: {
        reservation: any;
        listing: any;
        passports: any[];
        error: string;
    }) => {
        setSearchReservation(results.reservation);
        setSearchListing(results.listing);
        setSearchPassports(results.passports);
        // Clear search error when new search is made - let modal handle the feedback
        setSearchError("");
        // Reset selected guest when new search results come in
        setSelectedGuestIdx(0);
    };

    return (
        <div className="min-h-screen bg-gray-50 p-3">
            {/* Search Section */}
            <div className="w-full max-w-4xl mx-auto mb-3">
                <ReservationSearch onSearchResults={handleSearchResults} />
            </div>

            {/* Main Content */}
            <div className="w-full max-w-[1400px] mx-auto px-2 space-y-4">
                {/* Status Messages */}
                <div className="space-y-3">
                    {reservationError && (
                        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3">
                            <div className="flex items-center">
                                <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                </svg>
                                <span className="text-sm">{reservationError}</span>
                            </div>
                        </div>
                    )}

                    {/* Passport Approval Controls - Simplified */}
                    {/* {reservation && confirmationCode && (
                        <div className="bg-white border border-gray-200 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-lg font-semibold text-gray-900">Passport Verification</h3>
                                <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                                    reservation.passport_approved 
                                        ? 'bg-green-100 text-green-800' 
                                        : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                    {reservation.passport_approved ? 'Approved' : 'Pending'}
                                </div>
                            </div>
                            
                            <div className="flex space-x-3">
                                <button
                                    onClick={() => approvePassport(confirmationCode, true)}
                                    disabled={isApproving || reservation.passport_approved}
                                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isApproving ? 'Processing...' : 'Approve'}
                                </button>
                                
                                <button
                                    onClick={() => approvePassport(confirmationCode, false)}
                                    disabled={isApproving}
                                    className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Disapprove
                                </button>
                            </div>
                        </div>
                    )} */}
                </div>

            {/* Toast Notification */}
            {approvalMessage && (
                <Toast
                    message={approvalMessage}
                    type={isApprovalSuccess ? 'success' : 'error'}
                    onClose={clearMessage}
                />
            )}

                {/* Video Call Section - Responsive height with floating capability */}
                <div 
                    // ref={videoContainerRef}
                    className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
                >
                    <div className="h-[400px] sm:h-[500px] lg:h-[600px] xl:h-[700px]">
                        <VideoCall
                            callId={callId ?? undefined}
                            roomData={roomData}
                        />
                    </div>
                </div>

                {/* Guest Visual Information - Smaller, more compact */}
                {passports && passports.length > 0 && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                            <Identity passportUrl={passports[selectedGuestIdx]?.passport_url} />
                        </div>
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                            <GuestProfile selfiePhoto={passports[selectedGuestIdx]?.selfie_photo} />
                        </div>
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                            <GuestSign signatureUrl={reservation?.signature_url} />
                        </div>
                    </div>
                )}

                {/* Information Cards - More compact */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                        <ReservationInfor reservation={reservation} />
                    </div>
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                        <ListingInfor listing={listing} passport_option={reservation?.passport_option} />
                    </div>
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                        <GuestInfor 
                            passports={passports || []} 
                            selectedGuestIdx={selectedGuestIdx} 
                            setSelectedGuestIdx={setSelectedGuestIdx} 
                        />
                    </div>
                </div>
                {/* Passport Verification - Operator Only */}
                {reservation && confirmationCode && (
                        <div className="bg-white border border-gray-200 rounded-lg p-4">
                            <div className="flex items-center w-full justify-between mb-3">
                                <h3 className="text-lg font-semibold text-gray-900">Passport Verification</h3>
                                {/* <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                                    reservation.passport_approved 
                                        ? 'bg-green-100 text-green-800' 
                                        : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                    {reservation.passport_approved ? 'Approved' : 'Pending'}
                                </div> */}
                            </div>
                            
                            <div className="flex w-full space-x-3">
                                <button
                                    onClick={() => approvePassport(confirmationCode, true)}
                                    disabled={isApproving || reservation.passport_approved}
                                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed w-full"
                                >
                                    {isApproving ? 'Processing...' : 'Approve'}
                                </button>
                                
                                {/* <button
                                    onClick={() => approvePassport(confirmationCode, false)}
                                    disabled={isApproving}
                                    className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Disapprove
                                </button> */}
                            </div>
                        </div>
                    )}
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