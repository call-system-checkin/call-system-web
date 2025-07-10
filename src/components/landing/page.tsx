import { Divide } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="w-full h-full bg-gray-100 flex items-center justify-center">
    <div className="min-h-screen bg-gray-100  flex flex-col justify-center items-center sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900">Welcome to Call System</h1>
      <p className="mt-4 text-gray-600">Your communication platform for seamless interactions.</p>
      <div className="mt-8 flex ">
        <a href="/login" className="px-4 py-2 bg-indigo-600 text-white rounded-sm hover:bg-indigo-700">
          Login
        </a>
        <a href="/signup" className="ml-4 px-4 py-2 bg-gray-200 text-gray-800 rounded-sm hover:bg-gray-300">
          Sign Up
        </a>
      </div>
    </div>
    </div>
  )
}