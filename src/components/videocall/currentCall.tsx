import { FaMicrophone, FaVideo, FaPhoneSlash } from "react-icons/fa";

export default function OngoingCall() {
    return (
        <div className="w-full h-80 bg-gray-50 flex items-center justify-center">
            <div className="w-full h-full bg-white rounded shadow-xl px-4 py-2">
                <div className="flex flex-col justify-between h-full">
                    <div className="border-b px-2 py-1 h-12 flex items-center justify-center text-center bg-blue-500 text-xl font-semibold text-white">
                        <h1>CURRENCT CALL</h1>
                    </div>
                    <div className="flex justify-center items-end gap-4 py-4">
                        <button className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white text-lg hover:bg-blue-600 focus:outline-none" title="Mute/Unmute Microphone">
                            <FaMicrophone />
                        </button>
                        <button className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white text-lg hover:bg-blue-600 focus:outline-none" title="Toggle Camera">
                            <FaVideo />
                        </button>
                        <button className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center text-white text-lg hover:bg-red-600 focus:outline-none" title="End Call">
                            <FaPhoneSlash />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}