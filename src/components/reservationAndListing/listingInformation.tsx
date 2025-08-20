import React from "react";

type ListingProps = {
    listing: {
        apartment_name: string;
        room_num: string | null;
        need_password_for_japanese: number;
    };
};

type ReservationProps = {
    passport_option: string;
};

export default function ListingInfor({ listing, passport_option }: ListingProps & ReservationProps) {
    return (
        <div className="w-full h-80 bg-gray-50 flex items-center justify-center">
            <div className="w-full h-full bg-white rounded shadow-xl px-4 py-2">
                <div className="flex flex-col justify-between h-full">
                    <div className="border-b px-2 py-1 h-12 flex items-center justify-center text-center bg-blue-500 text-xl font-semibold text-white">
                        <h1>LISTING INFORMATION</h1>
                    </div>
                    <div className="flex flex-col justify-center items-start gap-3 py-4 px-2">
                        <p>Apartment Name: {listing.apartment_name}</p>
                        <p>Room Number: {listing.room_num ?? "N/A"}</p>
                        <p>Passport Option: {passport_option}</p>
                        <p>Need Passport For Japanese: {listing.need_password_for_japanese ? "Yes" : "No"}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}