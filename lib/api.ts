// // API Configuration - Change this base URL to your actual API endpoint
// const API_BASE_URL = "http://localhost:5000/api/"

// // API Helper function
// async function apiCall(endpoint: string, options: RequestInit = {}) {
//   const url = `${API_BASE_URL}${endpoint}`

//   const defaultHeaders = {
//     "Content-Type": "application/json",
//     Authorization: `Bearer ${localStorage.getItem("authToken") || ""}`,
//   }

//   const config: RequestInit = {
//     ...options,
//     headers: {
//       ...defaultHeaders,
//       ...options.headers,
//     },
//   }

//   try {
//     const response = await fetch(url, config)

//     if (!response.ok) {
//       throw new Error(`API Error: ${response.status} ${response.statusText}`)
//     }

//     return await response.json()
//   } catch (error) {
//     console.error("API Call failed:", error)
//     throw error
//   }
// }

// // Auth API calls
// export const authAPI = {
//   login: async (email: string, password: string, role: string) => {
//     return apiCall("/auth/login", {
//       method: "POST",
//       body: JSON.stringify({ email, password, role }),
//     })
//   },

//   logout: async () => {
//     return apiCall("/auth/logout", {
//       method: "POST",
//     })
//   },

//   refreshToken: async () => {
//     return apiCall("/auth/refresh", {
//       method: "POST",
//     })
//   },
// }

// // User Management API calls
// export const userAPI = {
//   getUsers: async () => {
//     return apiCall("/users")
//   },

//   createUser: async (userData: any) => {
//     return apiCall("/users", {
//       method: "POST",
//       body: JSON.stringify(userData),
//     })
//   },

//   updateUser: async (userId: number, userData: any) => {
//     return apiCall(`/users/${userId}`, {
//       method: "PUT",
//       body: JSON.stringify(userData),
//     })
//   },

//   deleteUser: async (userId: number) => {
//     return apiCall(`/users/${userId}`, {
//       method: "DELETE",
//     })
//   },

//   getUserProfile: async () => {
//     return apiCall("/users/profile")
//   },
// }

// // Call Management API calls
// export const callAPI = {
//   initiateCall: async (phoneNumber: string) => {
//     return apiCall("/calls/initiate", {
//       method: "POST",
//       body: JSON.stringify({ phoneNumber }),
//     })
//   },

//   endCall: async (callId: string) => {
//     return apiCall(`/calls/${callId}/end`, {
//       method: "POST",
//     })
//   },

//   getCallLogs: async (page = 1, limit = 50) => {
//     return apiCall(`/calls/logs?page=${page}&limit=${limit}`)
//   },

//   updateCallStatus: async (callId: string, status: string) => {
//     return apiCall(`/calls/${callId}/status`, {
//       method: "PUT",
//       body: JSON.stringify({ status }),
//     })
//   },
// }

// // Analytics API calls
// export const analyticsAPI = {
//   getDashboardStats: async () => {
//     return apiCall("/analytics/dashboard")
//   },

//   getUserStats: async (userId?: number) => {
//     const endpoint = userId ? `/analytics/user/${userId}` : "/analytics/user"
//     return apiCall(endpoint)
//   },

//   getCallAnalytics: async (dateRange: string) => {
//     return apiCall(`/analytics/calls?range=${dateRange}`)
//   },
// }

import BASE_URL from "./baseUrl";  


//auth api calls
export const login = async (email: string, password: string, role: string) => {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, role }),
  });
  return res.json();
};

export const logout = async () => {
  const res = await fetch(`${BASE_URL}/auth/logout`, {
    method: "POST",
  });
  return res.json();
};

export const refreshToken = async () => {
  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: "POST",
  });
  return res.json();
};


// user api

export const getUsers = async () => {
  const res = await fetch(`${BASE_URL}/users`);
  return res.json();
};

export const createUser = async (userData: any) => {
  const res = await fetch(`${BASE_URL}admin/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });
  return res.json();
};

export const updateUser = async (userId: number, userData: any) => {
  const res = await fetch(`${BASE_URL}/users/${userId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });
  return res.json();
};

