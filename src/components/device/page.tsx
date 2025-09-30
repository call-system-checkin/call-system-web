"use client"

import { useEffect, useState, useMemo } from 'react'
import { useFetchDevices, Device } from './hook/fetchDevices'
import { useHandleCallBack, CallBackDeviceInfo } from './hook/handleCallBack'
import { useHandleDeleteDevice } from './hook/handleDeleteDevice'
import DeviceFilter from './filterDevice'
import DeviceHeader from './DeviceHeader'
import DeviceResultsSummary from './DeviceResultsSummary'
import DeviceTable from './DeviceTable'
import CallBackModal from './CallBackModal'
import ShowConfirmModal from './showConfirmModal'
import PaginationDevice from './paginationDevice'

export default function DevicePage() {
  const devicesPerPage = 10
  const [deviceToDelete, setDeviceToDelete] = useState<string | null>(null)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [callBackDeviceInfo, setCallBackDeviceInfo] = useState<CallBackDeviceInfo | null>(null)

  // Filter states
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('all')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [fcmFilter, setFcmFilter] = useState('all')

  // Hooks
  const {
    devices, loading, currentPage, hasMoreDevices, hasPreviousDevices, error, fetchDevices, setError
  } = useFetchDevices(devicesPerPage)
  const { handleCallBackFromDevice, handleCallBack } = useHandleCallBack(setCallBackDeviceInfo)
  const { handleDeleteDevice } = useHandleDeleteDevice(fetchDevices, currentPage, (v) => {}, setError)

  useEffect(() => {
    fetchDevices(1)
    // eslint-disable-next-line
  }, [])

  // Helper function to check if date is within time period
  const isWithinTimePeriod = (dateString: string, period: string) => {
    const deviceDate = new Date(dateString)
    const now = new Date()
    
    // Set to start of day for accurate comparison
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const startOfYesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000)
    const endOfYesterday = new Date(startOfToday.getTime() - 1) // End of yesterday (23:59:59.999)
    
    // For week calculation, use current time minus the period
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

    switch (period) {
      case 'today':
        return deviceDate >= startOfToday && deviceDate <= now
      case 'yesterday':
        return deviceDate >= startOfYesterday && deviceDate <= endOfYesterday
      case 'lastWeek':
        return deviceDate >= oneWeekAgo && deviceDate <= now
      case 'all':
      default:
        return true
    }
  }

  // Filter and sort devices
  const filteredAndSortedDevices = useMemo(() => {
    let filtered = devices.filter(device => {
      // Search by device ID
      const matchesSearch = searchTerm === '' || 
        device.deviceId.toLowerCase().includes(searchTerm.toLowerCase())

      // Filter by time period
      const matchesTimePeriod = isWithinTimePeriod(device.lastUpdated, sortBy)

      // Filter by FCM status
      const hasValidFcm = device.fcmToken && device.fcmToken !== 'no-fcm-token'
      const matchesFcmFilter = fcmFilter === 'all' || 
        (fcmFilter === 'active' && hasValidFcm) ||
        (fcmFilter === 'inactive' && !hasValidFcm)

      return matchesSearch && matchesTimePeriod && matchesFcmFilter
    })

    // Sort devices by lastUpdated only
    filtered.sort((a, b) => {
      const comparison = new Date(a.lastUpdated).getTime() - new Date(b.lastUpdated).getTime()
      return sortOrder === 'asc' ? comparison : -comparison
    })

    return filtered
  }, [devices, searchTerm, sortBy, sortOrder, fcmFilter])

  const handleDeleteClick = (deviceId: string) => {
    setDeviceToDelete(deviceId)
    setShowConfirmModal(true)
  }

  const handleConfirmDelete = async () => {
    if (deviceToDelete) {
      await handleDeleteDevice(deviceToDelete)
      setShowConfirmModal(false)
      setDeviceToDelete(null)
    }
  }

  return (
    <div className="w-full h-full bg-gray-50 p-6">
      <div className="w-full h-full">
        {/* <DeviceHeader /> */}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          </div>
        )}

        {/* Filter Component */}
        <DeviceFilter
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          sortBy={sortBy}
          setSortBy={setSortBy}
          sortOrder={sortOrder}
          setSortOrder={setSortOrder}
          fcmFilter={fcmFilter}
          setFcmFilter={setFcmFilter}
        />

        {/* Results Summary */}
        <DeviceResultsSummary
          totalDevices={devices.length}
          filteredCount={filteredAndSortedDevices.length}
          searchTerm={searchTerm}
          fcmFilter={fcmFilter}
        />

        {/* Devices Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <DeviceTable
            devices={filteredAndSortedDevices}
            loading={loading}
            onCallBack={handleCallBackFromDevice}
            onDelete={handleDeleteClick}
          />

          {/* Modals */}
          <ShowConfirmModal
            show={showConfirmModal}
            onCancel={() => setShowConfirmModal(false)}
            onDelete={handleConfirmDelete}
          />

          <CallBackModal
            callBackDeviceInfo={callBackDeviceInfo}
            onCancel={() => setCallBackDeviceInfo(null)}
            onConfirm={handleCallBack}
          />

          {/* Pagination */}
          <PaginationDevice
            loading={loading}
            devices={filteredAndSortedDevices}
            currentPage={currentPage}
            hasPreviousDevices={hasPreviousDevices}
            hasMoreDevices={hasMoreDevices}
            handlePreviousPage={() => fetchDevices(currentPage - 1)}
            handleNextPage={() => fetchDevices(currentPage + 1)}
          />
        </div>
      </div>
    </div>
  )
}
//               )}
//             </p>
//           </div>
//         )}

