'use client'

import { Button } from '@/components/ui/button'
import { Mic, MicOff, Loader2 } from 'lucide-react'

interface VoiceRecorderProps {
  isListening: boolean
  isSupported: boolean
  onStart: () => void
  onStop: () => void
  size?: 'default' | 'sm' | 'lg' | 'icon'
  variant?: 'default' | 'outline' | 'ghost'
}

export function VoiceRecorder({
  isListening,
  isSupported,
  onStart,
  onStop,
  size = 'default',
  variant = 'outline',
}: VoiceRecorderProps) {
  if (!isSupported) {
    return null
  }

  const handleClick = () => {
    if (isListening) {
      onStop()
    } else {
      onStart()
    }
  }

  return (
    <Button
      type="button"
      variant={isListening ? 'default' : variant}
      size={size}
      onClick={handleClick}
      className={isListening ? 'animate-pulse' : ''}
    >
      {isListening ? (
        <MicOff className="h-4 w-4" />
      ) : (
        <Mic className="h-4 w-4" />
      )}
    </Button>
  )
}