export const deleteUser = async (userId: number) => {
  const res = await fetch(`${BASE_URL}/users/${userId}`, {
    method: "DELETE",
  });
  return res.json();
};

export const getUserProfile = async () => {
  const res = await fetch(`${BASE_URL}/users/profile`);
  return res.json();
};

//  call api

export const initiateCall = async (phoneNumber: string) => {
  const res = await fetch(`${BASE_URL}/calls/initiate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phoneNumber }),
  });
  return res.json();
};

export const endCall = async (callId: string) => {
  const res = await fetch(`${BASE_URL}/calls/${callId}/end`, {
    method: "POST",
  });
  return res.json();
};

export const getCallLogs = async (page = 1, limit = 50) => {
  const res = await fetch(`${BASE_URL}/calls/logs?page=${page}&limit=${limit}`);
  return res.json();
};

export const updateCallStatus = async (callId: string, status: string) => {
  const res = await fetch(`${BASE_URL}/calls/${callId}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  return res.json();
};


// analytics api

export const getDashboardStats = async () => {
  const res = await fetch(`${BASE_URL}/analytics/dashboard`);
  return res.json();
};

export const getUserStats = async (userId?: number) => {
  const endpoint = userId ? `/analytics/user/${userId}` : `/analytics/user`;
  const res = await fetch(`${BASE_URL}${endpoint}`);
  return res.json();
};

export const getCallAnalytics = async (dateRange: string) => {
  const res = await fetch(`${BASE_URL}/analytics/calls?range=${dateRange}`);
  return res.json();
};


//twilio api

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

// Types
export interface CallLog {
  id: number
  number: string
  name: string
  duration: string
  status: "completed" | "missed" | "busy" | "no-answer"
  timestamp: string
  type: "outbound" | "inbound"
}

export interface UserStats {
  callsToday: string
  talkTime: string
  successRate: string
  avgDuration: string
}

export interface TwilioTokenResponse {
  token: string
  identity: string
  expires?: string
}

export interface CallResponse {
  callId: string
  status: string
  message: string
}

// API Functions
export const getTwilioToken = async (): Promise<TwilioTokenResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/token`)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    return await response.json()
  } catch (error) {
    console.error('Error fetching Twilio token:', error)
    throw error
  }
}

// export const getCallLogs = async (page: number = 1, limit: number = 50) => {
//   try {
//     const response = await fetch(`${API_BASE_URL}/api/call-logs?page=${page}&limit=${limit}`)
//     if (!response.ok) {
//       throw new Error(`HTTP error! status: ${response.status}`)
//     }
//     return await response.json()
//   } catch (error) {
//     console.error('Error fetching call logs:', error)
//     throw error
//   }
// }

// export const getUserStats = async () => {
//   try {
//     const response = await fetch(`${API_BASE_URL}/api/user-stats`)
//     if (!response.ok) {
//       throw new Error(`HTTP error! status: ${response.status}`)
//     }
//     return await response.json()
//   } catch (error) {
//     console.error('Error fetching user stats:', error)
//     throw error
//   }
// }

// export const initiateCall = async (phoneNumber: string): Promise<CallResponse> => {
//   try {
//     const response = await fetch(`${API_BASE_URL}/api/calls/initiate`, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify({ phoneNumber })
//     })
    
//     if (!response.ok) {
//       throw new Error(`HTTP error! status: ${response.status}`)
//     }
    
//     return await response.json()
//   } catch (error) {
//     console.error('Error initiating call:', error)
//     throw error
//   }
// }

// export const endCall = async (callId: string): Promise<void> => {
//   try {
//     const response = await fetch(`${API_BASE_URL}/api/calls/${callId}/end`, {
//       method: 'POST',
//     })
    
//     if (!response.ok) {
//       throw new Error(`HTTP error! status: ${response.status}`)
//     }
//   } catch (error) {
//     console.error('Error ending call:', error)
//     throw error
//   }
// }