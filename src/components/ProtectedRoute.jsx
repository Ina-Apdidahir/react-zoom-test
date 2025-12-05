
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { axiosPublic, setInMemoryAccessToken } from "../utils/axios";

export default function ProtectedRoute({ children }) {
  // const [loading, setLoading] = useState(true);
  // const [allowed, setAllowed] = useState(false);

  // useEffect(() => {
  //   async function checkAuth() {
  //     try {
  //       const res = await axiosPublic.post("/auth/refresh-token");
        
  //       // refresh success → we are authenticated
  //       setInMemoryAccessToken(res.data.accessToken);
  //       console.log("access", res)
  //       setAllowed(true);
  //     } catch (err) {
  //       console.log("Auth check failed:", err);
  //       setAllowed(false);
  //     } finally {
  //       setLoading(false);
  //     }
  //   }

  //   checkAuth();
  // }, []);

  // if (loading) {
  //   return <div className="text-center p-8">Checking authentication...</div>;
  // }

  // if (!allowed) {
  //   return <Navigate to="/" replace />;
  // }

  return (
    <div className="max-container h-svh flex justify-center items-center ">
    </div>
  );
}
