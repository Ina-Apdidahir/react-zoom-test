
import { useParams, useNavigate, Link } from "react-router-dom";
import { Calendar, Clock, MonitorPlay } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { axiosPrivate } from "../utils/axios";

const StatusBadge = ({ status }) => {
  const styles = {
    LIVE: "bg-red-500/10 text-red-600 border-red-200 animate-pulse",
    SCHEDULED: "bg-blue-500/10 text-blue-600 border-blue-200",
    ENDED: "bg-gray-500/10 text-gray-600 border-gray-200",
  };

  return (
    <span
      className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        styles[status] || styles.ENDED
      }`}
    >
      {status}
    </span>
  );
};

const fetchSessionById = async (id) => {
  const res = await axiosPrivate.get(`/live-sessions/${id}`);
  return res.data.session;
};

export default function SessionDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    data: session,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["single-live-session", id],
    queryFn: () => fetchSessionById(id),
    enabled: !!id,
  });

  const endMutation = useMutation({
    mutationFn: (id) =>
      axiosPrivate.post(`/live-sessions/${id}/end`, {
        headers: { "Content-Type": "application/json" },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries(["single-live-session", id]);
    },
  });

  if (isLoading) return <div className="p-20 text-center">Loading...</div>;
  if (!session) return <div className="p-20 text-center">Session not found</div>;

  const handleStart = () => {
   navigate(`/live/${id}/join?mode=host`);
  };

  const handleJoin =  () => {
   navigate(`/live/${id}/join?mode=attendee`);
  };

  return (
    <div className=" max-container min-h-svh mx-auto px-4 py-10 max-w-4xl">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">
          <div>
            <StatusBadge status={session.status} />
            <h1 className="text-3xl font-bold mt-4 text-gray-900 dark:text-white">
              {session.title}
            </h1>
          </div>
        </div>

        <p className="text-gray-600 dark:text-gray-300 text-lg mb-8 leading-relaxed">
          {session.description}
        </p>

        {/* Info Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8 border-t border-b border-gray-100 dark:border-gray-700 py-6">
          <div>
            <span className="block text-xs text-gray-500 uppercase tracking-wide">
              Date
            </span>
            <div className="flex items-center gap-2 mt-1 font-medium">
              <Calendar size={16} className="text-blue-500" />
              {new Date(session.scheduledAt).toLocaleDateString()}
            </div>
          </div>

          <div>
            <span className="block text-xs text-gray-500 uppercase tracking-wide">
              Time
            </span>
            <div className="flex items-center gap-2 mt-1 font-medium">
              <Clock size={16} className="text-blue-500" />
              {new Date(session.scheduledAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs text-gray-500 uppercase tracking-wide">
              Duration
            </span>
            <div className="flex items-center gap-2 mt-1 font-medium">
              <Clock size={16} className="text-blue-500" />
              {session.durationMinutes} min
            </div>
          </div>

          <div>
            <span className="block text-xs text-gray-500 uppercase tracking-wide">
              Access
            </span>
            <span className="font-medium">
              {session.requireMembership ? "Premium" : "Free"}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-4">
          {session.status !== "ENDED" && (
            <button
              onClick={handleStart}
              className="flex-1 bg-gray-900 dark:bg-gray-700 text-white px-6 py-3 rounded-xl font-bold"
            >
              Start as Host
            </button>
          )}

             {session.status !== "ENDED" && (
            <button
              onClick={handleJoin}
              className="flex-1 bg-gray-900 dark:bg-gray-700 text-white px-6 py-3 rounded-xl font-bold"
            >
              Join Session
            </button>
          )}

          {session.status === "ENDED" && (
            <Link to={`/live/${id}/recordings`} className="w-full">
              <button className="w-full bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2">
                <MonitorPlay size={20} /> View Recordings
              </button>
            </Link>
          )}

          <button
            onClick={() => endMutation.mutate(id)}
            className="bg-red-100 text-red-600 hover:bg-red-200 px-6 py-3 rounded-xl font-bold"
          >
            End Session
          </button>
        </div>
      </div>
    </div>
  );
}
