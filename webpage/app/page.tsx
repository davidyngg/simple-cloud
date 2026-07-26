"use client";

import {useState} from "react";
import LoginModalBox from "./ui/login-modal"
import SignupModalBox from "./ui/signup-modal";

export default function Home() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [signedUp, setSignedUp] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);


  return (
    <>
    {!loggedIn && loginOpen && (
      <LoginModalBox
        onClose={() => setLoginOpen(false)}
        onLogin={() => {
          setLoggedIn(true);
          setLoginOpen(false);
        }}
      />
    )}

    {!signedUp && signupOpen && (
      <SignupModalBox
        onClose={() => setSignupOpen(false)}
        onSignup={() => {
          setSignedUp(true);
          setSignupOpen(false);
        }}
      />
    )}

      {
      <div className="flex flex-col flex-1 items-center justify-center bg-[#783a3a] font-sans">
        <main className="flex flex-1 w-full max-w-3xl flex-col items-center gap-6 py-32 px-16 bg-[#783a3a] sm:items-start">
          <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
            <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
              A damn simple cloud file service.
            </h1>
            <p className="max-w-md text-lg leading-8">
              Share a file with up to 5 emails.
            </p>
          </div>
          <div className="flex items-center gap-12 font-medium">
            <button
            className="action-button"
            onClick={() => {
              if (loginOpen) {
                setLoginOpen(false)
              } else {
                setSignupOpen(false)
                setLoginOpen(true);
              }
            }}
            >
              Login
            </button>
            <button
            className="action-button"
            onClick={() => {
              if (signupOpen) {
                setSignupOpen(false)
              } else {
                setLoginOpen(false)
                setSignupOpen(true);
              }
            }}
            >
              Signup
            </button>
          </div>
        </main>
      </div>
      }
    </>
  );
}
