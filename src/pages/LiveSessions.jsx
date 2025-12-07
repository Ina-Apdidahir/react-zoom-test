
import { useUserData } from '../utils/current-user';
import LiveSessionsPage from '../components/live-managment/session-parent-page';
import SessionsGrid from '../components/live-managment/user-side';



const LiveSessions = () => {

  const { data:user, isLoading, isError } = useUserData();

    return (
        <div className=" max-container min-h-svh mx-auto px-4 py-8 max-w-6xl">

            {user?.role === "ADMIN" ? (
                <LiveSessionsPage />
            ) :(
                <SessionsGrid />
            )}
        </div>
    );
}

export default LiveSessions