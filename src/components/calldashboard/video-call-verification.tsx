// 'use client'

// import { useState, useEffect } from "react"
// import { Camera, Mic, MicOff, CameraOff } from "lucide-react"

// interface VideoCallVerificationProps {
//   onVerificationComplete: (hasPermissions: boolean) => void
// }

// export function VideoCallVerification({ onVerificationComplete }: VideoCallVerificationProps) {
//   const [cameraEnabled, setCameraEnabled] = useState(false)
//   const [micEnabled, setMicEnabled] = useState(false)
//   const [stream, setStream] = useState<MediaStream | null>(null)

//   useEffect(() => {
//     return () => {
//       // Cleanup stream when component unmounts
//       if (stream) {
//         stream.getTracks().forEach(track => track.stop())
//       }
//     }
//   }, [stream])

//   const requestCameraPermission = async () => {
//     try {
//       const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true })
//       setStream(mediaStream)
//       setCameraEnabled(true)
//       console.log("Camera permission granted")
//     } catch (error) {
//       console.error("Camera permission denied:", error)
//       setCameraEnabled(false)
//     }
//   }

//   const requestMicPermission = async () => {
//     try {
//       const mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true })
//       setMicEnabled(true)
//       console.log("Microphone permission granted")
//       // Stop the test stream immediately
//       mediaStream.getTracks().forEach(track => track.stop())
//     } catch (error) {
//       console.error("Microphone permission denied:", error)
//       setMicEnabled(false)
//     }
//   }

//   const handleComplete = () => {
//     onVerificationComplete(cameraEnabled && micEnabled)
//   }

//   return (
//     <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg">
//       <h3 className="text-lg font-semibold mb-4">Verify Camera & Microphone</h3>
      
//       <div className="space-y-4">
//         {/* Camera Test */}
//         <div className="flex items-center justify-between p-3 border rounded">
//           <div className="flex items-center gap-2">
//             {cameraEnabled ? <Camera className="w-5 h-5 text-green-600" /> : <CameraOff className="w-5 h-5 text-red-600" />}
//             <span>Camera</span>
//           </div>
//           <button
//             onClick={requestCameraPermission}
//             className={cameraEnabled ? "bg-green-600" : "bg-gray-600"}
//             disabled={cameraEnabled}
//           >
//             {cameraEnabled ? "Enabled" : "Test"}
//           </button>
//         </div>

//         {/* Microphone Test */}
//         <div className="flex items-center justify-between p-3 border rounded">
//           <div className="flex items-center gap-2">
//             {micEnabled ? <Mic className="w-5 h-5 text-green-600" /> : <MicOff className="w-5 h-5 text-red-600" />}
//             <span>Microphone</span>
//           </div>
//           <button
//             onClick={requestMicPermission}
//             className={micEnabled ? "bg-green-600" : "bg-gray-600"}
//             disabled={micEnabled}
//           >
//             {micEnabled ? "Enabled" : "Test"}
//           </button>
//         </div>
//       </div>

//       <div className="mt-6">
//         <button
//           onClick={handleComplete}
//           disabled={!cameraEnabled || !micEnabled}
//           className="w-full"
//         >
//           {cameraEnabled && micEnabled ? "Continue to Call" : "Please enable both camera and microphone"}
//         </button>
//       </div>
//     </div>
//   )
// }

// export default VideoCallVerification
