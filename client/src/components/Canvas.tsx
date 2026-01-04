import { useEffect, useRef, useState } from 'react'
import { Socket } from 'socket.io-client'
import './Canvas.css'

interface CanvasProps {
    socket: Socket | null
    roomId: string
    canDraw: boolean
}

interface DrawPoint {
    x: number
    y: number
}

const COLORS = [
    '#FFFFFF', '#000000', '#EF4444', '#F59E0B',
    '#10B981', '#3B82F6', '#8B5CF6', '#EC4899'
]

const BRUSH_SIZES = [2, 5, 10, 15, 20]

function Canvas({ socket, roomId, canDraw }: CanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const [isDrawing, setIsDrawing] = useState(false)
    const [color, setColor] = useState('#000000')
    const [brushSize, setBrushSize] = useState(5)
    const lastPointRef = useRef<DrawPoint | null>(null)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return

        const ctx = canvas.getContext('2d')
        if (!ctx) return

        // Set canvas size
        const resizeCanvas = () => {
            const container = canvas.parentElement
            if (container) {
                canvas.width = container.clientWidth
                canvas.height = container.clientHeight
                ctx.fillStyle = '#FFFFFF'
                ctx.fillRect(0, 0, canvas.width, canvas.height)
            }
        }

        resizeCanvas()
        window.addEventListener('resize', resizeCanvas)

        // Listen for drawing from other players
        socket?.on('draw', (data: {
            x0: number,
            y0: number,
            x1: number,
            y1: number,
            color: string,
            size: number
        }) => {
            drawLine(ctx, data.x0, data.y0, data.x1, data.y1, data.color, data.size)
        })

        socket?.on('clear_canvas', () => {
            ctx.fillStyle = '#FFFFFF'
            ctx.fillRect(0, 0, canvas.width, canvas.height)
        })

        return () => {
            window.removeEventListener('resize', resizeCanvas)
        }
    }, [socket])

    const drawLine = (
        ctx: CanvasRenderingContext2D,
        x0: number,
        y0: number,
        x1: number,
        y1: number,
        strokeColor: string,
        strokeSize: number
    ) => {
        ctx.beginPath()
        ctx.moveTo(x0, y0)
        ctx.lineTo(x1, y1)
        ctx.strokeStyle = strokeColor
        ctx.lineWidth = strokeSize
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.stroke()
        ctx.closePath()
    }

    const getCoordinates = (e: MouseEvent | TouchEvent): DrawPoint | null => {
        const canvas = canvasRef.current
        if (!canvas) return null

        const rect = canvas.getBoundingClientRect()

        if (e instanceof MouseEvent) {
            return {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
            }
        } else if (e instanceof TouchEvent && e.touches.length > 0) {
            return {
                x: e.touches[0].clientX - rect.left,
                y: e.touches[0].clientY - rect.top,
            }
        }

        return null
    }

    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
        if (!canDraw) return

        e.preventDefault()
        setIsDrawing(true)

        const point = getCoordinates(e.nativeEvent as MouseEvent | TouchEvent)
        lastPointRef.current = point
    }

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
        if (!canDraw || !isDrawing) return

        e.preventDefault()

        const canvas = canvasRef.current
        const ctx = canvas?.getContext('2d')
        if (!canvas || !ctx) return

        const point = getCoordinates(e.nativeEvent as MouseEvent | TouchEvent)
        if (!point || !lastPointRef.current) return

        const { x: x0, y: y0 } = lastPointRef.current
        const { x: x1, y: y1 } = point

        // Draw locally
        drawLine(ctx, x0, y0, x1, y1, color, brushSize)

        // Emit to server (normalized coordinates)
        socket?.emit('draw', {
            roomId,
            x0: x0 / canvas.width,
            y0: y0 / canvas.height,
            x1: x1 / canvas.width,
            y1: y1 / canvas.height,
            color,
            size: brushSize,
        })

        lastPointRef.current = point
    }

    const stopDrawing = () => {
        setIsDrawing(false)
        lastPointRef.current = null
    }

    const clearCanvas = () => {
        const canvas = canvasRef.current
        const ctx = canvas?.getContext('2d')
        if (!canvas || !ctx) return

        ctx.fillStyle = '#FFFFFF'
        ctx.fillRect(0, 0, canvas.width, canvas.height)

        socket?.emit('clear_canvas', { roomId })
    }

    return (
        <div className="canvas-container glass">
            {canDraw && (
                <div className="canvas-toolbar">
                    <div className="tool-section">
                        <label className="tool-label">Color</label>
                        <div className="color-picker">
                            {COLORS.map((c) => (
                                <button
                                    key={c}
                                    className={`color-option ${color === c ? 'selected' : ''}`}
                                    style={{ backgroundColor: c }}
                                    onClick={() => setColor(c)}
                                    aria-label={`Select ${c} color`}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="tool-section">
                        <label className="tool-label">Brush Size</label>
                        <div className="size-picker">
                            {BRUSH_SIZES.map((size) => (
                                <button
                                    key={size}
                                    className={`size-option ${brushSize === size ? 'selected' : ''}`}
                                    onClick={() => setBrushSize(size)}
                                >
                                    <div
                                        className="size-preview"
                                        style={{
                                            width: `${size * 2}px`,
                                            height: `${size * 2}px`,
                                            backgroundColor: color
                                        }}
                                    />
                                </button>
                            ))}
                        </div>
                    </div>

                    <button className="btn btn-secondary clear-btn" onClick={clearCanvas}>
                        Clear
                    </button>
                </div>
            )}

            <canvas
                ref={canvasRef}
                className={`drawing-canvas ${!canDraw ? 'disabled' : ''}`}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
            />

            {!canDraw && (
                <div className="canvas-overlay">
                    <p>Watch the artist draw!</p>
                </div>
            )}
        </div>
    )
}

export default Canvas
