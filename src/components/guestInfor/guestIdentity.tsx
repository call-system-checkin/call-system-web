import { FaIdCard, FaCamera, FaUpload } from "react-icons/fa";

type IdentityProps = {
  passportUrl?: string;
  onUpload?: (file: File) => void;
  editable?: boolean;
};

export default function Identity({ passportUrl, onUpload, editable = false }: IdentityProps) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onUpload) onUpload(file);
  };

  return (
    <div className="h-full w-full  from-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <div className=" bg-white rounded-xl shadow-lg overflow-hidden flex flex-col border-gray-200">
        <div className=" bg-indigo-700 text-white text-center py-3 px-4 text-lg font-semibold">
          IDENTIFICATION PASSPORT
        </div>
        
        <div className="flex-1 flex items-center justify-center p-6 relative">
          {passportUrl ? (
            <div className="relative w-full h-100">
              <img
                src={passportUrl}
                alt="Passport"
                className="w-full h-full object-contain  border-gray-200 shadow-md"
              />
              {editable && (
                <label className="absolute bottom-2 right-2 bg-blue-600 text-white  cursor-pointer shadow-lg hover:bg-blue-700 transition-colors">
                  <FaCamera className="text-sm" />
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </label>
              )}
            </div>
          ) : (
            <div className="text-center">
              <div className="flex flex-col items-center text-gray-500 mb-4">
                <FaIdCard className="text-5xl mb-3 opacity-75" />
                <div className="text-lg font-semibold">No passport photo</div>
                <p className="text-sm text-gray-400 mt-1">Upload a clear image of the passport</p>
              </div>
              
              {editable && (
                <label className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-blue-700 transition-colors shadow-md">
                  <FaUpload className="text-sm" />
                  Upload Photo
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </label>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}