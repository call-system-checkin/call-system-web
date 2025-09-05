import React from 'react';

interface IdentityProps {
    passportUrl?: string;
}

export default function Identity({ passportUrl }: IdentityProps) {
    return (
        <div className="bg-white rounded-lg shadow border border-gray-100 h-full flex flex-col min-h-[500px]">
            <div className="bg-gradient-to-r bg-emerald-700 p-5 text-white rounded-t-lg">
                <h3 className="text-xl font-semibold flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Identification Document
                </h3>
            </div>

            {!passportUrl ? (
                <div className="p-6 flex-1 flex flex-col">
                    <div className="flex-1 flex items-center justify-center">
                        <div className="text-center">
                            <div className="text-gray-400 mb-4">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 mx-auto opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <p className="text-gray-500 text-xl mb-3">No document available</p>
                            <p className="text-gray-400 text-base">Guest identification document will appear here</p>
                        </div>
                    </div>
                    
                    {/* Status at bottom - always positioned at same level */}
                    <div className="bg-gray-100 p-4 rounded-lg border border-gray-200">
                        <div className="flex items-center justify-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-400 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="text-base font-medium text-gray-500">No Document</span>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="p-6 flex-1 flex flex-col">
                    <div className="flex-1 flex items-center justify-center mb-6">
                        <div className="relative group">
                            <img 
                                src={passportUrl} 
                                alt="Guest Passport"
                                className="w-full h-auto rounded-lg border-2 border-gray-200 shadow-sm transition-transform group-hover:scale-[1.02]"
                                style={{ minHeight: '300px', maxHeight: '350px', objectFit: 'contain' }}
                            />
                        </div>
                    </div>
                    
                    {/* Status at bottom - always positioned at same level */}
                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                        <div className="flex items-center justify-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="text-base font-medium text-green-700">Document Loaded</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}