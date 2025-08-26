import React, { useState } from "react";

type ReservationProps = {
  reservation?: {
    code_confirmed: string;
    reference: string;
    guest_name: string;
    reservation_date: string;
    check_in_date: string;
    check_out_date: string;
    number_of_guest: number;
  } | null;
};

export default function ReservationInfo({ reservation }: ReservationProps) {
  const [isCopied, setIsCopied] = useState(false);
  
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const calculateNights = () => {
    if (!reservation) return 0;
    const checkIn = new Date(reservation.check_in_date);
    const checkOut = new Date(reservation.check_out_date);
    const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="bg-white rounded-lg shadow border border-gray-100 h-full flex flex-col">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-5 text-white rounded-t-lg">
        <h3 className="text-xl font-semibold flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Reservation Details
        </h3>
      </div>
      
      {!reservation ? (
        <div className="p-5 flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="text-gray-400 mb-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <p className="text-gray-500 text-lg mb-2">No reservation data available</p>
            <p className="text-gray-400 text-sm">Reservation details will appear here once a code is provided</p>
          </div>
        </div>
      ) : (
        <div className="p-3 space-y-2 flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-xs font-medium text-blue-600 uppercase tracking-wider mb-1">Confirmation Code</p>
              <div className="flex items-center justify-between">
                <p className="font-semibold text-gray-900 text-lg">{reservation.code_confirmed}</p>
                <button 
                  onClick={() => copyToClipboard(reservation.code_confirmed)}
                  className="text-blue-600 hover:text-blue-800 transition-colors ml-2"
                  title="Copy to clipboard"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                  </svg>
                </button>
              </div>
              {isCopied && (
                <p className="text-xs text-green-600 mt-1 animate-pulse">Copied to clipboard!</p>
              )}
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-xs font-medium text-gray-600 uppercase tracking-wider mb-1">Reference Number</p>
              <p className="font-medium text-gray-900">{reservation.reference}</p>
            </div>
          </div>
          
          <div className="my-5 border-t border-gray-200 pt-5">
            <p className="text-xs font-medium text-gray-600 uppercase tracking-wider mb-2">Guest Information</p>
            <div className="flex items-center bg-gray-50 p-4 rounded-lg">
              <div className="bg-blue-100 p-2 rounded-full mr-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <p className="font-medium text-gray-900">{reservation.guest_name}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-xs font-medium text-green-600 uppercase tracking-wider mb-1">Reservation Date</p>
              <p className="font-medium text-gray-900">{formatDate(reservation.reservation_date)}</p>
            </div>
            
            <div className="bg-purple-50 p-4 rounded-lg">
              <p className="text-xs font-medium text-purple-600 uppercase tracking-wider mb-1">Check-In</p>
              <p className="font-medium text-gray-900">{formatDate(reservation.check_in_date)}</p>
            </div>
            
            <div className="bg-pink-50 p-4 rounded-lg">
              <p className="text-xs font-medium text-pink-600 uppercase tracking-wider mb-1">Check-Out</p>
              <p className="font-medium text-gray-900">{formatDate(reservation.check_out_date)}</p>
              <p className="text-xs text-gray-500 mt-1">{calculateNights()} night stay</p>
            </div>
          </div>
          
          <div className="bg-orange-50 p-4 rounded-lg">
            <p className="text-xs font-medium text-orange-600 uppercase tracking-wider mb-1">Number of Guests</p>
            <div className="flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-orange-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <p className="font-semibold text-gray-900 text-lg">{reservation.number_of_guest} {reservation.number_of_guest === 1 ? 'Guest' : 'Guests'}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}