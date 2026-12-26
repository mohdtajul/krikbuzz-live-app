import { useState } from "react";
import { api } from "./api.js";

export default function Auth({ onLogin }) {
  const [signup, setSignup] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    try {
      onLogin(await api(`/api/auth/${signup ? "signup" : "login"}`, { body }));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2>{signup ? "Sign up" : "Log in"} to predict</h2>
      {signup && <input name="name" placeholder="Name" aria-label="Name" required />}
      <input name="email" type="email" placeholder="Email" aria-label="Email" required />
      <input name="password" type="password" placeholder="Password" aria-label="Password" minLength={6} required />
      <button>{signup ? "Sign up" : "Log in"}</button>
      <button type="button" onClick={() => setSignup(!signup)}>
        {signup ? "I have an account" : "Create account"}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}