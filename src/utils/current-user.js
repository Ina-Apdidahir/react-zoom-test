
import { useQuery } from '@tanstack/react-query';
import { axiosPrivate } from './axios';

const fetchUserData = async () => {
try {
 const response = await axiosPrivate.get('/auth/user-data', );
 
//  console.log("response data", response.data.user); // Keep for debugging, remove in production
 return response.data.user;
} catch (error) {
 // More robust error logging for Axios errors
 if (axios.isAxiosError(error)) {
//   console.error("Error fetching user data:", error.response?.status, error.response?.data);
 } else {
  console.error("Error fetching user data:", error);
 }
 throw error; // Rethrow to let react-query handle the error state
}
};

export const useUserData = () => {
return useQuery({
 queryKey: ['user-data'],
 queryFn: fetchUserData,
 cacheTime: 30 * 60 * 1000, // 30 minutes in ms
 staleTime: 5 * 60 * 1000, // 5 minutes in ms
 refetchOnWindowFocus: true,
 // No 'enabled' needed here, as the middleware lets them in,
 // and we want to immediately check their session validity.
});
};