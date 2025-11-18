// websocket.js
import { Server } from 'socket.io'

let ioInstance = null

export function initWebSocket(server) {
    ioInstance = new Server(server, {
        cors: {
            origin: 'http://localhost:3000',
            methods: ['GET', 'POST'],
        },
    })

    ioInstance.on('connection', (socket) => {
        console.log('✅ Socket connected:', socket.id)

        // join room by userId from query param
        const userId = socket.handshake.query.userId
        if (userId) {
            socket.join(userId)
            console.log(`👤 User ${userId} joined room`)
        }

        socket.on('disconnect', () => {
            console.log('❌ Socket disconnected:', socket.id)
        })
    })

    return ioInstance
}

export function getIo() {
    if (!ioInstance) {
        throw new Error('Socket.io not initialized!')
    }
    return ioInstance
}
