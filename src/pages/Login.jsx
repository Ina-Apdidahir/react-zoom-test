
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { axiosPublic, setInMemoryAccessToken } from "../utils/axios";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);

        try {
            const response = await axiosPublic.post("/auth/login", {
                email,
                password,
            });

            // Success
            setInMemoryAccessToken(response.data.accessToken);
            navigate("/live");
        } catch (err) {
            console.log("erro login :", err)
        } finally {
            setLoading(false);
        }
    };



    return (
        <div className="h-screen bg-gray-900 flex items-center justify-center ">
            <form onSubmit={handleSubmit} className=" p-8 rounded shadow w-80 bg-white">
                <h1 className="text-2xl font-bold mb-6 text-center">Login</h1>

                {/* EMAIL */}
                <div className="mb-4">
                    <label className="block text-sm font-medium">Email</label>
                    <input
                        type="email"
                        id="email"
                        placeholder="Email"
                        className="mt-1 w-full px-3 py-2 border rounded-sm focus:outline-none focus:border-blue-500 sm:text-sm focus:ring-1 ring-blue-500 border-blue-600/80 "
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={loading}
                    />
                </div>

                {/* PASSWORD */}
                <div className="mb-2 relative">
                    <label className="block text-sm font-medium">Password</label>
                    <input
                        type="password"
                        placeholder="Password"
                        className="mt-1 w-full px-3 py-2 border rounded-sm focus:outline-none focus:border-blue-500 sm:text-sm focus:ring-1 ring-blue-500 border-blue-600/80 "
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={loading}
                    />
                </div>

                <button
                    type="submit"
                    className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
                >
                    Login
                </button>
            </form>
        </div>
    );
}
