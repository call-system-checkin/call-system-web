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

        const res = await fetch("http://localhost:3000/reservation/search_reservation", {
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
        <div className="w-full flex flex-col items-center justify-center py-8">
            <div className="flex gap-2 mb-4">
                <input
                    type="text"
                    placeholder="Enter confirmation code"
                    value={codeConfirmed}
                    onChange={e => setCodeConfirmed(e.target.value)}
                    className="border px-2 py-1 rounded"
                />
                <button
                    onClick={handleSearch}
                    className="bg-blue-500 text-white px-4 py-1 rounded"
                >
                    Search
                </button>
            </div>
            {error && <div className="text-red-500 mb-4">{error}</div>}
            {reservation && <ReservationInfor reservation={reservation} />}
            {listing && <ListingInfor listing={listing} passport_option={reservation.passport_option} />}
        </div>
    );
}
