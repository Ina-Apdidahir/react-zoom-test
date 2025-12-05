
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import ZoomMeeting from "../components/zoom-integration/ZoomMeeting.jsx";
import { axiosPrivate } from "../utils/axios.js"; 

const LiveSessionView = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode"); // 'host' or null (for attendee)

  const [sdkConfig, setSdkConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSdkConfig = async () => {
      setLoading(true);
      setError(null);
      const endpoint = mode === 'host' 
        ? `/live-sessions/${id}/start` // Your Host endpoint (Role 1)
        : `/live-sessions/${id}/join`; // Your Attendee endpoint (Role 0)
        
      try {
        const response = await axiosPrivate.post(endpoint);
        setSdkConfig(response.data.sdkConfig);
      } catch (err) {
        console.error("Failed to fetch SDK Config:", err.response?.data || err);
        setError(err.response?.data?.message || 'Failed to get meeting access.');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchSdkConfig();
    }
  }, [id, mode]);

  if (loading) {
    return <div className="p-20 text-center text-lg">Loading Zoom SDK configuration...</div>;
  }

  if (error) {
    return (
      <div className="p-20 text-center text-red-600">
        <h2>Connection Error</h2>
        <p>{error}</p>
        <button 
            className="mt-4 text-blue-500 hover:underline"
            onClick={() => window.location.reload()}
        >
            Try Again
        </button>
      </div>
    );
  }

  if (sdkConfig) {
    return (
      <div className="w-full h-screen overflow-hidden">
        {/* The ZoomMeeting component will take over the full viewport area */}
        <ZoomMeeting sdkConfig={sdkConfig} />
      </div>
    );
  }

  return <div className="p-20 text-center">Something went wrong.</div>;
};

export default LiveSessionView;