import Border from "./components/Border";
import PhoneInput from "./components/PhoneInput";
import OtpInput from "./components/OtpInput";
import Success from "./components/Success";
import { useState, useEffect } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";

function App() {
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const location = useLocation();

  useEffect(() => {
    if (location.pathname === "/") {
      setPhone("");
      setError("");
    }
  }, [location.pathname]);

  const navigate = useNavigate();

  // SEND OTP
  const handleNext = async (phoneNumber) => {
    try {
      setLoading(true);
      setError("");

      const res = await fetch("http://localhost:5000/api/auth/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ phone: phoneNumber }),
      });

      const data = await res.json();

      if (data.success) {
        navigate("/otp", { state: { phone: phoneNumber } });
      } else {
        setError(data.message || data.error || "Failed to send OTP");
      }
    } catch (err) {
      console.error("Error sending OTP:", err);
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Routes>
      {/* PHONE INPUT */}
      <Route
        path="/"
        element={
          <Border>
            <PhoneInput
              phone={phone}
              setPhone={setPhone}
              error={error}
              setError={setError}
              onNext={handleNext}
              loading={loading}
            />
          </Border>
        }
      />

      {/* OTP INPUT */}
      <Route
        path="/otp"
        element={
          <Border>
            <OtpInput phone={phone} />
          </Border>
        }
      />

      {/* SUCCESS */}
      <Route
        path="/success"
        element={
          <Border>
            <Success />
          </Border>
        }
      />
    </Routes>
  );
}

export default App;