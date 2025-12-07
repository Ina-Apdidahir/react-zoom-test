
import React from "react";
import { motion } from "framer-motion";
import {
    Clock,
    Calendar,
    ArrowRight,
    Lock,
} from "lucide-react";

import { useQuery } from "@tanstack/react-query";
import { axiosPrivate } from "../../utils/axios";
import { Link } from "react-router-dom";

const StatusBadge = ({ status }) => {
  const styles = {
    LIVE: "bg-red-500/10 text-red-600 border-red-200 animate-pulse",
    SCHEDULED: "bg-blue-500/10 text-blue-600 border-blue-200",
    ENDED: "bg-gray-500/10 text-gray-600 border-gray-200",
  };

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status] || styles.ENDED}`}>
      {status}
    </span>
  );
}


// Fetch 
const fetchLiveSessions = async () => {
    const response = await axiosPrivate.get("/live-sessions/student/sessions");
    console.log("student sessions" ,response.data.sessions)
    return response.data.sessions || [];
};


// --- Main Component ---
function SessionsGrid() {

   // Query for sessions
    const { data: sessions, isLoading, isError } = useQuery({
        queryKey: ["my-live-sessions"],
        queryFn: fetchLiveSessions,
        cacheTime: 3 * 24 * 60 * 60 * 1000,
        staleTime: 0,
        refetchInterval: 15 * 60 * 1000,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        refetchOnMount: true,
    });



    return (
        <motion.div
            className="relative w-full rounded-xl border border-dark-brand/5 dark:border-white/5 bg-brand-white/70 dark:bg-dark-brand/40 p-6 shadow-sm"
        >
            {/* Header */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-dark-brand/10 dark:border-brand-white/10 pb-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Live Sessions</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Join upcoming classes and webinars</p>
                    <p className="text-sm text-dark-brand/60 dark:text-brand-white/60">
                        {sessions?.length || 0} total 
                    </p>
                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 my-6">
                {isLoading ? (
                    // --- Skeleton Loading ---
                    Array.from({ length: 6 }).map((_, index) => (
                        <div
                            key={index}
                            className="animate-pulse rounded-2xl border border-gray-200 dark:border-gray-800 bg-brand-white dark:bg-brand-white/5 p-6 shadow-sm"
                        >
                            <div className="h-6 w-1/3 bg-dark-brand/10 dark:bg-brand-white/10 rounded mb-4"></div>
                            <div className="h-4 w-full bg-dark-brand/10 dark:bg-brand-white/10 rounded mb-2"></div>
                            <div className="h-4 w-1/2 bg-dark-brand/10 dark:bg-brand-white/10 rounded mb-4"></div>
                            <div className="flex justify-between items-center pt-4 border-t border-dark-brand/5">
                                <div className="h-4 w-1/4 bg-dark-brand/10 rounded"></div>
                                <div className="flex gap-2">
                                    <div className="h-8 w-8 bg-light-brand/50 rounded-lg"></div>
                                    <div className="h-8 w-8 bg-red-600/50 rounded-lg"></div>
                                </div>
                            </div>
                        </div>
                    ))
                ) : isError ? (
                    <div className="col-span-full flex items-center justify-center py-6">
                        <ErrorCard message="Failed to load sessions! Please try again." />
                    </div>
                ) : sessions?.length ? (
                    sessions.map((session) => (
                        <motion.div
                        key={session.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="group relative bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-300"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <StatusBadge status={session.status} />
                                {session?.isPremium && (
                                    <span className="flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30 px-2 py-1 rounded">
                                        <Lock size={12} /> Premium
                                    </span>
                                )}
                            </div>

                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 transition-colors">
                                {session.title}
                            </h3>

                            <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-2 mb-4">
                                {session.description || "No description provided."}
                            </p>

                            <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-6">
                                <div className="flex items-center gap-1.5">
                                    <Calendar size={14} />
                                    {new Date(session.scheduledAt).toLocaleDateString()}
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Clock size={14} />
                                    {session.durationMinutes} min
                                </div>
                            </div>

                             <Link
                                to={`/live/${session.id}`}
                                className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:gap-3 transition-all"
                            >
                                View Details <ArrowRight size={16} />
                            </Link>
                            
                        </motion.div>
                    ))
                ) : (
                    <p className="col-span-full text-center py-10 text-gray-500 dark:text-gray-400">
                        No session found. Click “Create session" to start!
                    </p>
                )}
            </div>
        </motion.div>
    );
}

export default SessionsGrid;
