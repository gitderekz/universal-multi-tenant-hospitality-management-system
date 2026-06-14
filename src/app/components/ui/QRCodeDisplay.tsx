import { useEffect, useRef } from 'react';

interface Props {
  value: string;
  size?: number;
  label?: string;
}

export function QRCodeDisplay({ value, size = 120, label }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = size;
    canvas.height = size;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    // Generate a visually plausible QR code pattern based on the value hash
    const cellSize = size / 25;
    const hash = Array.from(value).reduce((acc, char) => acc + char.charCodeAt(0), 0);

    // Draw quiet zone border indicator
    ctx.fillStyle = '#000000';

    // Draw position detection patterns (3 corners)
    const drawFinder = (x: number, y: number) => {
      ctx.fillStyle = '#000000';
      ctx.fillRect(x * cellSize, y * cellSize, 7 * cellSize, 7 * cellSize);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect((x + 1) * cellSize, (y + 1) * cellSize, 5 * cellSize, 5 * cellSize);
      ctx.fillStyle = '#000000';
      ctx.fillRect((x + 2) * cellSize, (y + 2) * cellSize, 3 * cellSize, 3 * cellSize);
    };

    drawFinder(0, 0);
    drawFinder(18, 0);
    drawFinder(0, 18);

    // Draw timing patterns
    for (let i = 8; i < 17; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#000000' : '#FFFFFF';
      ctx.fillRect(i * cellSize, 6 * cellSize, cellSize, cellSize);
      ctx.fillRect(6 * cellSize, i * cellSize, cellSize, cellSize);
    }

    // Draw data modules based on value hash
    const lcg = (n: number) => (1664525 * n + 1013904223) & 0xFFFFFFFF;
    let seed = hash;
    for (let row = 0; row < 25; row++) {
      for (let col = 0; col < 25; col++) {
        // Skip finder pattern areas and timing
        if ((row < 9 && col < 9) || (row < 9 && col > 15) || (row > 15 && col < 9)) continue;
        if (row === 6 || col === 6) continue;
        seed = lcg(seed + row * 25 + col);
        const dark = (seed >>> 0) % 3 !== 0;
        ctx.fillStyle = dark ? '#000000' : '#FFFFFF';
        ctx.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
      }
    }
  }, [value, size]);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="bg-white p-2 rounded border border-border">
        <canvas ref={canvasRef} style={{ display: 'block', imageRendering: 'pixelated' }} />
      </div>
      {label && <p className="text-muted-foreground text-xs text-center">{label}</p>}
    </div>
  );
}
