import React from "react";

export default function PaginationDevice({
  loading,
  devices,
  currentPage,
  hasPreviousDevices,
  hasMoreDevices,
  handlePreviousPage,
  handleNextPage
}: {
  loading: boolean,
  devices: any[],
  currentPage: number,
  hasPreviousDevices: boolean,
  hasMoreDevices: boolean,
  handlePreviousPage: () => void,
  handleNextPage: () => void
}) {
  if (!devices.length) return null;
  if (!loading && !(hasPreviousDevices || hasMoreDevices)) return null;
  return (
    <div className="border-t border-gray-200 bg-gray-50 px-6 py-4">
      <div className="flex items-center justify-between">
        <button
          onClick={handlePreviousPage}
          disabled={loading || !hasPreviousDevices}
          className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
          Previous Page
        </button>
        <div className="text-center">
          {loading ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-2"></div>
              <span className="text-sm text-gray-600">Loading...</span>
            </div>
          ) : (
            <div className="text-sm text-gray-600">
              <div className="font-medium">Page {currentPage}</div>
              <div className="text-xs">
                Showing {devices.length} devices
              </div>
            </div>
          )}
        </div>
        <button
          onClick={handleNextPage}
          disabled={loading || !hasMoreDevices}
          className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next Page
          <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
      {!loading && (
        <div className="mt-3 text-center">
          <div className="text-xs text-gray-500">
            {hasPreviousDevices && <span>← Previous available</span>}
            {hasPreviousDevices && hasMoreDevices && <span className="mx-2">•</span>}
            {hasMoreDevices && <span>Next available →</span>}
            {!hasPreviousDevices && !hasMoreDevices && (
              <span>All devices loaded</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
