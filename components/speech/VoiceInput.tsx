'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Mic, MicOff, Loader2 } from 'lucide-react'

interface VoiceInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  isSupported: boolean
  isListening: boolean
  onStart: () => void
  onStop: () => void
  interimText?: string
  disabled?: boolean
}

export function VoiceInput({
  value,
  onChange,
  placeholder = '',
  isSupported,
  isListening,
  onStart,
  onStop,
  interimText = '',
  disabled = false,
}: VoiceInputProps) {
  const [localTranscript, setLocalTranscript] = useState('')

  useEffect(() => {
    if (!isListening && interimText) {
      onChange(value + interimText)
    }
  }, [isListening, interimText, value, onChange])

  return (
    <div className="relative flex gap-2">
      <Input
        placeholder={placeholder}
        value={isListening ? interimText || value : value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={isListening ? 'ring-2 ring-primary' : ''}
      />
      {isSupported && (
        <Button
          type="button"
          variant={isListening ? 'default' : 'outline'}
          size="icon"
          onClick={isListening ? onStop : onStart}
          disabled={disabled}
          className={isListening ? 'animate-pulse' : ''}
        >
          {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </Button>
      )}
    </div>
  )
}
