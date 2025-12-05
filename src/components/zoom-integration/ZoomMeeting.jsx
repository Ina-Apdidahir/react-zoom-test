
import React, { useEffect, useRef } from 'react';
import ZoomMtgEmbedded from '@zoom/meetingsdk/embedded';

const ZoomMeeting = ({ sdkConfig }) => {
  const meetingContainerRef = useRef(null);
  
  // Use lazy initializer for client instance (as fixed previously)
  const client = useRef(
    ZoomMtgEmbedded.createClient()
  );

  useEffect(() => {
    if (!sdkConfig || !meetingContainerRef.current || !client.current) return;

    const {
      meetingNumber,
      password,
      role,
      sdkKey,
      userEmail,
      userName,
      signature,
    } = sdkConfig;
    
    // ------------------------------------------------------------------
    // NEW CONSOLE LOGS START HERE
    // ------------------------------------------------------------------
    console.log("--- Zoom SDK Config Check ---");
    console.log(`Meeting Number: ${meetingNumber}`);
    console.log(`Role (0=Student, 1=Host): ${role}`);
    console.log(`User Name: ${userName}`);
    console.log(`SDK Key (should match JWT payload): ${sdkKey}`);
    console.log(`Signature (JWT): ${signature.substring(0, 30)}...`); // Log truncated signature
    console.log("-----------------------------");
    // ------------------------------------------------------------------

    const startMeeting = () => {
      console.log("Attempting to join meeting...");
      
      client.current.join({
        sdkKey: sdkKey,
        signature: signature,
        meetingNumber: meetingNumber,
        password: password,
        userName: userName,
        userEmail: userEmail,
        role: role, 
        container: meetingContainerRef.current,
        success: (success) => {
          console.log('✅ Join Success', success);
        },
        error: (error) => {
          // This is where you see the 'Signature is invalid' error in the console
          console.error('❌ Join Error:', error);
          // Optional: Display the error clearly to the user
          // if (error.errorCode === 3712) alert("Failed to join: Invalid signature or access token.");
        },
      });
    };

    client.current.init({
      zoomAppRoot: meetingContainerRef.current,
      language: 'en-US',
    })
    .then(() => {
        console.log("Zoom SDK initialized successfully.");
        startMeeting();
    })
    .catch(error => {
        console.error("Zoom SDK Init Error:", error);
    });

    // Clean-up function on unmount
    return () => {
      console.log('Leaving meeting...');
      client.current?.leaveMeeting();
    };

  }, [sdkConfig]);

  if (!sdkConfig) {
    return <div className="text-center p-8">Preparing meeting configuration...</div>;
  }

  return (
    <div className="w-full h-full">
      <div 
        ref={meetingContainerRef} 
        id="meeting-sdk-container" 
        className="w-full h-full min-h-[600px] bg-gray-900" 
      />
    </div>
  );
};

export default ZoomMeeting;