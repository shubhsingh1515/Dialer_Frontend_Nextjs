export interface TwilioDevice {
  connect(params: { To: string; CallerId: string }): TwilioConnection
  on(event: string, handler: (...args: any[]) => void): void
  off(event: string, handler: (...args: any[]) => void): void
  destroy(): void
  ready(): boolean
  state: 'ready' | 'busy' | 'offline'
}

export interface TwilioConnection {
  disconnect(): void
  accept(): void
  reject(): void
  mute(shouldMute: boolean): void
  sendDigits(digits: string): void
  parameters: {
    From: string
    To: string
    CallSid: string
  }
  status(): string
  on(event: string, handler: (...args: any[]) => void): void
  off(event: string, handler: (...args: any[]) => void): void
}

// declare global {
//   interface Window {
//     Twilio: {
//       Device: new (token: string, options?: any) => TwilioDevice
//       Connection: TwilioConnection
//     }
//   }
// }