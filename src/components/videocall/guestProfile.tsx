import { FaSignature, FaUserCircle } from "react-icons/fa";

export default function GuestProfile() {
     return (
            <div className="h-80 w-full bg-gray-50 flex items-center justify-center">
                <div className="w-full h-full bg-white rounded shadow-xl px-4 py-2">
                    <div className="w-full h-full">
                        <div className="border-b h-12 flex items-center justify-center px-2 py-1 text-center bg-blue-500 text-xl font-semibold text-white">
                            <h1>GUEST PHOTO</h1>
                        </div>
                        <div className="h-74 flex flex-col items-center justify-center space-y-4">
                            <FaUserCircle className="text-6xl text-gray-400" />
                            <div className="text-gray-400 text-lg font-semibold">NO PHOTO</div>
                        </div>
                    </div>
                </div>
            </div>
        );
}