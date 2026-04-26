"use client"

import { useState, useEffect } from "react"
import { Mic, MicOff } from "lucide-react"

interface VoiceSearchProps {
    onSearch: (text: string) => void
}

interface SpeechRecognitionEvent {
    results: {
        [key: number]: {
            [key: number]: {
                transcript: string
            }
        }
    }
}

interface SpeechRecognition extends EventTarget {
    lang: string
    interimResults: boolean
    maxAlternatives: number
    start: () => void
    stop: () => void
    onstart: ((this: SpeechRecognition, ev: Event) => void) | null
    onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => void) | null
    onerror: ((this: SpeechRecognition, ev: Event) => void) | null
    onend: ((this: SpeechRecognition, ev: Event) => void) | null
}

export default function VoiceSearch({ onSearch }: VoiceSearchProps) {
    const [isListening, setIsListening] = useState(false)
    const [support, setSupport] = useState(false)

    useEffect(() => {
        if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
            // eslint-disable-next-line 
            setSupport(true)
        }
    }, [])

    const toggleListening = () => {
        if (!support) {
            alert("Voice search is not supported in this browser.")
            return
        }

        if (isListening) {
            setIsListening(false)
            return
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const WindowAPI = window as any
        const SpeechRecognitionConstructor = WindowAPI.webkitSpeechRecognition || WindowAPI.SpeechRecognition
        const recognition = new SpeechRecognitionConstructor()

        recognition.lang = 'en-US'
        recognition.interimResults = false
        recognition.maxAlternatives = 1

        recognition.onstart = () => setIsListening(true)

        recognition.onresult = (event: SpeechRecognitionEvent) => {
            const transcript = event.results[0][0].transcript
            onSearch(transcript)
            setIsListening(false)
        }

        recognition.onerror = () => setIsListening(false)
        recognition.onend = () => setIsListening(false)

        recognition.start()
    }

    if (!support) return null

    return (
        <button
            onClick={toggleListening}
            className={`p-2 rounded-full transition-all duration-300 ${isListening
                ? "bg-red-50 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)] scale-110"
                : "text-gray-400 hover:text-orange-500 hover:bg-orange-50"
                }`}
            title="Search by Voice"
        >
            {isListening ? (
                <div className="relative">
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                    </span>
                    <Mic className="h-5 w-5" />
                </div>
            ) : (
                <Mic className="h-5 w-5" />
            )}
        </button>
    )
}
