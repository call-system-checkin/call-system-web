import React, { useState } from "react";
import ReservationInfor from "./reservationInformation";
import ListingInfor from "./listingInformation";

export default function ReservationSearch() {
    const [codeConfirmed, setCodeConfirmed] = useState("");
    const [reservation, setReservation] = useState<any>(null);
    const [listing, setListing] = useState<any>(null);
    const [error, setError] = useState("");

    const handleSearch = async () => {
        setError("");
        setReservation(null);
        setListing(null);

        const res = await fetch("http://localhost:3000/api/online-checkin/search_reservations", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-API-KEY": "your_default_device_api_key"
            },
            body: JSON.stringify({ code_confirmed: codeConfirmed })
        });
        const data = await res.json();
        if (data.status === "success" && data.data) {
            setReservation(data.data.reservation);
            if (data.data.listings && data.data.listings.length > 0) {
                setListing(data.data.listings[0]);
            }
        } else {
            setError("Reservation not found.");
        }
    };

    return (
        <div className="w-full flex flex-col items-center justify-center py-6 bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
            <div className="w-full max-w-md flex flex-col sm:flex-row gap-3 px-6">
                <input
                    type="text"
                    placeholder="Enter confirmation code"
                    value={codeConfirmed}
                    onChange={e => setCodeConfirmed(e.target.value)}
                    className="flex-1 border border-gray-300 px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                />
                <button
                    onClick={handleSearch}
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium whitespace-nowrap"
                >
                    Search
                </button>
            </div>
            {error && (
                <div className="mt-4 max-w-md w-full mx-auto bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {error}
                </div>
            )}
            {reservation && <ReservationInfor reservation={reservation} />}
            {listing && <ListingInfor listing={listing} passport_option={reservation.passport_option} />}
        </div>
    );
}
