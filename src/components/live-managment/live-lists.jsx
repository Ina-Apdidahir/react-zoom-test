

"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
    PenBox,
    Trash,
    Plus,
    Tag,
    Clock,
    Users,
    CheckCircle2,
    Calendar,
    ArrowRight,
    Lock,
} from "lucide-react";
import GlobalDialog from "../global-dialog";
import { axiosPrivate } from "../../utils/axios";
import { Link } from "react-router-dom";

const StatusBadge = ({ status }) => {
    const styles = {
        LIVE: "bg-red-600/20 text-red-400 border-red-700",
        SCHEDULED: "bg-blue-600/20 text-blue-400 border-blue-700",
        ENDED: "bg-gray-600/20 text-gray-400 border-gray-700",
    };

    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status] || styles.ENDED}`}>
            {status}
        </span>
    );
};


// --- Main Component ---
function LiveSessionsList({ sessions, isLoading, isError, handleEdit, addSession }) {
    const queryClient = useQueryClient();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [sessionToDelete, setSessionToDelete] = useState(null);

    const deleteMutation = useMutation({
        mutationFn: (id) =>
            axiosPrivate.delete(`/live-sessions/${id}/delete`),
        onSuccess: (res) => {
            toast.success(res.data.msg || "session deleted successfully!");
            queryClient.invalidateQueries(["all-live-sessions"]);
            setDialogOpen(false);
            setSessionToDelete(null);
        },
        onError: (err) => {
            toast.error(err?.response?.data?.msg || "Failed to delete session!");
            setDialogOpen(false);
            setSessionToDelete(null);
        },
    });

    const deleteSession = async () => sessionToDelete && (await deleteMutation.mutateAsync(sessionToDelete));

    const openDeleteDialog = (id) => {
        setSessionToDelete(id);
        setDialogOpen(true);
    };

    return (
        <motion.div
            className="relative w-full rounded-xl border border-gray-700 bg-gray-900 p-6 shadow-sm"
        >
            {/* Header */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-gray-700 pb-4">
                <div>
                    <h1 className="text-3xl font-bold text-white">Live Sessions</h1>
                    <p className="text-gray-400 mt-1">Join upcoming classes and webinars</p>
                    <p className="text-sm text-gray-500">{sessions?.length || 0} total</p>
                </div>
                <button
                    onClick={addSession}
                    className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-xs font-medium text-white transition-all shadow-sm hover:bg-blue-700 hover:shadow-md"
                >
                    <Plus size={18} />
                    Create Live
                </button>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 my-6">
                {isLoading ? (
                    Array.from({ length: 6 }).map((_, index) => (
                        <div
                            key={index}
                            className="animate-pulse rounded-2xl border border-gray-700 bg-gray-800 p-6 shadow-sm"
                        >
                            <div className="h-6 w-1/3 bg-gray-700 rounded mb-4"></div>
                            <div className="h-4 w-full bg-gray-700 rounded mb-2"></div>
                            <div className="h-4 w-1/2 bg-gray-700 rounded mb-4"></div>
                            <div className="flex justify-between items-center pt-4 border-t border-gray-700">
                                <div className="h-4 w-1/4 bg-gray-700 rounded"></div>
                                <div className="flex gap-2">
                                    <div className="h-8 w-8 bg-blue-600/50 rounded-lg"></div>
                                    <div className="h-8 w-8 bg-red-600/50 rounded-lg"></div>
                                </div>
                            </div>
                        </div>
                    ))
                ) : isError ? (
                    <div className="col-span-full flex items-center justify-center py-6">
                        <p>Failed to load sessions! Please try again.</p>
                    </div>
                ) : sessions?.length ? (
                    sessions.map((session) => (
                        <motion.div
                            key={session.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="group relative bg-gray-800 rounded-xl border border-gray-700 p-6 hover:shadow-lg transition-all duration-300"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <StatusBadge status={session.status} />
                                {session?.isPremium && (
                                    <span className="flex items-center gap-1 text-xs font-semibold text-amber-400 bg-amber-900/30 px-2 py-1 rounded">
                                        <Lock size={12} /> Premium
                                    </span>
                                )}
                            </div>

                            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">
                                {session.title}
                            </h3>

                            <p className="text-gray-400 text-sm line-clamp-2 mb-4">
                                {session.description || "No description provided."}
                            </p>

                            <div className="flex items-center gap-4 text-sm text-gray-400 mb-6">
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
                                className="inline-flex items-center gap-2 text-sm font-medium text-blue-400 hover:gap-3 transition-all"
                            >
                                View Details <ArrowRight size={16} />
                            </Link>

                            <div className="flex justify-end gap-3 pt-4 mt-4 border-t border-gray-700">
                                <button
                                    onClick={() => handleEdit(session)}
                                    className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                                >
                                    <PenBox size={16} />
                                </button>
                                <button
                                    onClick={() => openDeleteDialog(session.id)}
                                    className="flex items-center justify-center w-8 h-8 rounded-lg bg-red-600 text-white hover:bg-red-700"
                                >
                                    <Trash size={16} />
                                </button>
                            </div>
                        </motion.div>
                    ))
                ) : (
                    <p className="col-span-full text-center py-10 text-gray-400">
                        No session found. Click “Create session" to start!
                    </p>
                )}
            </div>

            <GlobalDialog
                isOpen={dialogOpen}
                onClose={() => {
                    setDialogOpen(false);
                    setSessionToDelete(null);
                }}
                title="Delete session"
                subtitle="Are you sure you want to delete this session?"
                description="This action cannot be undone."
                onConfirm={deleteSession}
                confirmText={deleteMutation.isPending ? "Deleting..." : "Delete"}
                deleting={deleteMutation.isPending}
                cancelText="Cancel"
            />
        </motion.div>

    );
}

export default LiveSessionsList;
