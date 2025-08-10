// components/TwilioDialer.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Phone,
  PhoneCall,
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Loader2,
} from "lucide-react";

// Extend window object to include Twilio
declare global {
  interface Window {
    Twilio: any;
    dialedNumber?: string;
  }
}

interface TwilioDialerProps {
  phoneNumber: string;
  onPhoneNumberChange: (number: string) => void;
  onCallStart?: (number: string) => void;
  onCallEnd?: (duration: number) => void;
  disabled?: boolean;
}

interface CallState {
  status:
    | "idle"
    | "ready"
    | "dialing"
    | "ringing"
    | "connected"
    | "ended"
    | "incoming"
    | "error";
  duration: number;
  isActive: boolean;
}

export default function TwilioDialer({
  phoneNumber,
  onPhoneNumberChange,
  onCallStart,
  onCallEnd,
  disabled = false,
}: TwilioDialerProps) {
  const { toast } = useToast();

  // State management
  const [callState, setCallState] = useState<CallState>({
    status: "idle",
    duration: 0,
    isActive: false,
  });

  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Refs
  const deviceRef = useRef<any>(null);
  const callRef = useRef<any>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const incomingConnectionRef = useRef<any>(null);

  // Initialize Twilio Device
  useEffect(() => {
    const initializeTwilio = async () => {
      try {
        // Load Twilio SDK if not already loaded
        if (!window.Twilio) {
          await loadTwilioSDK();
        }

        // Get access token from your backend with proper error handling
        const response = await fetch(
          "https://12d630e69d40.ngrok-free.app/token",
          {
            method: "GET",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
              // Add ngrok bypass header if needed
              "ngrok-skip-browser-warning": "true",
            },
          }
        );

        console.log("Response status:", response.status);
        console.log("Response headers:", response.headers);

        if (!response.ok) {
          const errorText = await response.text();
          console.error("Server response error:", errorText);
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        // Check if response is actually JSON
        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          const responseText = await response.text();
          console.error("Non-JSON response received:", responseText);
          throw new Error(
            `Expected JSON response but received: ${contentType}\nResponse: ${responseText.substring(
              0,
              200
            )}...`
          );
        }

        const data = await response.json();
        console.log("Token data received:", data);

        if (!data.token) {
          throw new Error("No access token received from server");
        }

        // Create Twilio Device
        const device = new window.Twilio.Device(data.token, {
          debug: true,
          codecPreferences: ["opus", "pcmu"],
          audio: { direction: "both", enableRingingState: true },
        });

        // Device event listeners
        device.on("ready", () => {
          console.log("Twilio Device Ready");
          setCallState((prev) => ({ ...prev, status: "ready" }));
          setIsLoading(false);
        });

        device.on("error", (error: any) => {
          console.error("Twilio Device Error:", error);
          setCallState((prev) => ({ ...prev, status: "error" }));
          setIsLoading(false);
          toast({
            title: "Device Error",
            description: error.message,
            variant: "destructive",
          });
        });

        device.on("incoming", (connection: any) => {
          console.log("Incoming call");
          incomingConnectionRef.current = connection;
          setCallState((prev) => ({ ...prev, status: "incoming" }));
          toast({
            title: "Incoming Call",
            description: `Call from ${connection.parameters.From}`,
          });
        });

        device.on("connect", (connection: any) => {
          console.log("Call connected");
          callRef.current = connection;
          setCallState((prev) => ({
            ...prev,
            status: "connected",
            isActive: true,
          }));
          startTimer();
          onCallStart?.(phoneNumber);
        });

        device.on("disconnect", () => {
          console.log("Call disconnected");
          resetCallState();
        });

        deviceRef.current = device;
      } catch (error) {
        console.error("Failed to initialize Twilio:", error);
        setCallState((prev) => ({ ...prev, status: "error" }));
        setIsLoading(false);

        const errorMessage =
          error instanceof Error ? error.message : "Unknown error occurred";
        toast({
          title: "Initialization Error",
          description: errorMessage,
          variant: "destructive",
        });
      }
    };

    initializeTwilio();

    // Cleanup
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (deviceRef.current) {
        deviceRef.current.destroy();
      }
    };
  }, []);

  // Load Twilio SDK dynamically
  const loadTwilioSDK = (): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (window.Twilio) {
        resolve();
        return;
      }

      const script = document.createElement("script");
      script.src =
        "https://sdk.twilio.com/js/client/releases/1.14.0/twilio.min.js";
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load Twilio SDK"));
      document.head.appendChild(script);
    });
  };

  // Start call timer
  const startTimer = () => {
    timerRef.current = setInterval(() => {
      setCallState((prev) => ({
        ...prev,
        duration: prev.duration + 1,
      }));
    }, 1000);
  };

  // Reset call state
  const resetCallState = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const duration = callState.duration;

    setCallState({
      status: "ready",
      duration: 0,
      isActive: false,
    });

    setIsMuted(false);
    setIsSpeakerOn(false);
    callRef.current = null;
    incomingConnectionRef.current = null;

    onCallEnd?.(duration);
  };

  // Make outgoing call
  const makeCall = async () => {
    if (!deviceRef.current || !phoneNumber.trim() || disabled) return;

    try {
      // Request microphone permission
      await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      toast({
        title: "Microphone Access Denied",
        description: "Please allow microphone access to make calls",
        variant: "destructive",
      });
      return;
    }

    // Format phone number
    const formattedNumber = phoneNumber.startsWith("+")
      ? phoneNumber
      : `+${phoneNumber.replace(/\D/g, "")}`;

    setCallState((prev) => ({ ...prev, status: "dialing" }));

    try {
      const connection = deviceRef.current.connect({
        To: formattedNumber,
        CallerId: "+15642443113", // Replace with your verified Twilio number
      });

      callRef.current = connection;

      toast({
        title: "Call Initiated",
        description: `Calling ${formattedNumber}...`,
      });
    } catch (error) {
      console.error("Failed to make call:", error);
      setCallState((prev) => ({ ...prev, status: "ready" }));
      toast({
        title: "Call Failed",
        description: "Unable to place call. Please try again.",
        variant: "destructive",
      });
    }
  };

  // End call
  const endCall = () => {
    if (callRef.current) {
      callRef.current.disconnect();
    }
    if (incomingConnectionRef.current) {
      incomingConnectionRef.current.reject();
    }
    resetCallState();
  };

  // Accept incoming call
  const acceptCall = () => {
    if (incomingConnectionRef.current) {
      incomingConnectionRef.current.accept();
      setCallState((prev) => ({
        ...prev,
        status: "connected",
        isActive: true,
      }));
      startTimer();
    }
  };

  // Reject incoming call
  const rejectCall = () => {
    if (incomingConnectionRef.current) {
      incomingConnectionRef.current.reject();
      incomingConnectionRef.current = null;
      setCallState((prev) => ({ ...prev, status: "ready" }));
    }
  };

  // Toggle mute
  const toggleMute = () => {
    if (callRef.current) {
      callRef.current.mute(!isMuted);
      setIsMuted(!isMuted);
    }
  };

  // Format call duration
  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Get status text
  const getStatusText = (): string => {
    switch (callState.status) {
      case "idle":
        return "Initializing...";
      case "ready":
        return "Ready to dial";
      case "dialing":
        return "Dialing...";
      case "ringing":
        return "Ringing...";
      case "connected":
        return "Connected";
      case "incoming":
        return "Incoming call";
      case "ended":
        return "Call ended";
      case "error":
        return "Service unavailable";
      default:
        return "Unknown status";
    }
  };

  // Dial pad numbers
  const dialPadNumbers = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
    ["*", "0", "#"],
  ];

  const handleDialPad = (digit: string) => {
    if (!callState.isActive) {
      onPhoneNumberChange(phoneNumber + digit);
    } else if (callRef.current) {
      // Send DTMF tone during active call
      callRef.current.sendDigits(digit);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center space-y-4">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
              <p>Initializing calling service...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6 space-y-6">
        {/* Status and Timer */}
        <div className="text-center">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <div
              className={`w-3 h-3 rounded-full ${
                callState.status === "ready"
                  ? "bg-green-500"
                  : callState.status === "connected"
                  ? "bg-blue-500"
                  : callState.status === "error"
                  ? "bg-red-500"
                  : "bg-yellow-500"
              }`}
            />
            <Badge variant="outline">{getStatusText()}</Badge>
          </div>

          {callState.isActive && (
            <div className="text-2xl font-bold text-blue-600">
              {formatDuration(callState.duration)}
            </div>
          )}
        </div>

        {/* Phone Number Input */}
        <div className="space-y-2">
          <Input
            type="tel"
            placeholder="Enter phone number"
            value={phoneNumber}
            onChange={(e) => onPhoneNumberChange(e.target.value)}
            className="text-lg text-center"
            disabled={callState.isActive || disabled}
          />
        </div>

        {/* Dial Pad */}
        <div className="grid grid-cols-3 gap-3">
          {dialPadNumbers.flat().map((digit) => (
            <Button
              key={digit}
              variant="outline"
              className="h-12 text-lg font-semibold"
              onClick={() => handleDialPad(digit)}
              disabled={disabled && !callState.isActive}
            >
              {digit}
            </Button>
          ))}
        </div>

        {/* Call Controls */}
        <div className="flex justify-center items-center space-x-4">
          {/* Incoming Call Controls */}
          {callState.status === "incoming" && (
            <>
              <Button
                onClick={acceptCall}
                className="bg-green-600 hover:bg-green-700 h-12 w-12 rounded-full"
              >
                <Phone className="h-5 w-5" />
              </Button>
              <Button
                onClick={rejectCall}
                className="bg-red-600 hover:bg-red-700 h-12 w-12 rounded-full"
              >
                <PhoneOff className="h-5 w-5" />
              </Button>
            </>
          )}

          {/* Outgoing Call Controls */}
          {!callState.isActive && callState.status !== "incoming" && (
            <Button
              onClick={makeCall}
              disabled={
                !phoneNumber.trim() || callState.status !== "ready" || disabled
              }
              className="bg-green-600 hover:bg-green-700 h-14 w-14 rounded-full"
            >
              <Phone className="h-6 w-6" />
            </Button>
          )}

          {/* Active Call Controls */}
          {callState.isActive && (
            <>
              <Button
                variant="outline"
                onClick={toggleMute}
                className={`h-12 w-12 rounded-full ${
                  isMuted ? "bg-red-100" : ""
                }`}
              >
                {isMuted ? (
                  <MicOff className="h-5 w-5" />
                ) : (
                  <Mic className="h-5 w-5" />
                )}
              </Button>

              <Button
                onClick={endCall}
                className="bg-red-600 hover:bg-red-700 h-14 w-14 rounded-full"
              >
                <PhoneOff className="h-6 w-6" />
              </Button>

              <Button
                variant="outline"
                onClick={() => setIsSpeakerOn(!isSpeakerOn)}
                className={`h-12 w-12 rounded-full ${
                  isSpeakerOn ? "bg-blue-100" : ""
                }`}
              >
                {isSpeakerOn ? (
                  <Volume2 className="h-5 w-5" />
                ) : (
                  <VolumeX className="h-5 w-5" />
                )}
              </Button>
            </>
          )}
        </div>

        {/* Error State */}
        {callState.status === "error" && (
          <div className="text-center">
            <p className="text-sm text-red-600 mb-2">
              Calling service is currently unavailable
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.reload()}
            >
              Retry
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
