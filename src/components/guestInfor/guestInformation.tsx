import React, { useState } from "react";

interface Passport {
  id?: string;
  full_name: string;
  gender: string;
  occupation: string;
  age: number;
  phone_number: string;
  passport_no: string;
  country: string;
  address: string;
  previous_stay_location: string;
  next_stay_location: string;
}

interface GuestInfoProps {
  passports: Passport[];
  selectedGuestIdx?: number;
  setSelectedGuestIdx?: (index: number) => void;
}

const countryFlags: Record<string, string> = {
  japan: "🇯🇵", jp: "🇯🇵",
  usa: "🇺🇸", us: "🇺🇸",
  uk: "🇬🇧", gb: "🇬🇧",
  canada: "🇨🇦", ca: "🇨🇦",
  australia: "🇦🇺", au: "🇦🇺",
  germany: "🇩🇪", de: "🇩🇪",
  france: "🇫🇷", fr: "🇫🇷",
  china: "🇨🇳", cn: "🇨🇳",
  korea: "🇰🇷", kr: "🇰🇷",
  brazil: "🇧🇷", br: "🇧🇷",
  india: "🇮🇳", in: "🇮🇳"
};

const getCountryFlagEmoji = (countryCode: string) => 
  countryFlags[countryCode.toLowerCase()] || "🌎";

const ExpandIcon = ({ isExpanded }: { isExpanded: boolean }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 text-gray-500 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);

const PassportIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

export default function GuestInfo({ passports, selectedGuestIdx = 0, setSelectedGuestIdx }: GuestInfoProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    passports.length > 0 ? passports[selectedGuestIdx].id || `passport-${selectedGuestIdx}` : null
  );

  const handleSelect = (id: string, index: number) => {
    setExpandedId(id);
    if (setSelectedGuestIdx) {
      setSelectedGuestIdx(index);
    }
  };

  // Update expandedId when selectedGuestIdx changes from parent
  React.useEffect(() => {
    if (passports.length > 0) {
      const passportId = passports[selectedGuestIdx]?.id || `passport-${selectedGuestIdx}`;
      setExpandedId(passportId);
    }
  }, [selectedGuestIdx, passports]);

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 transition-all hover:shadow-lg h-full flex flex-col">
      <div className="bg-emerald-700  p-5 text-white">
        <h3 className="text-xl font-semibold flex items-center">
          <PassportIcon />
          Guest Passport Information
        </h3>
      </div>
      <div className="p-5 flex-1 overflow-hidden">
        <div className="mb-4">
          <p className="text-sm text-black mb-2">
            {passports.length} {passports.length === 1 ? 'guest' : 'guests'} registered
          </p>
          {passports.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {passports.map((passport, idx) => {
                const passportId = passport.id || `passport-${idx}`;
                return (
                  <button
                    key={passportId}
                    className={`px-3 py-1 rounded-full border text-sm font-medium transition-colors ${
                      selectedGuestIdx === idx
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-gray-100 text-gray-800 border-gray-300 hover:bg-indigo-100"
                    }`}
                    onClick={() => handleSelect(passportId, idx)}
                  >
                    {passport.full_name || `Guest ${idx + 1}`}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        {passports.length === 0 ? (
          <div className="text-center py-10 bg-gray-50 rounded-lg">
            <PassportIcon />
            <p className="text-gray-500">No passport information available</p>
            <p className="text-sm text-gray-400 mt-1">Guest passports will appear here once added</p>
          </div>
        ) : (
          passports.map((passport, idx) => {
            const passportId = passport.id || `passport-${idx}`;
            if (idx !== selectedGuestIdx) return null;
            const flag = getCountryFlagEmoji(passport.country);
            return (
              <div key={passportId} className="border border-gray-200 rounded-lg overflow-hidden transition-all duration-300">
                <div className="bg-gray-50 p-4 flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="bg-purple-100 p-2 rounded-full mr-3">
                      <UserIcon />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{passport.full_name}</h4>
                      <p className="text-sm text-gray-500">
                        {passport.gender}, {passport.age} years • {flag} {passport.country}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full mr-2">
                      {passport.passport_no}
                    </span>
                  </div>
                </div>
                <div className="p-4 bg-white flex flex-col gap-4">
                  <DetailsSection items={[
                    { label: "Gender:", value: passport.gender },
                    { label: "Age:", value: `${passport.age} years` },
                    { label: "Occupation:", value: passport.occupation },
                    { label: "Phone:", value: passport.phone_number },
                    { label: "Address:", value: passport.address, alignRight: true },
                    { label: "Passport No:", value: passport.passport_no },
                    { label: "Country:", value: `${flag} ${passport.country}` },
                    { label: "Previous Stay:", value: passport.previous_stay_location, alignRight: true },
                    { label: "Next Stay:", value: passport.next_stay_location, alignRight: true }
                  ]} />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

const DetailsSection = ({ items }: { 
//   title: string; 
  items: { label: string; value: string; alignRight?: boolean }[] 
}) => (
  <div>
    {/* <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{title}</p> */}
    <div className="mt-2 space-y-2">
      {items.map((item, index) => (
        <div key={index} className="flex justify-between">
          <span className="text-gray-600">{item.label}</span>
          <span className={`font-medium ${item.alignRight ? 'text-right' : ''}`}>{item.value}</span>
        </div>
      ))}
    </div>
  </div>
);