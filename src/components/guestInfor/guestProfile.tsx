import { FaUserCircle, FaCamera, FaUpload } from "react-icons/fa";

type GuestProfileProps = {
  selfiePhoto?: string;
  onUpload?: (file: File) => void;
  editable?: boolean;
};

export default function GuestProfile({ selfiePhoto, onUpload, editable = false }: GuestProfileProps) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onUpload) onUpload(file);
  };

  return (
    <div className="h-full w-full  from-purple-50 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg overflow-hidden flex flex-col border border-gray-200">
        <div className="bg-gradient-to-r  bg-blue-700 text-white text-center py-3 px-4 text-lg font-semibold">
          GUEST PROFILE PHOTO
        </div>
        
        <div className="flex-1 flex items-center justify-center p-6">
          {selfiePhoto ? (
            <div className="relative h-100">
              <img
                src={selfiePhoto}
                alt="Guest Selfie"
                className="w-64 h-80 object-cover  border-4 border-white shadow-xl"
              />
              {editable && (
                <label className="absolute bottom-4 right-4 bg-purple-600 text-white p-2 cursor-pointer shadow-lg hover:bg-purple-700 transition-colors">
                  <FaCamera className="text-sm" />
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </label>
              )}
            </div>
          ) : (
            <div className="text-center">
              <div className="flex flex-col items-center text-gray-500 mb-6">
                <FaUserCircle className="text-6xl mb-3 opacity-75" />
                <div className="text-lg font-semibold">No profile photo</div>
                <p className="text-sm text-gray-400 mt-1">Upload a clear guest photo</p>
              </div>
              
              {editable && (
                <label className="inline-flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-purple-700 transition-colors shadow-md">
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