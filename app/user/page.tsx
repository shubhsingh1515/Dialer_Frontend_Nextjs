// app/user/page.tsx or components/UserDashboard.tsx
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Phone,
  PhoneCall,
  LogOut,
  Clock,
  Calendar,
  BarChart3,
  Loader2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import TwilioDialer from "@/components/TwilioDialer";

// Types
interface CallLog {
  id: number;
  number: string;
  name: string;
  duration: string;
  status: "completed" | "missed" | "busy" | "no-answer";
  timestamp: string;
  type: "outbound" | "inbound";
}

interface UserStats {
  callsToday: string;
  talkTime: string;
  successRate: string;
  avgDuration: string;
}

interface UserDashboardProps {
  onLogout: () => void;
}

// API Functions (you can move these to a separate api.ts file)
const getCallLogs = async (page: number = 1, limit: number = 50) => {
  try {
    const response = await fetch(`/api/call-logs?page=${page}&limit=${limit}`);
    if (!response.ok) throw new Error("Failed to fetch call logs");
    return await response.json();
  } catch (error) {
    console.error("Error fetching call logs:", error);
    throw error;
  }
};

const getUserStats = async () => {
  try {
    const response = await fetch("/api/user-stats");
    if (!response.ok) throw new Error("Failed to fetch user stats");
    return await response.json();
  } catch (error) {
    console.error("Error fetching user stats:", error);
    throw error;
  }
};

export default function UserDashboard({ onLogout }: UserDashboardProps) {
  // State
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [callLogs, setCallLogs] = useState<CallLog[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({
    callsToday: "0",
    talkTime: "0h 0m",
    successRate: "0%",
    avgDuration: "0:00",
  });

  const { toast } = useToast();

  // Load initial data
  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    setIsLoading(true);
    try {
      // Try to load real data from API
      const [logsResponse, statsResponse] = await Promise.allSettled([
        getCallLogs(1, 50),
        getUserStats(),
      ]);

      if (logsResponse.status === "fulfilled") {
        setCallLogs(logsResponse.value.logs || []);
      }

      if (statsResponse.status === "fulfilled") {
        setUserStats(statsResponse.value.stats || userStats);
      }

      // If both failed, use demo data
      if (
        logsResponse.status === "rejected" &&
        statsResponse.status === "rejected"
      ) {
        console.log("API calls failed, using demo data");
        setCallLogs(demoCallLogs);
        setUserStats(demoUserStats);
      }
    } catch (error) {
      console.error("Failed to load user data:", error);
      // Fallback to demo data
      setCallLogs(demoCallLogs);
      setUserStats(demoUserStats);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle call events from Twilio dialer
  const handleCallStart = (number: string) => {
    toast({
      title: "Call Started",
      description: `Calling ${number}...`,
    });
  };

  const handleCallEnd = (duration: number) => {
    const formattedDuration = formatDuration(duration);

    // Add to call logs
    const newLog: CallLog = {
      id: Date.now(),
      number: phoneNumber,
      name: "Unknown",
      duration: formattedDuration,
      status: duration > 10 ? "completed" : "no-answer", // Consider calls >10s as completed
      timestamp: new Date().toLocaleString(),
      type: "outbound",
    };

    setCallLogs((prev) => [newLog, ...prev]);

    toast({
      title: "Call Ended",
      description: `Call duration: ${formattedDuration}`,
    });

    // Optionally refresh stats
    loadUserData();
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "missed":
        return "bg-red-100 text-red-800";
      case "busy":
        return "bg-yellow-100 text-yellow-800";
      case "no-answer":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Demo data
  const demoCallLogs: CallLog[] = [
    {
      id: 1,
      number: "+1 (555) 123-4567",
      name: "John Doe",
      duration: "5:23",
      status: "completed",
      timestamp: "2024-01-15 14:30",
      type: "outbound",
    },
    {
      id: 2,
      number: "+1 (555) 987-6543",
      name: "Jane Smith",
      duration: "0:00",
      status: "missed",
      timestamp: "2024-01-15 13:45",
      type: "inbound",
    },
    {
      id: 3,
      number: "+1 (555) 456-7890",
      name: "Mike Johnson",
      duration: "12:45",
      status: "completed",
      timestamp: "2024-01-15 12:15",
      type: "outbound",
    },
  ];

  const demoUserStats: UserStats = {
    callsToday: "23",
    talkTime: "4h 32m",
    successRate: "78%",
    avgDuration: "8:45",
  };

  const stats = [
    {
      title: "Calls Today",
      value: userStats.callsToday,
      icon: Phone,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Talk Time",
      value: userStats.talkTime,
      icon: Clock,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Success Rate",
      value: userStats.successRate,
      icon: BarChart3,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      title: "Avg Duration",
      value: userStats.avgDuration,
      icon: Calendar,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Phone className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">DialerPro</h1>
                <p className="text-sm text-gray-600">Agent Dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback>JS</AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">John Smith</span>
              </div>
              <Button
                variant="outline"
                onClick={onLogout}
                className="flex items-center gap-2"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      {stat.title}
                    </p>
                    <p className="text-3xl font-bold text-gray-900">
                      {stat.value}
                    </p>
                  </div>
                  <div className={`p-3 rounded-full ${stat.bgColor}`}>
                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Twilio Dialer */}
          <div className="lg:col-span-1">
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <PhoneCall className="h-5 w-5" />
                <h2 className="text-lg font-semibold">Dialer</h2>
              </div>

              <TwilioDialer
                phoneNumber={phoneNumber}
                onPhoneNumberChange={setPhoneNumber}
                onCallStart={handleCallStart}
                onCallEnd={handleCallEnd}
              />
            </div>
          </div>

          {/* Call Logs and Analytics */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="logs" className="space-y-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="logs">Call Logs</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
              </TabsList>

              <TabsContent value="logs">
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Calls</CardTitle>
                    <CardDescription>
                      Your call history and activity
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Contact</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Duration</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Time</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {callLogs.map((log) => (
                          <TableRow key={log.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{log.name}</p>
                                <p className="text-sm text-gray-600">
                                  {log.number}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant={
                                  log.type === "outbound"
                                    ? "default"
                                    : "secondary"
                                }
                              >
                                {log.type}
                              </Badge>
                            </TableCell>
                            <TableCell>{log.duration}</TableCell>
                            <TableCell>
                              <Badge className={getStatusColor(log.status)}>
                                {log.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-gray-600">
                              {log.timestamp}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="analytics">
                <Card>
                  <CardHeader>
                    <CardTitle>Performance Overview</CardTitle>
                    <CardDescription>
                      Your calling performance metrics
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-6">
                        <div className="text-center p-6 bg-blue-50 rounded-lg">
                          <h3 className="text-2xl font-bold text-blue-600">
                            156
                          </h3>
                          <p className="text-sm text-gray-600">
                            Total Calls This Week
                          </p>
                        </div>
                        <div className="text-center p-6 bg-green-50 rounded-lg">
                          <h3 className="text-2xl font-bold text-green-600">
                            23h 45m
                          </h3>
                          <p className="text-sm text-gray-600">
                            Total Talk Time
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <h4 className="text-lg font-semibold text-green-600">
                            78%
                          </h4>
                          <p className="text-sm text-gray-600">Connect Rate</p>
                        </div>
                        <div>
                          <h4 className="text-lg font-semibold text-blue-600">
                            8:45
                          </h4>
                          <p className="text-sm text-gray-600">Avg Duration</p>
                        </div>
                        <div>
                          <h4 className="text-lg font-semibold text-purple-600">
                            12
                          </h4>
                          <p className="text-sm text-gray-600">Calls/Hour</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
