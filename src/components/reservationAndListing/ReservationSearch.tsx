import React, { useState } from "react";
import axiosInstance from "@/libs/axios";

interface ReservationSearchProps {
    onSearchResults?: (results: {
        reservation: any;
        listing: any;
        passports: any[];
        error: string;
    }) => void;
}

export default function ReservationSearch({ onSearchResults }: ReservationSearchProps) {
    const [codeConfirmed, setCodeConfirmed] = useState("");
    const [isSearching, setIsSearching] = useState(false);
    const [toast, setToast] = useState<{
        message: string;
        type: "success" | "error";
        show: boolean;
    }>({ message: "", type: "success", show: false });

    const showToast = (message: string, type: "success" | "error") => {
        setToast({ message, type, show: true });
        setTimeout(() => {
            setToast(prev => ({ ...prev, show: false }));
        }, 3000); // Auto-dismiss after 3 seconds
    };

    const handleSearch = async () => {
        if (!codeConfirmed.trim()) {
            showToast("Please enter a confirmation code", "error");
            return;
        }

        setIsSearching(true);

        try {
            const res = await axiosInstance.post("/online-checkin/search_reservations", 
                { code_confirmed: codeConfirmed },
                {
                    headers: {
                        "X-API-KEY": "your_default_device_api_key"
                    }
                }
            );
            const data = res.data as { status?: string; data?: any };
            
            if (data.status === "success" && data.data) {
                if (onSearchResults) {
                    onSearchResults({
                        reservation: data.data.reservation,
                        listing: data.data.listings && data.data.listings.length > 0 ? data.data.listings[0] : null,
                        passports: data.data.passports || [],
                        error: ""
                    });
                }
                showToast("Reservation found successfully!", "success");
            } else {
                const errorMessage = "Reservation not found.";
                showToast(errorMessage, "error");
                if (onSearchResults) {
                    onSearchResults({
                        reservation: null,
                        listing: null,
                        passports: [],
                        error: errorMessage
                    });
                }
            }
        } catch (err) {
            const errorMessage = "Error fetching reservation. Please try again.";
            showToast(errorMessage, "error");
            if (onSearchResults) {
                onSearchResults({
                    reservation: null,
                    listing: null,
                    passports: [],
                    error: errorMessage
                });
            }
        } finally {
            setIsSearching(false);
        }
    };

    return (
        <>
            <div className="w-full flex flex-col items-center justify-center ">
                <div className="w-full max-w-lg flex gap-3 px-6">
                    <div className="flex-1 relative">
                        <input
                            type="text"
                            placeholder="Enter confirmation code to search reservation..."
                            value={codeConfirmed}
                            onChange={e => setCodeConfirmed(e.target.value)}
                            onKeyPress={e => e.key === 'Enter' && handleSearch()}
                            className="w-full border border-gray-300 px-4 py-3 pr-12 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm"
                        />
                        <svg className="w-5 h-5 text-gray-400 absolute right-4 top-1/2 transform -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <button
                        onClick={handleSearch}
                        disabled={isSearching || !codeConfirmed.trim()}
                        className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm"
                    >
                        {isSearching ? (
                            <>
                                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Searching...
                            </>
                        ) : (
                            <>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                Search
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Toast Notification */}
            {toast.show && (
                <div className={`fixed top-4 right-4 z-50 max-w-sm w-full mx-4 transform transition-all duration-300 ease-in-out ${
                    toast.show ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
                }`}>
                    <div className={`rounded-lg shadow-lg p-4 ${
                        toast.type === 'success' 
                            ? 'bg-green-50 border border-green-200' 
                            : 'bg-red-50 border border-red-200'
                    }`}>
                        <div className="flex items-center">
                            {toast.type === 'success' ? (
                                <svg className="w-5 h-5 text-green-600 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            ) : (
                                <svg className="w-5 h-5 text-red-600 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            )}
                            <p className={`text-sm font-medium ${
                                toast.type === 'success' ? 'text-green-800' : 'text-red-800'
                            }`}>
                                {toast.message}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
