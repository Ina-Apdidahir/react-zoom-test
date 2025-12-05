
'use client';
import LiveSessionsList from '../components/live-managment/live-lists';
import LiveSessionForm from '../components/live-managment/live-form';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { axiosPrivate } from '../utils/axios';


// Fetch 
const fetchLiveSessions = async () => {
    const response = await axiosPrivate.get("/live-sessions", {
        headers: {
            'Content-Type': 'application/json',
        }
    });
    console.log("RE", response.data)
    return response.data.sessions || [];
};


const LiveSessionsPage = () => {
    const [sessionToEdit, setSessionToEdit] = useState(null);
    const [showForm, setShowForm] = useState(false);



    // Query for sessions
    const { data: live, isLoading: liveIsLoading, error: liveError } = useQuery({
        queryKey: ["all-live-sessions"],
        queryFn: fetchLiveSessions,
        cacheTime: 3 * 24 * 60 * 60 * 1000,
        staleTime: 0,
        refetchInterval: 15 * 60 * 1000,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        refetchOnMount: true,
    });


    const openAddForm = () => {
        setSessionToEdit(null); // Reset sessionToEdit to null for adding a new one
        setShowForm(true); // Open form
    };

    // Function to handle editing a coupon from the grid
    const handleEditLive = (coupon) => {
        setSessionToEdit(coupon);
        setShowForm(true);
    };


    return (
        <div className=" max-container min-h-svh mx-auto px-4 py-8 max-w-6xl">

            <LiveSessionsList
                sessions={live}
                isLoading={liveIsLoading}
                isError={liveError}
                handleEdit={handleEditLive}
                addSession={openAddForm}
            />

            {showForm && (
                <LiveSessionForm
                    sessionToEdit={sessionToEdit}
                    onClose={() => setShowForm(false)}
                />
            )}

        </div>
    );
}

export default LiveSessionsPage