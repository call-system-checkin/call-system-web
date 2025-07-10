import LandingPage from "@/components/landing/page";
export default async function Page() {

      // This runs on the server before render
    console.log("I got called before render the UI");   
    

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
         <LandingPage />
        </div>
    );
}