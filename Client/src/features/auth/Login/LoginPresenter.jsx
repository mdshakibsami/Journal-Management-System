import { useState } from "react";
import { Link } from "react-router";

export default function LoginPresenter({ onSubmit, loading, error }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState(""); // need to implement

  const handleSubmit = (e) => {
    e.preventDefault();
    const isEmail = (value) => {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    };

    if (!isEmail(email)) {
      setUsername(email);
      setEmail("");
    }
    console.log("username", email, username);
    onSubmit({ email, username, password });
  };

  return (
    <div className="flex justify-center items-center min-h-screen">
      <form
        onSubmit={handleSubmit}
        className="card w-96 bg-base-100 shadow-xl p-6"
      >
        <h2 className="text-2xl font-semibold text-center mb-4">Login</h2>

        {error && <p className="text-error text-sm mb-2">{error}</p>}

        <input
          type="text"
          placeholder="Email or username"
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
          {loading ? "Logging in..." : "Login"}
        </button>
        <Link
          className="text-blue-500 my-2 flex justify-end"
          to={"/auth/forget-password"}
        >
          Forget password ?
        </Link>
      </form>
    </div>
  );
}
