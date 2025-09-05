import React from 'react';

interface PaginationProps {
  hasMoreHistory: boolean;
  hasPreviousHistory: boolean;
  currentPage: number;
  historyLoading: boolean;
  callHistoryLength: number;
  onLoadMore: () => void;
  onLoadPrevious: () => void;
}

export default function Pagination({
  hasMoreHistory,
  hasPreviousHistory,
  currentPage,
  historyLoading,
  callHistoryLength,
  onLoadMore,
  onLoadPrevious,
}: PaginationProps) {
  if (!hasMoreHistory && !hasPreviousHistory && !historyLoading) {
    return null;
  }

  return (
    <div className="border-t border-gray-200 bg-gray-50 px-8 py-6">
      <div className="flex items-center justify-between">
        {/* Previous Button */}
        <button
          onClick={onLoadPrevious}
          disabled={historyLoading || !hasPreviousHistory}
          className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
          Previous Page
        </button>

        {/* Page Info */}
        <div className="text-center">
          {historyLoading ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-2"></div>
              <span className="text-sm text-gray-600">Loading...</span>
            </div>
          ) : (
            <div className="text-sm text-gray-600">
              <div className="font-medium">Page {currentPage}</div>
              <div className="text-xs">
                Showing {callHistoryLength} calls
              </div>
            </div>
          )}
        </div>

        {/* Next Button */}
        <button
          onClick={onLoadMore}
          disabled={historyLoading || !hasMoreHistory}
          className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next Page
          <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Status Info */}
      {!historyLoading && (
        <div className="mt-3 text-center">
          <div className="text-xs text-gray-500">
            {hasPreviousHistory && <span>← Previous available</span>}
            {hasPreviousHistory && hasMoreHistory && <span className="mx-2">•</span>}
            {hasMoreHistory && <span>Next available →</span>}
            {!hasPreviousHistory && !hasMoreHistory && (
              <span>All calls loaded</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
