import { FaMicrophone, FaVideo, FaPhoneSlash } from "react-icons/fa";

export default function ReservationInfor(){
    return (
        <div className="w-full h-80 bg-gray-50 flex items-center justify-center">
            <div className="w-full h-full bg-white rounded shadow-xl px-4 py-2">
                <div className="flex flex-col justify-between h-full">
                    <div className="border-b px-2 py-1 h-12 flex items-center justify-center text-center bg-green-900 text-xl font-semibold text-white">
                        <h1>RESERVATION INFORMATION</h1>
                    </div>
                    <div className="flex flex-col justify-center items-start gap-3 py-4 px-2">
                        <p>Confirmation Code:</p>
                        <p>Reference:</p>
                        <p>Representative Guest:</p>    
                        <p>Reservation Date:</p>
                        <p>Check-In Date:</p>
                        <p>Check-Out Date:</p>
                        <p>Nubmer of Guest:</p>

                    </div>
                </div>
            </div>
        </div>
    );
}