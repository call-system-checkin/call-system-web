import React from "react";

type ReservationProps = {
    reservation: {
        code_confirmed: string;
        reference: string;
        guest_name: string;
        reservation_date: string;
        check_in_date: string;
        check_out_date: string;
        number_of_guest: number;
    };
};

export default function ReservationInfor({ reservation }: ReservationProps) {
    return (
        <div className="w-full h-80 bg-gray-50 flex items-center justify-center">
            <div className="w-full h-full bg-white rounded shadow-xl px-4 py-2">
                <div className="flex flex-col justify-between h-full">
                    <div className="border-b px-2 py-1 h-12 flex items-center justify-center text-center bg-green-900 text-xl font-semibold text-white">
                        <h1>RESERVATION INFORMATION</h1>
                    </div>
                    <div className="flex flex-col justify-center items-start gap-3 py-4 px-2">
                        <p>Confirmation Code: {reservation.code_confirmed}</p>
                        <p>Reference: {reservation.reference}</p>
                        <p>Representative Guest: {reservation.guest_name}</p>
                        <p>Reservation Date: {reservation.reservation_date}</p>
                        <p>Check-In Date: {reservation.check_in_date}</p>
                        <p>Check-Out Date: {reservation.check_out_date}</p>
                        <p>Number of Guest: {reservation.number_of_guest}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}