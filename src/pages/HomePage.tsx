import { useState } from "react";
import { auth } from "../auth/firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import jobHero from "../assets/job-hero.png";
import { useNavigate } from "react-router-dom";
import "../styles/HomePage.css";

export default function HomePage() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const resetFields = () => {
    setName("");
    setEmail("");
    setPassword("");
  };

  const handleAuth = async () => {
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );
        await updateProfile(userCredential.user, { displayName: name });
      }
      navigate("/dashboard"); // ✅ Changed from "/setup" to "/dashboard"
    } catch (error: any) {
      alert((error as any).message);
    }
  };

  return (
    <div className="container-home">
      <div className="left-panel">
        <h1>🚀 Welcome Job Seekers</h1>
        <img src={jobHero} alt="Job Hunt Illustration" className="hero-image" />
        <p>
          I created this job tracker application to help out job seekers like
          me. Hope it helps!
        </p>
        <p
          style={{
            fontStyle: "italic",
            marginTop: "0.5rem",
            maxWidth: "300px",
          }}
        >
          "Track your journey. Land your dream job."
        </p>
      </div>

      <div className="right-panel">
        <div className="login-box">
          <h4 className="mb-4 text-center">
            {isLogin ? "Sign In" : "Create Account"}
          </h4>

          {!isLogin && (
            <input
              type="text"
              className="form-control mb-2"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}

          <input
            type="email"
            className="form-control mb-2"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            className="form-control mb-3"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button className="btn" onClick={handleAuth}>
            {isLogin ? "Login" : "Sign Up"}
          </button>

          <div className="text-center mt-3">
            {isLogin ? (
              <>
                <span>Don’t have an account? </span>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setIsLogin(false);
                    resetFields();
                  }}
                >
                  Sign Up
                </a>
              </>
            ) : (
              <>
                <span>Already have an account? </span>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setIsLogin(true);
                    resetFields();
                  }}
                >
                  Log In
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
