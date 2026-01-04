import { useState } from 'react'
import Lobby from './components/Lobby'
import GameRoom from './components/GameRoom'
import './App.css'

export interface Player {
    id: string
    name: string
    avatar: string
    score: number
}

function App() {
    const [gameState, setGameState] = useState<'lobby' | 'game'>('lobby')
    const [roomId, setRoomId] = useState<string>('')
    const [playerName, setPlayerName] = useState<string>('')
    const [playerAvatar, setPlayerAvatar] = useState<string>('#8B5CF6')

    const handleJoinRoom = (name: string, avatar: string, room: string) => {
        setPlayerName(name)
        setPlayerAvatar(avatar)
        setRoomId(room)
        setGameState('game')
    }

    return (
        <div className="app">
            {gameState === 'lobby' ? (
                <Lobby onJoinRoom={handleJoinRoom} />
            ) : (
                <GameRoom
                    roomId={roomId}
                    playerName={playerName}
                    playerAvatar={playerAvatar}
                    onLeaveRoom={() => setGameState('lobby')}
                />
            )}
        </div>
    )
}

export default App
