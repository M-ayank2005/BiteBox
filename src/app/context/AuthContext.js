'use client';
import { useRef, useContext, createContext, useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import { 
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  onAuthStateChanged,
  getIdToken // Add this import
} from 'firebase/auth';
import {startGoogle, authMessage} from "../googleLogin.mjs";
import { auth } from '../firebase';
import axios from 'axios';  // Assuming you're using Axios to make requests

const AuthContext = createContext();

export const AuthContextProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  function finishSignIn(){
    const next=new URLSearchParams(window.location.search).get('next')||''
    router.replace(/^\/(postrecipe|post\/createpost|streams\/startnewlive|view\?id=[a-f0-9]{24})$/.test(next)?next:'/')
  }
  const busy = useRef(false);
  const [googleStatus, setGoogleStatus] = useState("");
  const [googleError, setGoogleError] = useState("");
  const [canRedirect, setCanRedirect] = useState(false);
  const pendingKey = "bitebox.google.pending";

  useEffect(() => {
    let active = true;
    const ready = auth.config.authDomain === window.location.host;
    setCanRedirect(ready);
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!busy.current) setLoading(false);
    });

    function release() {
      busy.current = false;
      setLoading(false);
      setGoogleStatus("");
    }
    function resume(event) {
      if (event.persisted && busy.current) {
        try { sessionStorage.removeItem(pendingKey); } catch {}
        release();
      }
    }
    window.addEventListener("pageshow", resume);
    if (ready && location.pathname.replace(/\/$/, "") === "/LoginPage") {
      busy.current = true;
      let pending = false;
      try { pending = sessionStorage.getItem(pendingKey) === "1"; } catch {}
      if (pending) setGoogleStatus("Finishing Google sign-in…");
      getRedirectResult(auth).then(result => {
        if (!active) return;
        if (result?.user) finishSignIn();
        else if (pending) setGoogleError("Google sign-in did not finish. Try again or use email.");
      }).catch(error => {
        if (active) setGoogleError(authMessage(error));
      }).finally(() => {
        if (!active) return;
        try { sessionStorage.removeItem(pendingKey); } catch {}
        release();
      });
    }
    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener("pageshow", resume);
    };
  }, []);

  const googleSignIn = async (sameTab = false) => {
    if (busy.current || loading) return;
    busy.current = true;
    setLoading(true);
    setGoogleError("");
    setGoogleStatus("Opening Google…");
    const provider = new GoogleAuthProvider();
    try {
      const result = await startGoogle({
        sameTab,
        mobile: window.matchMedia("(pointer: coarse)").matches,
        popup: () => signInWithPopup(auth, provider),
        redirect: canRedirect ? () => {
          setGoogleStatus("Continuing in this tab…");
          try { sessionStorage.setItem(pendingKey, "1"); }
          catch { throw Object.assign(new Error(), {code:"auth/web-storage-unsupported"}); }
          return signInWithRedirect(auth, provider);
        } : null,
      });
      if (result?.user) finishSignIn();
    } catch (error) {
      try { sessionStorage.removeItem(pendingKey); } catch {}
      setGoogleError(authMessage(error));
    } finally {
      busy.current = false;
      setLoading(false);
      setGoogleStatus("");
    }
  };

  const emailSignUp = async (email, password, displayName) => {
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;


      await updateProfile(userCredential.user, { displayName });
      setUser({ ...userCredential.user, displayName });
      finishSignIn();
    } catch (error) {
      console.error("Error signing up with email and password: ", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const emailSignIn = async (email, password) => {
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;


      finishSignIn();
    } catch (error) {
      console.error("Error signing in with email and password: ", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logOut = async () => {
    setLoading(true);
    try {
      await signOut(auth);
      setUser(null);
      router.push('/');
    } catch (error) {
      console.error("Error signing out: ", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Function to retrieve the Firebase token
  const getAuthToken = async () => {
    if (user) {
      try {
        const token = await getIdToken(user); // Get the Firebase ID token
        return token;
      } catch (error) {
        console.error("Error getting Firebase token: ", error);
        throw error;
      }
    }
    return null;
  };

  // Example of making a request with the token (for example, posting a recipe)
  const postRecipeWithToken = async (recipeData) => {
    const token = await getAuthToken();
    if (token) {
      try {
        await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_API}/api/recipes`, recipeData, {
          headers: {
            Authorization: `Bearer ${token}`,  // Send the token in the header
          },
        });
      } catch (error) {
        console.error("Error posting recipe: ", error);
        throw error;
      }
    } else {
      console.error("No valid token found");
    }
  };

  return (
    <AuthContext.Provider value={{
      user, 
      googleSignIn, googleStatus, googleError, canRedirect, clearGoogleError: () => setGoogleError(""),
      emailSignUp, 
      emailSignIn, 
      logOut, 
      loading,
      postRecipeWithToken,  
      getAuthToken, 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const UserAuth = () => {
  return useContext(AuthContext);
};
