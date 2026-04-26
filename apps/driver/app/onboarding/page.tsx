"use client"

import * as React from "react"
import { useState, useRef } from "react"
import { submitOnboarding } from "@/app/actions/driver"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Camera, CheckCircle2, ChevronRight, Upload } from "lucide-react"

export default function OnboardingPage() {
    const [step, setStep] = useState(1)
    const [loading, setLoading] = useState(false)
    const [vehicle, setVehicle] = useState({ type: "bike", plate: "", model: "" })
    const [documents, setDocuments] = useState<{ license: File | null; id: File | null }>({ license: null, id: null })
    const router = useRouter()
    const licenseInputRef = useRef<HTMLInputElement>(null)
    const idInputRef = useRef<HTMLInputElement>(null)

    // Camera refs and state
    const videoRef = useRef<HTMLVideoElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const [cameraStream, setCameraStream] = useState<MediaStream | null>(null)

    const handleNext = () => setStep(step + 1)

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true })
            setCameraStream(stream)
            if (videoRef.current) {
                videoRef.current.srcObject = stream
            }
        } catch (err) {
            console.warn("Error accessing camera:", err)
            alert("Could not access camera. Please allow permissions.") 
        }
    }

    const stopCamera = () => {
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop())
            setCameraStream(null)
        }
    }

    React.useEffect(() => {
        if (step === 3) {
            startCamera()
        } else {
            stopCamera()
        }
        return () => stopCamera()
    }, [step])

    const handleFileChange = (type: 'license' | 'id', e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setDocuments(prev => ({ ...prev, [type]: e.target.files![0] }))
        }
    }

    async function handleComplete() {
        setLoading(true)
        try {
            // Capture selfie
            let selfieUrl = "mock_url"
            if (videoRef.current && canvasRef.current) {
                const video = videoRef.current
                const canvas = canvasRef.current
                canvas.width = video.videoWidth
                canvas.height = video.videoHeight
                canvas.getContext('2d')?.drawImage(video, 0, 0)
                selfieUrl = canvas.toDataURL('image/jpeg')
            }

            await submitOnboarding({
                vehicle,
                documents: {
                    license: documents.license ? URL.createObjectURL(documents.license) : "mock_url",
                    id: documents.id ? URL.createObjectURL(documents.id) : "mock_url",
                    selfie: selfieUrl
                }
            })
            router.push("/driver")
        } catch (e) {
            alert("Failed to submit")
        } finally {
            setLoading(false)
            stopCamera()
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 flex flex-col items-center pt-12">
            <div className="w-full max-w-lg">
                <div className="flex justify-between mb-8 px-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className={`flex items-center gap-2 ${step >= i ? "text-orange-600" : "text-gray-300"}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold border-2 ${step >= i ? "border-orange-600 bg-orange-50" : "border-gray-300"}`}>
                                {step > i ? <CheckCircle2 className="w-5 h-5" /> : i}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    {step === 1 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right duration-300">
                            <h2 className="text-xl font-bold">Vehicle Details</h2>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Vehicle Type</Label>
                                    <Select
                                        value={vehicle.type}
                                        onValueChange={(val) => setVehicle({ ...vehicle, type: val })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="bike">Motorcycle</SelectItem>
                                            <SelectItem value="scooter">Scooter</SelectItem>
                                            <SelectItem value="bicycle">Bicycle</SelectItem>
                                            <SelectItem value="none">None (Walker)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Vehicle Model</Label>
                                    <Input
                                        value={vehicle.model}
                                        onChange={e => setVehicle({ ...vehicle, model: e.target.value })}
                                        placeholder="e.g. Honda Activa"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>License Plate</Label>
                                    <Input
                                        value={vehicle.plate}
                                        onChange={e => setVehicle({ ...vehicle, plate: e.target.value })}
                                        placeholder="e.g. MH 02 AB 1234"
                                    />
                                </div>
                                <Button onClick={handleNext} className="w-full bg-orange-600">Next <ChevronRight className="ml-2 w-4 h-4" /></Button>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right duration-300">
                            <h2 className="text-xl font-bold">Document Verification</h2>
                            <div className="space-y-4">
                                <input
                                    type="file"
                                    ref={licenseInputRef}
                                    className="hidden"
                                    accept="image/*,.pdf"
                                    onChange={(e) => handleFileChange('license', e)}
                                />
                                <div
                                    onClick={() => licenseInputRef.current?.click()}
                                    className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${documents.license ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:bg-gray-50"}`}
                                >
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${documents.license ? "bg-blue-600 text-white" : "bg-blue-50 text-blue-600"}`}>
                                        {documents.license ? <CheckCircle2 className="w-6 h-6" /> : <Upload className="w-6 h-6" />}
                                    </div>
                                    <h3 className="font-bold text-gray-900">{documents.license ? "License Selected" : "Upload Driving License"}</h3>
                                    <p className="text-xs text-gray-500 mt-1">{documents.license ? documents.license.name : "Tap to browse files"}</p>
                                </div>

                                <input
                                    type="file"
                                    ref={idInputRef}
                                    className="hidden"
                                    accept="image/*,.pdf"
                                    onChange={(e) => handleFileChange('id', e)}
                                />
                                <div
                                    onClick={() => idInputRef.current?.click()}
                                    className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${documents.id ? "border-green-500 bg-green-50" : "border-gray-200 hover:bg-gray-50"}`}
                                >
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${documents.id ? "bg-green-600 text-white" : "bg-green-50 text-green-600"}`}>
                                        {documents.id ? <CheckCircle2 className="w-6 h-6" /> : <Upload className="w-6 h-6" />}
                                    </div>
                                    <h3 className="font-bold text-gray-900">{documents.id ? "ID Selected" : "Upload Government ID"}</h3>
                                    <p className="text-xs text-gray-500 mt-1">{documents.id ? documents.id.name : "Tap to browse files"}</p>
                                </div>
                                <Button
                                    onClick={handleNext}
                                    disabled={!documents.license || !documents.id}
                                    className="w-full bg-orange-600"
                                >
                                    Next <ChevronRight className="ml-2 w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right duration-300">
                            <h2 className="text-xl font-bold">Selfie Verification</h2>
                            <div className="bg-black rounded-xl aspect-[3/4] flex items-center justify-center relative overflow-hidden">
                                {cameraStream ? (
                                    <video
                                        ref={videoRef}
                                        autoPlay
                                        playsInline
                                        muted
                                        className="absolute inset-0 w-full h-full object-cover transform scale-x-[-1]"
                                    />
                                ) : (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
                                        <Camera className="w-12 h-12 mb-2 opacity-50" />
                                        <p>Camera Off</p>
                                    </div>
                                )}
                                <canvas ref={canvasRef} className="hidden" />

                                <div className="absolute bottom-6 left-0 right-0 flex justify-center z-10">
                                    <button
                                        onClick={handleComplete}
                                        disabled={loading || !cameraStream}
                                        className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center hover:scale-105 transition-transform bg-transparent"
                                    >
                                        <div className="w-14 h-14 bg-white rounded-full"></div>
                                    </button>
                                </div>
                            </div>
                            <p className="text-xs text-center text-gray-500">
                                Tap the circle button to capture and complete verification.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
