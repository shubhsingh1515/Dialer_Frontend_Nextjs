import { useState, useEffect, useRef } from 'react'
import { getTwilioToken } from '@/lib/api'

export interface UseTwilioReturn {
  device: any
  isReady: boolean
  isLoading: boolean
  error: string | null
  initializeDevice: () => Promise<void>
}

export const useTwilio = (): UseTwilioReturn => {
  const [device, setDevice] = useState<any>(null)
  const [isReady, setIsReady] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const deviceRef = useRef<any>(null)

  const loadTwilioSDK = (): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (window.Twilio) {
        resolve()
        return
      }

      const script = document.createElement('script')
      script.src = 'https://sdk.twilio.com/js/client/releases/1.14.0/twilio.min.js'
      script.onload = () => resolve()
      script.onerror = () => reject(new Error('Failed to load Twilio SDK'))
      document.head.appendChild(script)
    })
  }

  const initializeDevice = async (): Promise<void> => {
    if (deviceRef.current) return

    setIsLoading(true)
    setError(null)

    try {
      // Load Twilio SDK
      await loadTwilioSDK()

      // Get access token
      const tokenData = await getTwilioToken()

      // Create device
      const newDevice = new window.Twilio.Device(tokenData.token, {
        debug: true,
        codecPreferences: ["opus", "pcmu"],
        audio: { direction: "both", enableRingingState: true },
      })

      // Set up event listeners
      newDevice.on('ready', () => {
        setIsReady(true)
        setIsLoading(false)
      })

      newDevice.on('error', (error: any) => {
        setError(error.message)
        setIsLoading(false)
      })

      deviceRef.current = newDevice
      setDevice(newDevice)

    } catch (err: any) {
      setError(err.message || 'Failed to initialize Twilio device')
      setIsLoading(false)
    }
  }

  useEffect(() => {
    return () => {
      if (deviceRef.current) {
        deviceRef.current.destroy()
      }
    }
  }, [])

  return {
    device,
    isReady,
    isLoading,
    error,
    initializeDevice
  }
}
