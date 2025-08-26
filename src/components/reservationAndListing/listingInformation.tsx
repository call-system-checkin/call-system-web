import React from "react";

type ListingProps = {
  listing?: {
    apartment_name: string;
    room_num: string | null;
    need_passport_for_japanese: number;
  } | null;
  passport_option?: string;
};

export default function ListingInfo({ listing, passport_option }: ListingProps) {
  // Function to determine the appropriate color based on passport requirements
  const getPassportInfo = () => {
    if (listing?.need_passport_for_japanese) {
      return {

                color: "text-green-600",
        bgColor: "bg-green-50",
        borderColor: "border-green-200"
      };
    } else {
      return {
        color: "text-blue-600",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200"
      };
    }
  };

  const passportInfo = getPassportInfo();

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 transition-all hover:shadow-lg h-full flex flex-col">
      <div className="bg-gradient-to-r bg-emerald-700 p-5 text-white">
        <h3 className="text-xl font-semibold flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-9 0H3m2 0h4M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          Property Details
        </h3>
      </div>
      
      {!listing ? (
        <div className="p-5 flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="text-gray-400 mb-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-9 0H3m2 0h4M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <p className="text-gray-500 text-lg mb-2">No property data available</p>
            <p className="text-gray-400 text-sm">Property details will appear here once a code is provided</p>
          </div>
        </div>
      ) : (
        <div className="p-5 flex-1">
          <div className="mb-5">
            <div className="flex items-start">
              <div className="bg-teal-100 p-3 rounded-lg mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-600 uppercase tracking-wider mb-1">Apartment Name</p>
                <p className="font-semibold text-gray-900 text-lg">{listing.apartment_name}</p>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <p className="text-xs font-medium text-gray-600 uppercase tracking-wider mb-1">Room Number</p>
              <div className="flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                <p className="font-medium text-gray-900">{listing.room_num || "Not specified"}</p>
              </div>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <p className="text-xs font-medium text-blue-600 uppercase tracking-wider mb-1">Passport Option</p>
              <div className="flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="font-medium text-gray-900 capitalize">{passport_option}</p>
              </div>
            </div>
          </div>
          
          <div className={`p-4 rounded-lg border ${passportInfo.borderColor} ${passportInfo.bgColor}`}>
            <p className="text-xs font-medium text-gray-600 uppercase tracking-wider mb-2">
              Passport Requirement for Japanese Guests
            </p>
            <div className="flex items-center">
              <span className={`text-lg font-semibold ${passportInfo.color}`}>
                {listing.need_passport_for_japanese ? "True" : "False"}
              </span>
              <span className="ml-2 text-sm text-gray-500">
                {listing.need_passport_for_japanese ? "(Passport needed)" : "(No passport needed)"}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}