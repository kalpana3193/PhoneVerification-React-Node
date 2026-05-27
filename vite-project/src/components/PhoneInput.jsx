import React, { useEffect, useState } from "react";

const PhoneInput = ({ onNext, setPhone, phone, error, setError, loading }) => {
  const [countries, setCountries] = useState([]);
  const [selectedCode, setSelectedCode] = useState("+91");

  // fetch countries
  const getCountryCode = async () => {
    try {
      const res = await fetch(
        "https://restcountries.com/v3.1/all?fields=name,cca2,idd"
      );

      const data = await res.json();

      const formatted = data
        .map((c) => {
          const code = c.idd?.root + (c.idd?.suffixes?.[0] || "");

          return {
            name: c.name.common,
            cca2: c.cca2,
            code,
          };
        })
        .filter((c) => c.code && c.code !== "undefined");

      setCountries(formatted);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    getCountryCode();
  }, []);

  // CLEAN INPUT
  const handleChange = (e) => {
    let value = e.target.value.replace(/\D/g, "");

    if (value.length > 15) {
      setError("Phone number too long");
      return;
    }

    setError("");
    setPhone(value);
  };

  // VALIDATION
  const validatePhone = (code, number) => {
    if (code === "+91") {
      if (number.length !== 10) return false;
      if (!/^[6-9]/.test(number)) return false;
      if (/^(\d)\1{9}$/.test(number)) return false;
      return true;
    }

    if (number.length < 8 || number.length > 15) return false;
    if (/^(\d)\1+$/.test(number)) return false;

    return true;
  };

  // SUBMIT
  const handleSubmit = () => {
    const fullNumber = selectedCode + phone;

    if (!validatePhone(selectedCode, phone)) {
      setError("Enter valid phone number");
      return;
    }

    onNext(fullNumber);
  };

  const isValid = validatePhone(selectedCode, phone);

  return (
    <div className="w-full max-w-md mx-auto">

      {/* Title */}
      <h2 className="text-2xl font-bold text-center mb-6">
        Phone Verification
      </h2>

      {/* Input Row */}
      <div className="flex gap-2">

        {/* Country Code */}
        <select
          className="border rounded-lg p-2 w-[130px] bg-white"
          value={selectedCode}
          onChange={(e) => setSelectedCode(e.target.value)}
        >
          <option value="+91">IN (+91)</option>
          <option value="+1">US (+1)</option>
          <option value="+44">UK (+44)</option>
          <option value="+971">UAE (+971)</option>
          <option value="+61">AU (+61)</option>

          {countries.slice(0, 10).map((c) => (
            <option key={c.cca2} value={c.code}>
              {c.cca2} ({c.code})
            </option>
          ))}
        </select>

        {/* Phone Input */}
        <input
          type="tel"
          placeholder="Enter phone number"
          value={phone}
          onChange={handleChange}
          className="flex-1 border rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Error */}
      {error && (
        <p className="text-red-500 text-sm mt-2">
          {error}
        </p>
      )}

      {/* Button */}
      <button
        onClick={handleSubmit}
        disabled={!isValid || loading}
        className={`w-full mt-5 py-2 rounded-lg font-semibold transition
          ${isValid && !loading
            ? "bg-blue-600 hover:bg-blue-700 text-white"
            : "bg-gray-300 cursor-not-allowed"
          }`}
      >
        {loading ? "Sending OTP..." : "Send OTP"}
      </button>

    </div>
  );
};

export default PhoneInput;