import { useState } from "react";
import { useNavigate } from "react-router";

export default function RegisterPresenter({
  onSubmitRegister,
  loading,
  error,
  showVerify,
}) {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitRegister({ name, username, email, password });
  };

  return (
    <div>
      {showVerify ? (
        <>
          <div className="flex items-center justify-center h-screen bg-gray-100">
            <div className="bg-white p-8 rounded-lg shadow-md text-center max-w-md">
              <h2 className="text-lg font-semibold mb-6 text-gray-800">
                ✅ A notification has been sent to your email. <br />
                Please check your inbox and verify your account.
              </h2>
              <button
                onClick={() => navigate("/")}
                className="bg-blue-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-600 transition-colors"
              >
                Go to Home
              </button>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="flex justify-center items-center min-h-screen">
            <form
              onSubmit={handleSubmit}
              className="card w-96 bg-base-100 shadow-xl p-6"
            >
              <h2 className="text-2xl font-semibold text-center mb-4">
                Register
              </h2>

              {error && <p className="text-error text-sm mb-2">{error}</p>}

              <input
                type="text"
                placeholder="Full Name"
                className="input input-bordered w-full mb-3"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="username"
                className="input input-bordered w-full mb-3"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
              <input
                type="email"
                placeholder="Email"
                className="input input-bordered w-full mb-3"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Password"
                className="input input-bordered w-full mb-4"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button className="btn btn-primary w-full" disabled={loading}>
                {loading ? "Registering..." : "Register"}
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
