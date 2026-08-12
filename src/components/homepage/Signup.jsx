/* eslint-disable react/prop-types */
import React, { useState } from "react";
import useAuthFormSubmit from "../../hooks/useAuthFormSubmit";
import useGoogleAuthLogin from "../../hooks/useGoogleAuthLogin";
import ButtonSpinner from "../../shared/ButtonSpinner";
import FormField from "../../shared/FormField";
import GoogleAuthButton from "../../shared/GoogleAuthButton";
import {
  collectErrors,
  validateEmail,
  validatePassword,
  validateUsername,
} from "../../utils/validation";

const Signup = ({ userType, onSubmit, toggleForm }) => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});

  const { submit, isLoading } = useAuthFormSubmit({
    userType,
    endpoints: { admin: "/admin/register", student: "/user/register" },
    loadingMessage: "Processing your signup... please wait.",
    errorFallback: "Signup failed. Please try again.",
    studentRedirect: "/",
    onSubmit,
  });

  const { handleLoginWithGoogle, googleLoginLoading } = useGoogleAuthLogin({
    userType,
    onSubmit,
    studentRedirect: "/student",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    // Clear specific error on input change
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = collectErrors({
      username: validateUsername(formData.username),
      email: validateEmail(formData.email),
      password: validatePassword(formData.password, { minLength: 6 }),
    });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    await submit(formData);
  };

  return (
    <div className="flex items-center justify-center w-full">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md"
      >
        <FormField
          label="Username"
          name="username"
          value={formData.username}
          onChange={handleChange}
          placeholder="Enter username"
          error={errors.username}
        />

        <FormField
          label="Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter your email"
          error={errors.email}
        />

        <FormField
          label="Password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Enter your password"
          error={errors.password}
        />

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition"
          disabled={isLoading || googleLoginLoading}
        >
          {isLoading ? <ButtonSpinner /> : "Sign Up"}
        </button>

        <GoogleAuthButton
          label="Sign Up with Google"
          onClick={handleLoginWithGoogle}
          isLoading={googleLoginLoading}
          disabled={isLoading || googleLoginLoading}
        />

        {/* Switch to Login */}
        <p className="text-sm text-center text-gray-600 mt-4">
          Already have an account?{" "}
          <span
            onClick={() => toggleForm()}
            className="text-blue-500 hover:underline cursor-pointer"
          >
            Log In
          </span>
        </p>
      </form>
    </div>
  );
};

export default Signup;
