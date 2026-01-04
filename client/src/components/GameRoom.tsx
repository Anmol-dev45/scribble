import { useEffect, useRef, useState } from 'react'
import { io, Socket } from 'socket.io-client'
import Canvas from './Canvas'
import Chat from './Chat'
import PlayerList from './PlayerList'
import './GameRoom.css'

interface GameRoomProps {
    roomId: string
    playerName: string
    playerAvatar: string
    onLeaveRoom: () => void
}

export interface Player {
    id: string
    name: string
    avatar: string
    score: number
}

export interface ChatMessage {
    id: string
    playerId: string
    playerName: string
    message: string
    isCorrect?: boolean
    isSystem?: boolean
}

function GameRoom({ roomId, playerName, playerAvatar, onLeaveRoom }: GameRoomProps) {
    const [socket, setSocket] = useState<Socket | null>(null)
    const [players, setPlayers] = useState<Player[]>([])
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [currentWord, setCurrentWord] = useState<string>('')
    const [isDrawing, setIsDrawing] = useState(false)
    const [currentDrawer, setCurrentDrawer] = useState<string>('')
    const [timeLeft, setTimeLeft] = useState<number>(80)
    const [roundNumber, setRoundNumber] = useState<number>(1)

    useEffect(() => {
        // Connect to server
        const newSocket = io('http://localhost:3001')
        setSocket(newSocket)

        // Join room
        newSocket.emit('join_room', {
            roomId,
            playerName,
            playerAvatar,
        })

        // Listen for events
        newSocket.on('room_joined', (data: { players: Player[], playerId: string }) => {
            setPlayers(data.players)
        })

        newSocket.on('player_joined', (data: { player: Player }) => {
            setPlayers(prev => [...prev, data.player])
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                playerId: 'system',
                playerName: 'System',
                message: `${data.player.name} joined the game!`,
                isSystem: true,
            }])
        })

        newSocket.on('player_left', (data: { playerId: string, playerName: string }) => {
            setPlayers(prev => prev.filter(p => p.id !== data.playerId))
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                playerId: 'system',
                playerName: 'System',
                message: `${data.playerName} left the game.`,
                isSystem: true,
            }])
        })

        newSocket.on('round_start', (data: {
            drawerId: string,
            word: string,
            wordHint: string,
            round: number
        }) => {
            setCurrentDrawer(data.drawerId)
            setRoundNumber(data.round)
            setTimeLeft(80)

            if (newSocket.id === data.drawerId) {
                setCurrentWord(data.word)
                setIsDrawing(true)
            } else {
                setCurrentWord(data.wordHint)
                setIsDrawing(false)
            }
        })

        newSocket.on('timer_update', (data: { timeLeft: number }) => {
            setTimeLeft(data.timeLeft)
        })

        newSocket.on('chat_message', (data: ChatMessage) => {
            setMessages(prev => [...prev, data])
        })

        newSocket.on('correct_guess', (data: { playerId: string, playerName: string }) => {
            setPlayers(prev => prev.map(p =>
                p.id === data.playerId ? { ...p, score: p.score + 100 } : p
            ))
        })

        newSocket.on('round_end', (data: { word: string, scores: Record<string, number> }) => {
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                playerId: 'system',
                playerName: 'System',
                message: `Round ended! The word was: ${data.word}`,
                isSystem: true,
            }])

            setPlayers(prev => prev.map(p => ({
                ...p,
                score: data.scores[p.id] || p.score
            })))
        })

        return () => {
            newSocket.close()
        }
    }, [roomId, playerName, playerAvatar])

    const handleSendMessage = (message: string) => {
        if (socket && message.trim()) {
            socket.emit('chat_message', {
                roomId,
                message: message.trim(),
            })
        }
    }

    const handleStartGame = () => {
        if (socket) {
            socket.emit('start_game', { roomId })
        }
    }

    return (
        <div className="game-room">
            <div className="game-header glass">
                <div className="game-info">
                    <div className="room-code">
                        <span className="label">Room:</span>
                        <span className="code">{roomId}</span>
                    </div>
                    <div className="round-info">
                        <span className="label">Round {roundNumber}</span>
                    </div>
                    <div className="timer">
                        <span className="time">{timeLeft}s</span>
                    </div>
                </div>
                <button className="btn btn-secondary leave-btn" onClick={onLeaveRoom}>
                    Leave
                </button>
            </div>

            <div className="game-content">
                <aside className="players-sidebar glass">
                    <PlayerList players={players} currentDrawerId={currentDrawer} />
                    {players.length >= 2 && !currentDrawer && (
                        <button className="btn btn-primary start-game-btn" onClick={handleStartGame}>
                            Start Game
                        </button>
                    )}
                </aside>

                <main className="game-main">
                    <div className="word-display glass">
                        {currentWord || 'Waiting for game to start...'}
                    </div>
                    <Canvas
                        socket={socket}
                        roomId={roomId}
                        canDraw={isDrawing}
                    />
                </main>

                <aside className="chat-sidebar glass">
                    <Chat
                        messages={messages}
                        onSendMessage={handleSendMessage}
                        canGuess={!isDrawing && currentDrawer !== ''}
                    />
                </aside>
            </div>
        </div>
    )
}

export default GameRoom
