/**
 * Login Page
 * Handles user authentication with email/username and password
 */

import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Button, Input, Card, Alert } from "../../components/common";
import { ROUTES } from "../../utils/constants";
import { isValidEmail } from "../../utils/helpers";

/**
 * LoginPage Component
 */
const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading } = useAuth();

  // Form state
  const [formData, setFormData] = useState({
    emailOrUsername: "",
    password: "",
  });

  // Validation errors
  const [errors, setErrors] = useState({});

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!formData.emailOrUsername.trim()) {
      newErrors.emailOrUsername = "Email or username is required";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    // Determine if input is email or username
    const isEmail = isValidEmail(formData.emailOrUsername);
    const credentials = {
      password: formData.password,
      ...(isEmail
        ? { email: formData.emailOrUsername }
        : { username: formData.emailOrUsername }),
    };

    const result = await login(credentials);

    if (result.success) {
      // Redirect to intended destination or dashboard
      const from = location.state?.from || ROUTES.DASHBOARD;
      navigate(from, { replace: true });
    }
  };

  return (
    <Card className="shadow-lg">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Welcome Back</h1>
        <p className="text-gray-600 mt-1">
          Sign in to your account to continue
        </p>
      </div>

      {/* Show message if redirected from protected route */}
      {location.state?.from && (
        <Alert
          variant="info"
          message="Please log in to access that page."
          className="mb-4"
        />
      )}

      <form onSubmit={handleSubmit} noValidate>
        {/* Email/Username Input */}
        <Input
          label="Email or Username"
          name="emailOrUsername"
          type="text"
          value={formData.emailOrUsername}
          onChange={handleChange}
          placeholder="Enter your email or username"
          error={errors.emailOrUsername}
          required
          autoComplete="username"
          autoFocus
        />

        {/* Password Input */}
        <Input
          label="Password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Enter your password"
          error={errors.password}
          required
          autoComplete="current-password"
        />

        {/* Forgot Password Link */}
        <div className="flex justify-end mb-4">
          <Link to="#" className="text-sm text-blue-600 hover:text-blue-800">
            Forgot password?
          </Link>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          variant="primary"
          fullWidth
          isLoading={isLoading}
          className="mb-4"
        >
          Sign In
        </Button>

        {/* Register Link */}
        <p className="text-center text-sm text-gray-600">
          Don't have an account?{" "}
          <Link
            to={ROUTES.REGISTER}
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            Create one
          </Link>
        </p>
      </form>
    </Card>
  );
};

export default LoginPage;
