// Zoom SDK Configuration and utilities
// This file is only used on the client side

let ZoomMtg: any = null;

// Lazy load Zoom SDK only in browser
const getZoomSDK = async () => {
  if (typeof window === "undefined") {
    throw new Error("Zoom SDK can only be used in browser");
  }

  if (!ZoomMtg) {
    try {
      console.log("📥 Loading Zoom SDK...");
      const { ZoomMtg: ZoomMtgImport } = await import("@zoom/meetingsdk");
      ZoomMtg = ZoomMtgImport;
      
      // Initialize with proper endpoint and WASM configuration
      console.log("🔧 Configuring Zoom SDK...");
      
      // Set the Zoom JS library path - use CDN with fallback
      // Try to use the latest version, but handle 403 errors gracefully
      try {
        ZoomMtg.setZoomJSLib("https://source.zoom.us/4.1.0/lib", "/lib");
      } catch (e) {
        console.warn("⚠️ Failed to set Zoom JS library path, using default");
      }
      
      // WASM preloading disabled to avoid 403 errors from CDN
      // The SDK will work without WASM files, though some advanced features may be limited
      // If WASM is needed, it will be loaded on-demand by the SDK
      console.log("✅ Zoom SDK configured (WASM preloading disabled)");
      
    } catch (error) {
      console.error("❌ Failed to load Zoom SDK:", error);
      throw new Error("Failed to load Zoom SDK. Please check your internet connection and Zoom account credentials.");
    }
  }

  return ZoomMtg;
};

const clientId = process.env.NEXT_PUBLIC_ZOOM_CLIENT_ID;

// Initialize Zoom
export const initializeZoom = async () => {
  if (typeof window === "undefined") {
    console.error("Zoom can only be initialized in browser");
    return false;
  }

  if (!clientId) {
    console.error("Zoom Client ID is not set");
    return false;
  }

  try {
    const SDK = await getZoomSDK();
    try {
      SDK.setZoomJSLib("https://source.zoom.us/4.1.0/lib", "/lib");
    } catch (e) {
      console.warn("⚠️ Failed to set Zoom JS library path");
    }
    // WASM preloading disabled to avoid 403 errors
    return true;
  } catch (error) {
    console.error("Failed to initialize Zoom:", error);
    return false;
  }
};

// Interface for join meeting parameters
export interface JoinMeetingParams {
  meetingNumber: string;
  userEmail: string;
  userName: string;
  zoomToken: string;
  leaveUrl?: string;
  role?: 0 | 1; // 0 for participant, 1 for host
}

// Join a Zoom meeting
export const joinZoomMeeting = async ({
  meetingNumber,
  userEmail,
  userName,
  zoomToken,
  leaveUrl = "/",
  role = 0,
}: JoinMeetingParams) => {
  try {
    if (typeof window === "undefined") {
      throw new Error("Zoom can only be used in browser");
    }

    if (!clientId) {
      throw new Error("Zoom Client ID is not configured");
    }

    if (!zoomToken) {
      throw new Error("Zoom token is required");
    }

    console.log("🔍 Getting Zoom SDK...");
    const SDK = await getZoomSDK();
    console.log("✅ Got Zoom SDK");

    // Get meeting element with retries
    console.log("🔍 Looking for meetingSDKElement...");
    let meetingSDKElement = document.getElementById("meetingSDKElement");
    let retries = 0;
    
    while (!meetingSDKElement && retries < 10) {
      console.log(`  ↳ Attempt ${retries + 1}/10...`);
      await new Promise(resolve => setTimeout(resolve, 100));
      meetingSDKElement = document.getElementById("meetingSDKElement");
      retries++;
    }

    if (!meetingSDKElement) {
      throw new Error("Meeting container not found. Please refresh and try again.");
    }

    console.log("✅ Found meetingSDKElement");

    // Initialize Zoom SDK
    console.log("🔄 Initializing Zoom SDK...");
    await new Promise<void>((resolve, reject) => {
      try {
        // Add CORS headers and proper configuration
        SDK.init({
          leaveUrl: leaveUrl,
          webEndpoint: "https://zoom.us",
          disablePreLoadWasm: true, // Disable WASM preloading to avoid 403 errors from CDN
          patchJsMedia: true, // Use patched media for better compatibility
          success: () => {
            console.log("✅ Zoom SDK initialized successfully");
            resolve();
          },
          error: (error: any) => {
            console.error("❌ Zoom SDK init error:", error);
            reject(new Error(`Zoom SDK init failed: ${error?.message || error}`));
          },
        });
      } catch (e) {
        console.error("❌ Exception during SDK init:", e);
        reject(e);
      }
    });

    // Join the meeting
    console.log("📞 Joining meeting:", meetingNumber);
    await new Promise<void>((resolve, reject) => {
      try {
        SDK.join({
          signature: zoomToken,
          sdkKey: clientId,
          userName: userName,
          userEmail: userEmail,
          meetingNumber: meetingNumber,
          tk: zoomToken,
          success: () => {
            console.log("✅ Successfully joined Zoom meeting");
            resolve();
          },
          error: (error: any) => {
            console.error("❌ Zoom join error:", error);
            reject(new Error(`Failed to join meeting: ${error?.message || error}`));
          },
        });
      } catch (e) {
        console.error("❌ Exception during meeting join:", e);
        reject(e);
      }
    });

    return true;
  } catch (error) {
    console.error("❌ Error in joinZoomMeeting:", error);
    throw error;
  }
};

// Get Zoom JWT token from backend
export const getZoomToken = async (meetingNumber: string): Promise<string> => {
  try {
    // Ensure meeting number is a string
    const normalizedMeetingNumber = String(meetingNumber).trim();
    
    if (!normalizedMeetingNumber) {
      throw new Error("Meeting number is required and cannot be empty");
    }

    console.log("🔍 Requesting token for meeting:", normalizedMeetingNumber);

    const response = await fetch("/api/zoom/generate-token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        meetingNumber: normalizedMeetingNumber,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("❌ Token generation failed:", errorData);
      throw new Error(errorData.error || "Failed to generate Zoom token");
    }

    const data = await response.json();
    console.log("✅ Got Zoom token successfully");
    return data.token;
  } catch (error) {
    console.error("❌ Error getting Zoom token:", error);
    throw error;
  }
};

// Start a Zoom meeting (host only)
export const startZoomMeeting = async (
  meetingNumber: string,
  hostEmail: string,
  hostName: string,
  zoomToken: string
): Promise<boolean> => {
  return await joinZoomMeeting({
    meetingNumber,
    userEmail: hostEmail,
    userName: hostName,
    zoomToken,
    role: 1, // Host role
  });
};

// End Zoom meeting (host only)
export const endZoomMeeting = async () => {
  try {
    if (typeof window === "undefined") {
      throw new Error("Zoom can only be used in browser");
    }

    const SDK = await getZoomSDK();
    (SDK as any).endMeeting();
    return true;
  } catch (error) {
    console.error("Error ending Zoom meeting:", error);
    throw error;
  }
};
