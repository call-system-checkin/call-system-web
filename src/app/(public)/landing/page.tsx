import Navigation from "@/components/common/navigation";
import LandingPage from "@/components/landing/page";
export default async function Page() {

      // This runs on the server before render
    console.log("I got called before render the UI");   
    

    return (
        <div className="w-full h-full flex flex-col">
        {/* <Navigation /> */}
        <LandingPage />
        </div>
    );
}