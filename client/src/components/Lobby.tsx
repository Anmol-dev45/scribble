import { useState } from 'react'
import './Lobby.css'

interface LobbyProps {
    onJoinRoom: (name: string, avatar: string, roomId: string) => void
}

const AVATAR_COLORS = [
    '#8B5CF6', '#EC4899', '#F59E0B', '#10B981',
    '#3B82F6', '#EF4444', '#14B8A6', '#F97316'
]

function Lobby({ onJoinRoom }: LobbyProps) {
    const [playerName, setPlayerName] = useState('')
    const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_COLORS[0])
    const [roomId, setRoomId] = useState('')
    const [mode, setMode] = useState<'create' | 'join'>('create')

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (playerName.trim()) {
            const finalRoomId = mode === 'create'
                ? Math.random().toString(36).substring(2, 8).toUpperCase()
                : roomId
            onJoinRoom(playerName.trim(), selectedAvatar, finalRoomId)
        }
    }

    return (
        <div className="lobby fade-in">
            <div className="lobby-container glass">
                <div className="lobby-header">
                    <h1 className="lobby-title gradient-text">Scribble</h1>
                    <p className="lobby-subtitle">Draw, Guess & Have Fun!</p>
                </div>

                <form onSubmit={handleSubmit} className="lobby-form">
                    <div className="form-group">
                        <label htmlFor="playerName" className="form-label">Your Name</label>
                        <input
                            id="playerName"
                            type="text"
                            className="input"
                            placeholder="Enter your name..."
                            value={playerName}
                            onChange={(e) => setPlayerName(e.target.value)}
                            maxLength={20}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Choose Avatar Color</label>
                        <div className="avatar-selector">
                            {AVATAR_COLORS.map((color) => (
                                <button
                                    key={color}
                                    type="button"
                                    className={`avatar-option ${selectedAvatar === color ? 'selected' : ''}`}
                                    style={{ backgroundColor: color }}
                                    onClick={() => setSelectedAvatar(color)}
                                    aria-label={`Select ${color} avatar`}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="form-group">
                        <div className="mode-selector">
                            <button
                                type="button"
                                className={`mode-btn ${mode === 'create' ? 'active' : ''}`}
                                onClick={() => setMode('create')}
                            >
                                Create Room
                            </button>
                            <button
                                type="button"
                                className={`mode-btn ${mode === 'join' ? 'active' : ''}`}
                                onClick={() => setMode('join')}
                            >
                                Join Room
                            </button>
                        </div>
                    </div>

                    {mode === 'join' && (
                        <div className="form-group fade-in">
                            <label htmlFor="roomId" className="form-label">Room Code</label>
                            <input
                                id="roomId"
                                type="text"
                                className="input"
                                placeholder="Enter room code..."
                                value={roomId}
                                onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                                maxLength={6}
                                required
                            />
                        </div>
                    )}

                    <button type="submit" className="btn btn-primary lobby-submit">
                        {mode === 'create' ? 'Create & Join' : 'Join Room'}
                    </button>
                </form>

                <div className="lobby-footer">
                    <p className="footer-text">
                        Invite friends to play together in real-time!
                    </p>
                </div>
            </div>
        </div>
    )
}

export default Lobby