//         {/* Devices Table */}
//         <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
//           {loading && devices.length === 0 ? (
//             <div className="p-8 text-center">
//               <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
//               <p className="text-gray-600">Loading devices...</p>
//             </div>
//           ) : filteredAndSortedDevices.length === 0 ? (
//             <div className="p-8 text-center text-gray-500">
//               <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//               </svg>
//               <p className="text-lg font-medium text-gray-600">
//                 {devices.length === 0 ? 'No devices found' : 'No devices match your filters'}
//               </p>
//               <p className="text-sm text-gray-400 mt-2">
//                 {devices.length === 0 
//                   ? 'Registered devices will appear here' 
//                   : 'Try adjusting your search or filter criteria'
//                 }
//               </p>
//             </div>
//           ) : (
//             <div className="overflow-x-auto">
//               <table className="min-w-full">
//                 <thead>
//                   <tr className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
//                     <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">Device</th>
//                     <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">Type</th>
//                     <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">FCM Status</th>
//                     <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">Last Updated</th>
//                     <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">Actions</th>
//                   </tr>
//                 </thead>
//                 <tbody className="divide-y divide-gray-100">
//                   {filteredAndSortedDevices.map((device, index) => {
//                     const formatted = formatDate(device.lastUpdated)
//                     const hasValidFcm = device.fcmToken && device.fcmToken !== 'no-fcm-token'

//                     return (
//                       <tr key={device._id} className={`${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'} hover:bg-blue-50 transition-colors duration-150`}>
//                         <td className="px-6 py-4">
//                           <div className="flex items-center space-x-4">
//                             <div className="flex-shrink-0">
//                               <div className={`w-10 h-10 rounded-full flex items-center justify-center ${hasValidFcm ? 'bg-green-100' : 'bg-gray-100'}`}>
//                                 <svg className={`w-5 h-5 ${hasValidFcm ? 'text-green-600' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
//                                 </svg>
//                               </div>
//                             </div>
//                             <div>
//                               <div className="flex items-center space-x-2">
//                                 <span className="text-sm font-mono text-gray-900 bg-gray-100 px-2 py-1 rounded max-w-[200px] truncate" title={device.deviceId}>
//                                   {device.deviceId.length > 20 ? `${device.deviceId.substring(0, 20)}...` : device.deviceId}
//                                 </span>
//                                 <button
//                                   onClick={() => copyToClipboard(device.deviceId, 'deviceId')}
//                                   className="p-1 rounded hover:bg-gray-200 transition-colors"
//                                   title="Copy Device ID"
//                                 >
//                                   {copiedId === `deviceId-${device.deviceId}` ? (
//                                     <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
//                                     </svg>
//                                   ) : (
//                                     <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
//                                     </svg>
//                                   )}
//                                 </button>
//                               </div>
//                               <div className="text-xs text-gray-500 mt-1">
//                                 Guest ID: {device.guestId === device.deviceId ? 'Same as Device ID' : device.guestId}
//                               </div>
//                             </div>
//                           </div>
//                         </td>

