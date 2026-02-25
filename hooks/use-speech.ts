'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { initNativeSpeech, initIFlytekSpeech, stopSpeech, isSpeechSupported } from '@/lib/speech'

interface UseSpeechOptions {
  onResult?: (text: string, isFinal: boolean) => void
  onError?: (error: string) => void
  onStart?: () => void
  onEnd?: () => void
}

export function useSpeech(options: UseSpeechOptions = {}) {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [interimTranscript, setInterimTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)
  const recognitionRef = useRef<any>(null)
  const fullTranscriptRef = useRef('')

  const stop = useCallback(() => {
    stopSpeech()
    setIsListening(false)
  }, [])

  const start = useCallback(() => {
    setError(null)
    fullTranscriptRef.current = ''
    setTranscript('')
    setInterimTranscript('')

    const config = {
      onStart: () => {
        setIsListening(true)
        options.onStart?.()
      },
      onResult: (text: string, isFinal: boolean) => {
        if (isFinal) {
          fullTranscriptRef.current += text
          setTranscript(fullTranscriptRef.current)
          setInterimTranscript('')
        } else {
          setInterimTranscript(text)
        }
        options.onResult?.(text, isFinal)
      },
      onError: (err: string) => {
        setError(err)
        setIsListening(false)
        options.onError?.(err)
      },
      onEnd: () => {
        setIsListening(false)
        options.onEnd?.()
      },
    }

    // Try native speech recognition first
    recognitionRef.current = initNativeSpeech(config)

    if (recognitionRef.current) {
      recognitionRef.current.start()
    }
  }, [options])

  const reset = useCallback(() => {
    fullTranscriptRef.current = ''
    setTranscript('')
    setInterimTranscript('')
    setError(null)
  }, [])

  useEffect(() => {
    return () => {
      stopSpeech()
    }
  }, [])

  return {
    isListening,
    transcript,
    interimTranscript,
    error,
    start,
    stop,
    reset,
    isSupported: isSpeechSupported(),
  }
}
