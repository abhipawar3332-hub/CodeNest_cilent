/* eslint-disable react/prop-types */
import React, { useState } from "react";
import useAuthFormSubmit from "../../hooks/useAuthFormSubmit";
import useGoogleAuthLogin from "../../hooks/useGoogleAuthLogin";
import ButtonSpinner from "../../shared/ButtonSpinner";
import FormField from "../../shared/FormField";
import GoogleAuthButton from "../../shared/GoogleAuthButton";
import { collectErrors, validateEmail, validatePassword } from "../../utils/validation";

const Login = ({ userType, onSubmit, toggleForm }) => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});

  const { submit, isLoading } = useAuthFormSubmit({
    userType,
    endpoints: { admin: "/admin/login", student: "/user/login" },
    loadingMessage: "Processing your login... please wait.",
    errorFallback: "Login failed. Please try again.",
    studentRedirect: "/student",
    onSubmit,
  });

  const { handleLoginWithGoogle, googleLoginLoading } = useGoogleAuthLogin({
    userType,
    onSubmit,
    studentRedirect: "/",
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
      email: validateEmail(formData.email),
      password: validatePassword(formData.password),
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    await submit(formData);
  };

  return (
    <div className="flex items-center justify-center w-full">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md"
      >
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
          autoComplete="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Enter your password"
          error={errors.password}
        />

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition"
          disabled={googleLoginLoading || isLoading}
        >
          {isLoading ? <ButtonSpinner /> : "Login"}
        </button>

        <GoogleAuthButton
          label="Login with Google"
          onClick={handleLoginWithGoogle}
          isLoading={googleLoginLoading}
          disabled={googleLoginLoading || isLoading}
        />

        {/* Switch to Signup */}
        <p className="text-sm text-center text-gray-600 mt-4">
          Don’t have an account?{" "}
          <span
            onClick={() => toggleForm()}
            className="text-blue-600 cursor-pointer hover:underline"
          >
            Sign up
          </span>
        </p>
      </form>
    </div>
  );
};

export default Login;
