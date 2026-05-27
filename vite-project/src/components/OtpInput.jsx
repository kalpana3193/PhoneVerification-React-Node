import { memo, useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const OtpInput = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const phone = location.state?.phone || "";

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");

  const inputsRef = useRef([]);

  // HANDLE INPUT CHANGE
  const handleChange = (value, index) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    setError("");

    // auto move next
    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  // BACKSPACE HANDLING
  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  // PASTE HANDLING (FIXED)
  const handlePaste = (e) => {
    const paste = e.clipboardData.getData("text").slice(0, 6);

    if (!/^\d+$/.test(paste)) return;

    const newOtp = paste.split("").slice(0, 6);
    const filled = [...otp];

    newOtp.forEach((digit, i) => {
      filled[i] = digit;
    });

    setOtp(filled);
    setError("");
  };

  // VERIFY OTP (SAFE)
  const handleVerifyOtp = async () => {
    const finalOtp = otp.join("");

    if (finalOtp.length !== 6) {
      setError("Enter full 6-digit OTP");
      return;
    }

    if (verifying) return;

    try {
      setLoading(true);
      setVerifying(true);
      setError("");

      const response = await fetch(
        "http://localhost:5000/api/auth/verify-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            phone,
            code: finalOtp,
          }),
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        navigate("/success");
      } else {
        setError(data.message || data.error || "Invalid OTP");
      }
    } catch (err) {
      setError(err.message || "Verification failed");
    } finally {
      setLoading(false);
      setVerifying(false);
    }
  };

  // AUTO VERIFY (DEBOUNCED FIX)
  useEffect(() => {
    const value = otp.join("");

    if (value.length !== 6) return;

    const timer = setTimeout(() => {
      handleVerifyOtp();
    }, 300);

    return () => clearTimeout(timer);
  }, [otp]);

  // RESEND OTP (FIXED)
  const handleResendOtp = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "http://localhost:5000/api/auth/send-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ phone }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setOtp(["", "", "", "", "", ""]);
        setError("OTP resent successfully");
      } else {
        setError(data.message || "Failed to resend OTP");
      }
    } catch (err) {
      setError("Resend failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">

      {/* TITLE */}
      <h2 className="text-2xl font-bold text-center mb-2">
        Verify OTP
      </h2>

      <p className="text-gray-600 text-center mb-6">
        Sent to <span className="font-semibold">{phone}</span>
      </p>

      {/* OTP BOXES */}
      <div className="flex justify-between gap-2 mb-4">
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(el) => (inputsRef.current[index] = el)}
            type="text"
            maxLength="1"
            value={digit}
            onChange={(e) => handleChange(e.target.value, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            onPaste={handlePaste}
            disabled={loading}
            className="w-12 h-12 text-center text-xl border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
        ))}
      </div>

      {/* ERROR */}
      {error && (
        <p className="text-center text-sm mb-3 text-red-500">
          {error}
        </p>
      )}

      {/* VERIFY BUTTON */}
      <button
        onClick={handleVerifyOtp}
        disabled={loading}
        className={`w-full py-2 rounded-lg font-semibold transition
          ${loading
            ? "bg-gray-300"
            : "bg-blue-600 hover:bg-blue-700 text-white"
          }`}
      >
        {loading ? "Verifying..." : "Verify OTP"}
      </button>

      {/* RESEND */}
      <button
        onClick={handleResendOtp}
        disabled={loading}
        className="w-full mt-3 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50"
      >
        Resend OTP
      </button>

      {/* BACK */}
      <button
        onClick={() => navigate("/")}
        className="w-full mt-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
      >
        ← Back
      </button>
    </div>
  );
};

export default memo(OtpInput);