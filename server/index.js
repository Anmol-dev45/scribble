import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import { getRandomWord, getWordHint } from './words.js'

const app = express()
app.use(cors())

const httpServer = createServer(app)
const io = new Server(httpServer, {
    cors: {
        origin: 'http://localhost:3000',
        methods: ['GET', 'POST']
    }
})

// Game state
const rooms = new Map()

// Room structure:
// {
//   id: string,
//   players: Map<socketId, { id, name, avatar, score }>,
//   currentWord: string,
//   currentDrawer: string,
//   round: number,
//   maxRounds: number,
//   timer: NodeJS.Timeout,
//   timeLeft: number,
//   guessedPlayers: Set<string>,
//   drawingData: []
// }

io.on('connection', (socket) => {
    console.log('User connected:', socket.id)

    socket.on('join_room', ({ roomId, playerName, playerAvatar }) => {
        socket.join(roomId)

        if (!rooms.has(roomId)) {
            rooms.set(roomId, {
                id: roomId,
                players: new Map(),
                currentWord: '',
                currentDrawer: '',
                round: 0,
                maxRounds: 3,
                timer: null,
                timeLeft: 80,
                guessedPlayers: new Set(),
                drawingData: []
            })
        }

        const room = rooms.get(roomId)
        room.players.set(socket.id, {
            id: socket.id,
            name: playerName,
            avatar: playerAvatar,
            score: 0
        })

        // Send current players to the new player
        socket.emit('room_joined', {
            players: Array.from(room.players.values()),
            playerId: socket.id
        })

        // Notify others
        socket.to(roomId).emit('player_joined', {
            player: room.players.get(socket.id)
        })

        console.log(`${playerName} joined room ${roomId}`)
    })

    socket.on('start_game', ({ roomId }) => {
        const room = rooms.get(roomId)
        if (!room || room.players.size < 2) return

        startNewRound(roomId)
    })

    socket.on('draw', ({ roomId, x0, y0, x1, y1, color, size }) => {
        const room = rooms.get(roomId)
        if (!room || room.currentDrawer !== socket.id) return

        // Broadcast to others (denormalize coordinates on client side)
        socket.to(roomId).emit('draw', { x0, y0, x1, y1, color, size })
    })

    socket.on('clear_canvas', ({ roomId }) => {
        const room = rooms.get(roomId)
        if (!room || room.currentDrawer !== socket.id) return

        socket.to(roomId).emit('clear_canvas')
    })

    socket.on('chat_message', ({ roomId, message }) => {
        const room = rooms.get(roomId)
        if (!room) return

        const player = room.players.get(socket.id)
        if (!player) return

        // Check if it's the correct answer
        if (
            room.currentWord &&
            socket.id !== room.currentDrawer &&
            !room.guessedPlayers.has(socket.id) &&
            message.toLowerCase().trim() === room.currentWord.toLowerCase()
        ) {
            // Correct guess!
            room.guessedPlayers.add(socket.id)

            const points = Math.max(50, 100 - (80 - room.timeLeft) * 2)
            player.score += points

            io.to(roomId).emit('chat_message', {
                id: Date.now().toString(),
                playerId: socket.id,
                playerName: player.name,
                message: 'guessed the word!',
                isCorrect: true
            })

            io.to(roomId).emit('correct_guess', {
                playerId: socket.id,
                playerName: player.name
            })

            // If all players guessed, end round early
            if (room.guessedPlayers.size === room.players.size - 1) {
                endRound(roomId)
            }
        } else {
            // Regular chat message
            io.to(roomId).emit('chat_message', {
                id: Date.now().toString(),
                playerId: socket.id,
                playerName: player.name,
                message: message
            })
        }
    })

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id)

        // Find and remove player from all rooms
        rooms.forEach((room, roomId) => {
            if (room.players.has(socket.id)) {
                const player = room.players.get(socket.id)
                room.players.delete(socket.id)

                socket.to(roomId).emit('player_left', {
                    playerId: socket.id,
                    playerName: player.name
                })

                // If drawer left, end round
                if (room.currentDrawer === socket.id) {
                    endRound(roomId)
                }

                // Clean up empty rooms
                if (room.players.size === 0) {
                    if (room.timer) clearInterval(room.timer)
                    rooms.delete(roomId)
                }
            }
        })
    })
})

function startNewRound(roomId) {
    const room = rooms.get(roomId)
    if (!room) return

    room.round++
    if (room.round > room.maxRounds) {
        // Game over
        io.to(roomId).emit('game_over', {
            players: Array.from(room.players.values())
        })
        return
    }

    // Select next drawer (round-robin)
    const playerIds = Array.from(room.players.keys())
    const drawerIndex = (room.round - 1) % playerIds.length
    room.currentDrawer = playerIds[drawerIndex]

    // Select random word
    room.currentWord = getRandomWord()
    room.timeLeft = 80
    room.guessedPlayers.clear()

    // Clear timer if exists
    if (room.timer) clearInterval(room.timer)

    // Notify players
    io.to(roomId).emit('round_start', {
        drawerId: room.currentDrawer,
        word: room.currentWord,
        wordHint: getWordHint(room.currentWord),
        round: room.round
    })

    // Start timer
    room.timer = setInterval(() => {
        room.timeLeft--

        io.to(roomId).emit('timer_update', {
            timeLeft: room.timeLeft
        })

        if (room.timeLeft <= 0) {
            endRound(roomId)
        }
    }, 1000)
}

function endRound(roomId) {
    const room = rooms.get(roomId)
    if (!room) return

    if (room.timer) {
        clearInterval(room.timer)
        room.timer = null
    }

    const scores = {}
    room.players.forEach((player, id) => {
        scores[id] = player.score
    })

    io.to(roomId).emit('round_end', {
        word: room.currentWord,
        scores
    })

    // Start next round after delay
    setTimeout(() => {
        startNewRound(roomId)
    }, 5000)
}

const PORT = 3001
httpServer.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
})
