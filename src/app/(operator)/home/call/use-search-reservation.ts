import { useEffect, useState } from "react";
import axiosInstance from "@/libs/axios";

export function useSearchReservation(codeConfirmed: string | null) {
    const [reservation, setReservation] = useState<any>(null);
    const [listing, setListing] = useState<any>(null);
    const [passports, setPassports] = useState<any[]>([]);
    const [reservationError, setReservationError] = useState("");

    useEffect(() => {
        if (codeConfirmed) {
            console.log("Code confirmed:", codeConfirmed);
            axiosInstance.post("/online-checkin/search_reservations", 
                { code_confirmed: codeConfirmed },
                {
                    headers: {
                        "X-API-KEY": "your_default_device_api_key"
                    }
                }
            )
            .then(res => {
                const data = res.data as { status?: string; data?: any };
                if (data.status === "success" && data.data) {
                    setReservation(data.data.reservation);
                    if (data.data.listings && data.data.listings.length > 0) {
                        setListing(data.data.listings[0]);
                    }
                    setPassports(data.data.passports || []);
                } else {
                    setReservationError("Reservation not found.");
                }
            })
            .catch(() => {
                setReservationError("Error fetching reservation");
            });
        }
    }, [codeConfirmed]);

    return { reservation, listing, passports, reservationError };
}
