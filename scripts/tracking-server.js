/* eslint-disable @typescript-eslint/no-require-imports */
const { createServer } = require("node:http")
const { Server } = require("socket.io")

const port = Number(process.env.TRACKING_SOCKET_PORT || 3003)
const token = process.env.TRACKING_SOCKET_TOKEN || ""
const allowedOrigins = (process.env.TRACKING_SOCKET_ALLOWED_ORIGINS || "*")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)

const httpServer = createServer((req, res) => {
    if (req.url === "/health") {
        res.writeHead(200, { "Content-Type": "application/json" })
        res.end(JSON.stringify({ ok: true }))
        return
    }

    res.writeHead(200, { "Content-Type": "text/plain" })
    res.end("YumCart tracking socket server is running.")
})

const io = new Server(httpServer, {
    cors: {
        origin: allowedOrigins.includes("*") ? "*" : allowedOrigins,
        methods: ["GET", "POST"],
    },
    pingInterval: 15000,
    pingTimeout: 10000,
    connectTimeout: 20000,
    allowEIO3: false,
    connectionStateRecovery: {
        maxDisconnectionDuration: 120000,
        skipMiddlewares: true,
    },
})

function isAuthorized(payload) {
    if (!token) return true
    return payload?.token === token
}

function parseOrderId(value) {
    if (typeof value !== "string") return null
    const trimmed = value.trim()
    return trimmed.length > 0 ? trimmed : null
}

function isValidCoordinate(value, min, max) {
    return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max
}

io.on("connection", (socket) => {
    socket.data.lastLocationEventAt = 0

    socket.on("joinOrderRoom", (payload, ack) => {
        const body = typeof payload === "string" ? { orderId: payload } : payload
        const orderId = parseOrderId(body?.orderId)
        if (!orderId || !isAuthorized(body)) {
            socket.emit("trackingError", { message: "Unauthorized room join" })
            if (typeof ack === "function") ack({ ok: false, reason: "unauthorized" })
            return
        }
        socket.join(`order:${orderId}`)
        socket.emit("roomJoined", { orderId, at: new Date().toISOString() })
        if (typeof ack === "function") ack({ ok: true })
    })

    socket.on("driverLocationUpdate", (payload, ack) => {
        if (!isAuthorized(payload)) {
            if (typeof ack === "function") ack({ ok: false, reason: "unauthorized" })
            return
        }

        const orderId = parseOrderId(payload?.orderId)
        const location = payload?.location
        if (!orderId || !location) {
            if (typeof ack === "function") ack({ ok: false, reason: "invalid-payload" })
            return
        }
        if (!isValidCoordinate(location.lat, -90, 90) || !isValidCoordinate(location.lng, -180, 180)) {
            if (typeof ack === "function") ack({ ok: false, reason: "invalid-location" })
            return
        }

        const now = Date.now()
        if (now - socket.data.lastLocationEventAt < 700) {
            if (typeof ack === "function") ack({ ok: false, reason: "rate-limited" })
            return
        }
        socket.data.lastLocationEventAt = now

        io.to(`order:${orderId}`).emit("updateCustomerMap", {
            orderId,
            location: {
                lat: location.lat,
                lng: location.lng,
                heading: location.heading ?? null,
                speed: location.speed ?? null,
            },
            updatedAt: new Date().toISOString(),
        })
        if (typeof ack === "function") ack({ ok: true })
    })
})

httpServer.listen(port, () => {
    console.log(`Tracking socket server running on port ${port}`)
})
