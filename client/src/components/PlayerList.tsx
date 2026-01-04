import { Player } from './GameRoom'
import './PlayerList.css'

interface PlayerListProps {
    players: Player[]
    currentDrawerId: string
}

function PlayerList({ players, currentDrawerId }: PlayerListProps) {
    // Sort by score descending
    const sortedPlayers = [...players].sort((a, b) => b.score - a.score)

    return (
        <div className="player-list">
            <div className="player-list-header">
                <h3 className="player-list-title">Players</h3>
                <span className="player-count">{players.length}</span>
            </div>

            <div className="players">
                {sortedPlayers.map((player, index) => (
                    <div
                        key={player.id}
                        className={`player-item ${player.id === currentDrawerId ? 'drawing' : ''}`}
                    >
                        <div className="player-rank">{index + 1}</div>
                        <div
                            className="player-avatar"
                            style={{ backgroundColor: player.avatar }}
                        />
                        <div className="player-info">
                            <div className="player-name">{player.name}</div>
                            <div className="player-score">{player.score} pts</div>
                        </div>
                        {player.id === currentDrawerId && (
                            <div className="drawing-badge">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M12 19l7-7 3 3-7 7-3-3z" />
                                    <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                                    <path d="M2 2l7.586 7.586" />
                                </svg>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )
}

export default PlayerList