//                         <td className="px-6 py-4">
//                           <span className="inline-flex items-center px-3 py-1 text-sm font-medium rounded-full bg-blue-100 text-blue-800">
//                             {device.deviceType || 'Unknown'}
//                           </span>
//                         </td>

//                         <td className="px-6 py-4">
//                           <div className="flex items-center space-x-2">
//                             <span className={`inline-flex items-center px-3 py-1 text-sm font-semibold rounded-full ${hasValidFcm
//                               ? 'bg-green-100 text-green-800 border border-green-200'
//                               : 'bg-red-100 text-red-800 border border-red-200'
//                               }`}>
//                               {hasValidFcm ? (
//                                 <>
//                                   <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
//                                     <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
//                                   </svg>
//                                   Active
//                                 </>
//                               ) : (
//                                 <>
//                                   <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
//                                     <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
//                                   </svg>
//                                   No FCM
//                                 </>
//                               )}
//                             </span>
//                             {hasValidFcm && (
//                               <button
//                                 onClick={() => copyToClipboard(device.fcmToken, 'fcmToken')}
//                                 className="p-1 rounded hover:bg-gray-200 transition-colors"
//                                 title="Copy FCM Token"
//                               >
//                                 {/* {copiedId === `fcmToken-${device.fcmToken}` ? (
//                                   <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
//                                   </svg>
//                                 ) : (
//                                   <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
//                                   </svg>
//                                 )} */}
//                               </button>
//                             )}
//                           </div>
//                         </td>

//                         <td className="px-6 py-4">
//                           <div>
//                             <div className="text-sm font-medium text-gray-900">{formatted.date}</div>
//                             <div className="text-sm text-gray-500">{formatted.time}</div>
//                             <div className="text-xs text-gray-400 mt-1">{getTimeSinceUpdate(device.lastUpdated)}</div>
//                           </div>
//                         </td>

//                         <td className="px-6 py-4">
//                           <div className="flex space-x-2">
//                             {/* Call Back Button */}
//                             {device.fcmToken && device.fcmToken !== 'no-fcm-token' ? (
//                               <button
//                                 onClick={() => handleCallBackFromDevice(device)}
//                                 className="inline-flex items-center px-3 py-2 border border-indigo-300 text-sm font-medium rounded-lg text-indigo-700 bg-indigo-50 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200"
//                               >
//                                 <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
//                                 </svg>
//                                 Call Back
//                               </button>
//                             ) : (
//                               <span className="inline-flex items-center px-3 py-2 text-sm text-gray-400 bg-gray-100 rounded-lg border border-gray-200">
//                                 <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
//                                 </svg>
//                                 No FCM
//                               </span>
//                             )}

//                             {/* Delete Button */}
//                             <button
//                               onClick={() => {
//                                 setDeviceToDelete(device.deviceId)
//                                 setShowConfirmModal(true)
//                               }}
//                               className="inline-flex items-center px-3 py-2 border border-red-300 text-sm font-medium rounded-lg text-red-700 bg-red-50 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200"
//                             >
//                               <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
//                               </svg>
//                               Delete
//                             </button>
//                           </div>
//                         </td>
//                       </tr>
//                     )
//                   })}
//                 </tbody>
//               </table>
//             </div>
//           )}


