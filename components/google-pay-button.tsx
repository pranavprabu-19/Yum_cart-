"use client"

import { useEffect, useRef, useState } from "react"
import Script from "next/script"

declare global {
    interface Window {
        google: any
    }
}

interface GooglePayButtonProps {
    totalPrice: string
    currencyCode: string
    onPaymentSuccess: (paymentData: any) => void
    onPaymentError: (error: any) => void
}

export default function GooglePayButton({ totalPrice, currencyCode, onPaymentSuccess, onPaymentError }: GooglePayButtonProps) {
    const [isReadyToPay, setIsReadyToPay] = useState(false)
    const buttonContainerRef = useRef<HTMLDivElement>(null)
    const paymentsClientRef = useRef<any>(null)

    const baseRequest = {
        apiVersion: 2,
        apiVersionMinor: 0
    }

    const tokenizationSpecification = {
        type: 'PAYMENT_GATEWAY',
        parameters: {
            'gateway': 'example', // Replace with your gateway (e.g., 'stripe', 'braintree')
            'gatewayMerchantId': 'exampleGatewayMerchantId'
        }
    }

    const allowedCardNetworks = ["AMEX", "DISCOVER", "INTERAC", "JCB", "MASTERCARD", "VISA"]
    const allowedAuthMethods = ["PAN_ONLY", "CRYPTOGRAM_3DS"]

    const baseCardPaymentMethod = {
        type: 'CARD',
        parameters: {
            allowedAuthMethods: allowedAuthMethods,
            allowedCardNetworks: allowedCardNetworks
        }
    }

    const cardPaymentMethod = Object.assign(
        {},
        baseCardPaymentMethod,
        {
            tokenizationSpecification: tokenizationSpecification
        }
    )

    const [loadError, setLoadError] = useState<string | null>(null)

    const getGooglePaymentsClient = () => {
        if (paymentsClientRef.current === null) {
            paymentsClientRef.current = new window.google.payments.api.PaymentsClient({
                environment: 'TEST' // Change to 'PRODUCTION' for live
            })
        }
        return paymentsClientRef.current
    }

    const getGoogleTransactionInfo = () => {
        return {
            countryCode: 'IN',
            currencyCode: currencyCode,
            totalPriceStatus: 'FINAL',
            totalPrice: totalPrice
        }
    }

    const getGoogleIsReadyToPayRequest = () => {
        return Object.assign(
            {},
            baseRequest,
            {
                allowedPaymentMethods: [baseCardPaymentMethod]
            }
        )
    }

    const getGooglePaymentDataRequest = () => {
        const paymentDataRequest: any = Object.assign({}, baseRequest)
        paymentDataRequest.allowedPaymentMethods = [cardPaymentMethod]
        paymentDataRequest.transactionInfo = getGoogleTransactionInfo()
        paymentDataRequest.merchantInfo = {
            merchantId: '01234567890123456789', // Replace with your Merchant ID
            merchantName: 'YumCart Inc.'
        }
        return paymentDataRequest
    }

    const onGooglePaymentButtonClicked = () => {
        const paymentDataRequest = getGooglePaymentDataRequest()
        const paymentsClient = getGooglePaymentsClient()
        paymentsClient.loadPaymentData(paymentDataRequest)
            .then((paymentData: any) => {
                onPaymentSuccess(paymentData)
            })
            .catch((err: any) => {
                // Handle cancellation cleanly
                if (err.statusCode === "CANCELED" || err.message?.includes("CANCELED") || err.name === "AbortError") {
                    console.info("Google Pay payment cancelled by user")
                    return
                }
                console.error("Google Pay Error:", err)
                onPaymentError(err)
            })
    }

    const createAndAddButton = () => {
        const paymentsClient = getGooglePaymentsClient()
        const button = paymentsClient.createButton({
            onClick: onGooglePaymentButtonClicked
        })
        if (buttonContainerRef.current) {
            buttonContainerRef.current.innerHTML = '' // Clear existing
            buttonContainerRef.current.appendChild(button)
        }
    }

    const onGooglePayLoaded = () => {
        try {
            const paymentsClient = getGooglePaymentsClient()
            paymentsClient.isReadyToPay(getGoogleIsReadyToPayRequest())
                .then((response: any) => {
                    if (response.result) {
                        setIsReadyToPay(true)
                        createAndAddButton()
                    } else {
                        setLoadError("Google Pay is not available on this device/browser.")
                        console.warn("Google Pay isReadyToPay returned false")
                    }
                })
                .catch((err: any) => {
                    console.error("Google Pay isReadyToPay failed", err)
                    setLoadError("Failed to initialize Google Pay.")
                })
        } catch (e) {
            console.error("Error initializing Google Pay client:", e)
        }
    }

    useEffect(() => {
        // Failsafe: if script is already loaded (e.g. navigation back and forth)
        if (window.google?.payments?.api?.PaymentsClient) {
            onGooglePayLoaded()
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <div className="w-full">
            <Script
                src="https://pay.google.com/gp/p/js/pay.js"
                onLoad={onGooglePayLoaded}
            />
            <div ref={buttonContainerRef} className="w-full flex justify-center [&>div]:w-full" />
            {!isReadyToPay && !loadError && <div className="text-center text-gray-400 text-sm">Loading Google Pay...</div>}
            {loadError && (
                <div className="text-center text-gray-400 text-sm bg-gray-50 p-2 rounded">
                    {loadError}
                </div>
            )}
        </div>
    )
}
