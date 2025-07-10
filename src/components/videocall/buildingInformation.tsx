import { FaMicrophone, FaVideo, FaPhoneSlash } from "react-icons/fa";

export default function BuildingInfor() {
    return (
        <div className="w-full h-80 bg-gray-50 flex items-center justify-center">
            <div className="w-full h-full bg-white rounded shadow-xl px-4 py-2">
                <div className="flex flex-col justify-centerh-full">
                    <div className="border-b px-2 py-1 h-12 flex items-center justify-center text-center bg-blue-500 text-xl font-semibold text-white">
                        <h1>BUILDING INFORMATION</h1>
                    </div>
                    <div className="flex flex-col justify-center items-start gap-3 py-4 px-2">
                        <p>Company Name:</p>
                        <p>Host Name:</p>
                        <p>Host Email:</p>    
                        <p>Building Name:</p>

                    </div>
                </div>
            </div>
        </div>
    );
}