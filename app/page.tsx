"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Phone, Shield, Users, BarChart3, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { login, logout } from "@/lib/api";
import AdminDashboard from "./admin/page";
import UserDashboard from "./user/page";
import Image from "next/image";

export default function LoginPage() {
  const [currentView, setCurrentView] = useState("loading"); // Start with loading state
  const [userRole, setUserRole] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true); // For initial auth check
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });
  const { toast } = useToast();

  // Check for existing authentication on component mount
  useEffect(() => {
    const checkExistingAuth = () => {
      try {
        const authToken = localStorage.getItem("authToken");
        const savedUserRole = localStorage.getItem("userRole");
        const userId = localStorage.getItem("userId");

        if (authToken && savedUserRole && userId) {
          // User is already authenticated
          setUserRole(savedUserRole);
          if (savedUserRole === "admin") {
            setCurrentView("admin");
          } else {
            setCurrentView("user");
          }
        } else {
          // No valid authentication found
          setCurrentView("login");
        }
      } catch (error) {
        console.error("Error checking authentication:", error);
        setCurrentView("login");
      } finally {
        setIsInitializing(false);
      }
    };

    checkExistingAuth();
  }, []);

  const handleLogin = async (role: string) => {
    if (!loginData.email || !loginData.password) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // API call to authenticate user
      const response = await login(loginData.email, loginData.password, role);
      console.log("Login response:", response);

      // Store auth token and user info
      localStorage.setItem("authToken", response.token);
      localStorage.setItem("userRole", role);
      localStorage.setItem("userId", response.user.id);

      // Optional: Store additional user info
      localStorage.setItem("userName", response.user.name || "");
      localStorage.setItem("userEmail", loginData.email);

      setUserRole(role);
      if (role === "admin") {
        setCurrentView("admin");
      } else {
        setCurrentView("user");
      }

      toast({
        title: "Success",
        description: `Logged in successfully as ${role}`,
      });
    } catch (error) {
      console.error("Login failed:", error);

      toast({
        title: "Login Failed",
        description: "Invalid credentials. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout API call failed:", error);
    }

    // Clear all authentication data
    localStorage.removeItem("authToken");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");

    setCurrentView("login");
    setUserRole("");
    setLoginData({ email: "", password: "" });

    toast({
      title: "Logged Out",
      description: "You have been successfully logged out",
    });
  };

  // Show loading spinner while checking authentication
  if (isInitializing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (currentView === "admin") {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  if (currentView === "user") {
    return <UserDashboard onLogout={handleLogout} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        {/* Left side - Branding */}
        <div className="text-center lg:text-left space-y-6 items-center">
          <div className="relative ">
            <Image
              src="/dial.png"
              alt="DialerPro Logo"
              width={450}
              height={225}
              className="mx-auto transition-transform duration-300 hover:scale-105"
              priority
            />
          </div>

          {/* <div className="flex items-center justify-center lg:justify-start gap-3">
            <div className="bg-blue-600 p-3 rounded-xl">
              <Phone className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">DialerPro</h1>
          </div> */}
          <p className="text-xl text-gray-600 max-w-md">
            Professional cloud-based dialer solution with advanced call
            management and analytics
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
            <div className="text-center p-4 bg-white rounded-lg shadow-sm">
              <Phone className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <h3 className="font-semibold">Smart Dialing</h3>
              <p className="text-sm text-gray-600">Automated calling system</p>
            </div>
            <div className="text-center p-4 bg-white rounded-lg shadow-sm">
              <BarChart3 className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <h3 className="font-semibold">Analytics</h3>
              <p className="text-sm text-gray-600">Detailed call reports</p>
            </div>
            <div className="text-center p-4 bg-white rounded-lg shadow-sm">
              <Users className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <h3 className="font-semibold">Team Management</h3>
              <p className="text-sm text-gray-600">Multi-user support</p>
            </div>
          </div>
        </div>

        {/* Right side - Login Form */}
        <Card className="w-full max-w-md mx-auto">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Welcome Back</CardTitle>
            <CardDescription>
              Sign in to your account to continue
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="user" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="user" className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  User
                </TabsTrigger>
                <TabsTrigger value="admin" className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Admin
                </TabsTrigger>
              </TabsList>

              <TabsContent value="user" className="space-y-4 mt-6">
                <div className="space-y-2">
                  <Label htmlFor="user-email">Email</Label>
                  <Input
                    id="user-email"
                    type="email"
                    placeholder="user@example.com"
                    value={loginData.email}
                    onChange={(e) =>
                      setLoginData({ ...loginData, email: e.target.value })
                    }
                    disabled={isLoading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="user-password">Password</Label>
                  <Input
                    id="user-password"
                    type="password"
                    placeholder="Enter your password"
                    value={loginData.password}
                    onChange={(e) =>
                      setLoginData({ ...loginData, password: e.target.value })
                    }
                    disabled={isLoading}
                  />
                </div>
                <Button
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={() => handleLogin("user")}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing In...
                    </>
                  ) : (
                    "Sign In as User"
                  )}
                </Button>
              </TabsContent>

              <TabsContent value="admin" className="space-y-4 mt-6">
                <div className="space-y-2">
                  <Label htmlFor="admin-email">Admin Email</Label>
                  <Input
                    id="admin-email"
                    type="email"
                    placeholder="admin@example.com"
                    value={loginData.email}
                    onChange={(e) =>
                      setLoginData({ ...loginData, email: e.target.value })
                    }
                    disabled={isLoading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-password">Admin Password</Label>
                  <Input
                    id="admin-password"
                    type="password"
                    placeholder="Enter admin password"
                    value={loginData.password}
                    onChange={(e) =>
                      setLoginData({ ...loginData, password: e.target.value })
                    }
                    disabled={isLoading}
                  />
                </div>
                <Button
                  className="w-full bg-purple-600 hover:bg-purple-700"
                  onClick={() => handleLogin("admin")}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing In...
                    </>
                  ) : (
                    "Sign In as Admin"
                  )}
                </Button>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
