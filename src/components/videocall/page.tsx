import CallHeader from "./callHeader";
import OngoingCall from "./currentCall";
import GuestInfor from "./guestInformation";
import GuestProfile from "./guestProfile";
import GuestSign from "./guestSign";
import Identity from "./guestIdentity";
import ReservationInfor from "./reservationInformation";
import ListingInfor from "./listingInformation";
import { Building } from "lucide-react";
import BuildingInfor from "./buildingInformation";

export default function VideoCall() {
    return (
        <div className="w-screen bg-gray-50 flex items-center justify-center flex-col gap-2">
            <CallHeader />
            <div className="w-full flex h-full ">
                <div className="w-300 flex flex-col h-full gap-4 justify-center items-center">
                    <div className="flex gap-6 w-full max-w-6xl">
                        <OngoingCall />
                        <Identity />
                    </div>
                    <div className="flex w-full gap-6 max-w-6xl ">
                        <div className="flex flex-col gap-4 flex-1 h-full">
                            <div className="flex-1">
                                <GuestSign />
                            </div>
                            <div className="flex-1">
                                <GuestProfile />
                            </div>
                        </div>

                        <div className="flex-1 h-full">
                            <GuestInfor />
                        </div>
                    </div>

                </div>
                <div className="w-160 flex flex-col h-full gap-3 ">
                    <div className="flex flex-col gap-4 w-full max-w-6xl">
                        <ReservationInfor />
                        <ListingInfor />
                        <BuildingInfor />
                    </div>
                </div >
            </div>
        </div>

    )
}