//           {showConfirmModal && (
//             <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-opacity-40 z-50">
//               <div className="bg-white rounded-lg p-6 shadow-lg max-w-sm w-full">
//                 <h2 className="text-lg font-semibold mb-4 text-center">Confirm Deletion</h2>
//                 <p className="mb-6 text-center">Are you sure you want to delete this device?</p>
//                 <div className="flex justify-center space-x-4">
//                   <button
//                     onClick={() => setShowConfirmModal(false)}
//                     className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition"
//                   >
//                     Cancel
//                   </button>
//                   <button
//                     onClick={async () => {
//                       if (deviceToDelete) {
//                         await handleDeleteDevice(deviceToDelete)
//                         setShowConfirmModal(false)
//                         setDeviceToDelete(null)
//                       }
//                     }}
//                     className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition"
//                   >
//                     Delete
//                   </button>
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* Call Back Modal - Similar to the one in call history */}
//           {callBackDeviceInfo && (
//             <div className="fixed inset-0 backdrop-blur-sm bg-white/30 flex items-center justify-center z-50">
//               <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4 transform transition-all duration-300 ease-out border border-gray-200">
//                 <div className="text-center">
//                   {/* Icon */}
//                   <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
//                     <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
//                     </svg>
//                   </div>
                  
//                   {/* Title */}
//                   <h3 className="text-2xl font-bold text-gray-900 mb-2">Call Back Device</h3>
//                   <p className="text-gray-600 mb-6">Ready to call back this device?</p>
                  
//                   {/* Device Info */}
//                   <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
//                     <div className="space-y-3">
//                       <div className="flex justify-between items-center">
//                         <span className="text-sm font-medium text-gray-600">Device ID:</span>
//                         <span className="text-sm font-mono text-gray-900 bg-white px-2 py-1 rounded border">
//                           {callBackDeviceInfo.deviceId.length > 20 ? 
//                             `${callBackDeviceInfo.deviceId.substring(0, 20)}...` : 
//                             callBackDeviceInfo.deviceId
//                           }
//                         </span>
//                       </div>
                      
//                       <div className="flex justify-between items-center">
//                         <span className="text-sm font-medium text-gray-600">Device Type:</span>
//                         <span className="text-sm text-gray-900 font-medium">
//                           {callBackDeviceInfo.deviceType || 'Unknown'}
//                         </span>
//                       </div>
                      
//                       <div className="flex justify-between items-center">
//                         <span className="text-sm font-medium text-gray-600">Status:</span>
//                         <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
//                           <div className="w-2 h-2 bg-green-400 rounded-full mr-1 animate-pulse"></div>
//                           Ready
//                         </span>
//                       </div>
//                     </div>
//                   </div>
                  
//                   {/* Action Buttons */}
//                   <div className="flex space-x-3">
//                     <button
//                       onClick={() => setCallBackDeviceInfo(null)}
//                       className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
//                     >
//                       Cancel
//                     </button>
                    
//                     <button
//                       onClick={() => handleCallBack(callBackDeviceInfo)}
//                       className="flex-1 inline-flex items-center justify-center px-4 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-200 shadow-sm hover:shadow-md"
//                     >
//                       <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
//                       </svg>
//                       Call Now
//                     </button>
//                   </div>
                  
//                   {/* Small note */}
//                   <p className="text-xs text-gray-500 mt-4">
//                     This will send a notification to the device and start a video call
//                   </p>
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* Pagination */}
//           <PaginationDevice
//             loading={loading}
//             devices={filteredAndSortedDevices}
//             currentPage={currentPage}
//             hasPreviousDevices={hasPreviousDevices}
//             hasMoreDevices={hasMoreDevices}
//             handlePreviousPage={() => fetchDevices(currentPage - 1)}
//             handleNextPage={() => fetchDevices(currentPage + 1)}
//           />
//         </div>
//       </div>

//       {/* Update Summary to use filtered devices */}
//       {/* {!loading && filteredAndSortedDevices.length > 0 && (
//         <DeviceSummary devices={filteredAndSortedDevices} />
//       )} */}
//     </div>
//   )
// }


