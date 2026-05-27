import { memo } from "react";

const Border = ({ children }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      
      <div className="w-full max-w-md border-2 border-dashed border-gray-400 p-6 rounded-xl bg-white shadow-md">
        {children}
      </div>

    </div>
  );
};

export default memo(Border);