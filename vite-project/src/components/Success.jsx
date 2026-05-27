import { memo, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Success = () => {
  const navigate = useNavigate();

  // Clear any stored session / state on success page load
  useEffect(() => {
    // optional cleanup if you later use storage
    // localStorage.removeItem("phone");
    // sessionStorage.clear();
  }, []);

  const handleRestart = () => {
    // full reset navigation
    navigate("/", { replace: true });
  };

  return (
    <div className="w-full text-center">

      {/* Success Icon */}
      <div className="mb-6">
        <div className="text-6xl animate-bounce">✅</div>
      </div>

      {/* Title */}
      <h2 className="text-3xl font-bold mb-2">
        Verification Successful!
      </h2>

      {/* Message */}
      <p className="text-gray-600 mb-8">
        Your phone number has been verified successfully.
      </p>

      {/* Button */}
      <button
        onClick={handleRestart}
        className="w-full py-2 rounded-lg font-semibold bg-blue-600 hover:bg-blue-700 text-white transition"
      >
        Verify Another Phone
      </button>
    </div>
  );
};

export default memo(Success);