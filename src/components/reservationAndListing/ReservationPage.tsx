import React, { useEffect, useState } from "react";
import ReservationInfor from "./reservationInformation";
import ListingInfor from "./listingInformation";
import axiosInstance from "@/libs/axios";
import GuestInfor from "../guestInfor/guestInformation";

export default function ReservationPage() {
    const [reservation, setReservation] = useState<any>(null);
    const [listing, setListing] = useState<any>(null);
    const [passports, setPassports] = useState<any[]>([]);

    useEffect(() => {
        // Use axiosInstance to fetch reservation by code_confirmed
        axiosInstance.post("/online-checkin/search_reservations", {
            headers: {
                "X-API-KEY": "your_default_device_api_key"
            }
        })
            .then(res => {
                const data = res.data as {
                    status: string;
                    data: {
                        reservation: any;
                        listings: any[];
                        passports?: any[];
                    };
                };
                if (data.status === "success") {
                    setReservation(data.data.reservation);
                    if (data.data.listings && data.data.listings.length > 0) {
                        setListing(data.data.listings[0]);
                    }
                    setPassports(data.data.passports || []);
                }
            })
            .catch(err => {
                // Optionally handle error
                console.error("Failed to fetch reservation:", err);
            });
    }, []);

    if (!reservation || !listing) return <div>Loading...</div>;

    return (
        <div>
            <ReservationInfor reservation={reservation} />
            <ListingInfor listing={listing} passport_option={reservation.passport_option} />
            <GuestInfor passports={passports} />
        </div>
    );
}
