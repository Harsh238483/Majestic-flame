import React, { useEffect, useRef, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Home, Search, ArrowLeft } from "lucide-react";
import { Header } from "@/components/Layout/Header";
import { Footer } from "@/components/Layout/Footer";

/**
 * NotFound page (dark theme) with a Chrome-dino–style mini-game.
 * Fixes from v1:
 * - Score uses a ref (scoreRef) so high-score logic is accurate on collision.
 * - resetGame is exposed via resetRef so UI Restart/Start properly reset the canvas state.
 * - jump/duck functions exposed via refs (jumpRef/duckRef) so mobile buttons reliably trigger actions.
 * - The canvas effect is mounted once and uses refs (runningRef/gameOverRef) to avoid stale-closure bugs.
 * - Dark theme applied to container, card, canvas backdrop, and in-canvas drawing for correct contrast.
 */

const NotFound = () => {
  const location = useLocation();

  // UI state
  const [isRunning, setIsRunning] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    try {
      return parseInt(localStorage.getItem("dino_highscore") || "0", 10) || 0;
    } catch (e) {
      return 0;
    }
  });
  const [showInstructions, setShowInstructions] = useState(true);

  // refs for stable cross-scope state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef(0);
  const scoreRef = useRef(0);
  const runningRef = useRef(isRunning);
  const gameOverRef = useRef(isGameOver);
  const resetRef = useRef<() => void>(() => {});
  const jumpRef = useRef<() => void>(() => {});
  const duckRef = useRef<(flag?: boolean) => void>(() => {});

  // sync refs when React state changes (keeps RAF loop authoritative)
  useEffect(() => {
    runningRef.current = isRunning;
  }, [isRunning]);
  useEffect(() => {
    gameOverRef.current = isGameOver;
  }, [isGameOver]);

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  // Game constants
  const GAME = useRef({
    width: 800,
    height: 200,
    gravity: 2200,
    groundY: 0,
    speed: 420,
    obstacleSpawnInterval: 1.25,
  }).current;

  // mount the canvas/game once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // device pixel ratio handling
    let DPR = Math.max(1, window.devicePixelRatio || 1);

    function resize() {
      const parent = canvas.parentElement || document.body;
      const styleW = Math.min(parent.clientWidth - 48, 900);
      const styleH = 200;
      canvas.style.width = `${styleW}px`;
      canvas.style.height = `${styleH}px`;
      canvas.width = Math.round(styleW * DPR);
      canvas.height = Math.round(styleH * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      (GAME as any).width = styleW;
      (GAME as any).height = styleH;
      (GAME as any).groundY = styleH - 28;
    }

    resize();
    window.addEventListener("resize", resize);

    // game state (kept local inside effect for performance)
    const state = {
      player: { x: 48, y: 0, w: 40, h: 40, vy: 0, ducking: false },
      obstacles: [] as Array<{ x: number; y: number; w: number; h: number }>,
      clouds: [] as Array<{ x: number; y: number; w: number; h: number; speed: number }>,
      timeSinceLastObs: 0,
      elapsed: 0,
      speedMultiplier: 1,
    };

    // helpers
    function spawnObstacle() {
      const widths = [18, 28, 36, 52];
      const h = 32;
      const w = widths[Math.floor(Math.random() * widths.length)];
      state.obstacles.push({ x: (GAME as any).width + 40, y: (GAME as any).groundY - h, w, h });
    }
    function spawnCloud() {
      state.clouds.push({ x: (GAME as any).width + 20, y: 20 + Math.random() * 60, w: 48, h: 14, speed: 30 + Math.random() * 40 });
    }

    // rounding helper
    function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    // reset that external UI can call
    function resetGame() {
      state.obstacles = [];
      state.clouds = [];
      state.player.y = (GAME as any).groundY - state.player.h;
      state.player.vy = 0;
      state.player.ducking = false;
      state.timeSinceLastObs = 0;
      state.elapsed = 0;
      state.speedMultiplier = 1;
      scoreRef.current = 0;
      setScore(0);
      setIsGameOver(false);
      setIsRunning(true);
      runningRef.current = true;
      gameOverRef.current = false;
      lastTimeRef.current = 0; // avoid huge dt after reset
    }

    // expose reset/jump/duck to UI via refs
    resetRef.current = resetGame;
    function jump() {
      if (gameOverRef.current) return;
      const onGround = Math.abs(state.player.y - ((GAME as any).groundY - state.player.h)) < 1;
      if (onGround) {
        state.player.vy = -900;
        state.player.ducking = false;
      }
    }
    function duck(flag?: boolean) {
      if (gameOverRef.current) return;
      state.player.ducking = !!flag;
      if (flag) {
        state.player.h = 26;
        state.player.y = Math.min(state.player.y + 14, (GAME as any).groundY - state.player.h);
      } else {
        state.player.h = 40;
      }
    }
    jumpRef.current = jump;
    duckRef.current = duck;

    // input listeners (keyboard + touch)
    function onKeyDown(e: KeyboardEvent) {
      if ((e as any).repeat) return;
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        jump();
      }
      if (e.code === "ArrowDown") duck(true);
      if (e.key === "r" || e.key === "R") {
        if (gameOverRef.current) resetGame();
      }
    }
    function onKeyUp(e: KeyboardEvent) {
      if (e.code === "ArrowDown") duck(false);
    }
    function onTouchStart(e: TouchEvent) {
      if ((e as any).touches && (e as any).touches.length) {
        // interpret tap as jump
        jump();
      }
    }
    function onTouchMove(e: TouchEvent) {
      // optional: allow swiping down to duck
      if (!((e as any).touches && (e as any).touches.length)) return;
      const t = (e as any).touches[0];
      void t;
    }
    function onTouchEnd() {
      duck(false);
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("touchstart", onTouchStart as any, { passive: true } as any);
    canvas.addEventListener("touchmove", onTouchMove as any, { passive: true } as any);
    canvas.addEventListener("touchend", onTouchEnd as any);

    // Start with player placed on ground
    state.player.y = (GAME as any).groundY - state.player.h;

    // main loop (uses refs to check running/gameover)
    function loop(ts: number) {
      if (!lastTimeRef.current) lastTimeRef.current = ts;
      const dt = Math.min(0.05, (ts - lastTimeRef.current) / 1000);
      lastTimeRef.current = ts;

      if (runningRef.current && !gameOverRef.current) {
        state.elapsed += dt;
        state.speedMultiplier = 1 + Math.min(1.8, state.elapsed / 18);
        const speed = (GAME as any).speed * state.speedMultiplier;

        // physics
        state.player.vy += (GAME as any).gravity * dt;
        state.player.y += state.player.vy * dt;
        const groundY = (GAME as any).groundY - state.player.h;
        if (state.player.y > groundY) {
          state.player.y = groundY;
          state.player.vy = 0;
        }

        // spawn obstacles
        state.timeSinceLastObs += dt;
        const spawnInterval = (GAME as any).obstacleSpawnInterval / state.speedMultiplier;
        if (state.timeSinceLastObs > spawnInterval) {
          state.timeSinceLastObs = 0;
          spawnObstacle();
        }

        // clouds
        if (Math.random() < dt * 0.6) spawnCloud();

        // move obstacles & cleanup
        for (let i = state.obstacles.length - 1; i >= 0; i--) {
          const obs = state.obstacles[i];
          obs.x -= speed * dt;
          if (obs.x + obs.w < -40) state.obstacles.splice(i, 1);
        }

        for (let i = state.clouds.length - 1; i >= 0; i--) {
          const c = state.clouds[i];
          c.x -= c.speed * dt;
          if (c.x + c.w < -20) state.clouds.splice(i, 1);
        }

        // collision detection
        for (let i = 0; i < state.obstacles.length; i++) {
          const o = state.obstacles[i];
          const px = state.player.x;
          const py = state.player.y;
          const pw = state.player.w;
          const ph = state.player.h;
          if (px < o.x + o.w && px + pw > o.x && py < o.y + o.h && py + ph > o.y) {
            // collision
            setIsGameOver(true);
            setIsRunning(false);
            gameOverRef.current = true;
            runningRef.current = false;

            // finalize high score using scoreRef which is always up-to-date
            try {
              const finalScore = scoreRef.current || 0;
              const prev = parseInt(localStorage.getItem("dino_highscore") || "0", 10) || 0;
              if (finalScore > prev) {
                localStorage.setItem("dino_highscore", String(finalScore));
                setHighScore(finalScore);
              } else {
                setHighScore(prev);
              }
            } catch (err) {}
            break;
          }
        }

        // update score
        const newScore = Math.floor(scoreRef.current + ((GAME as any).speed * state.speedMultiplier) * dt * 0.02);
        scoreRef.current = newScore;
        setScore(newScore);
      }

      // draw frame (dark theme)
      ctx.clearRect(0, 0, (GAME as any).width, (GAME as any).height);

      // sky (dark gradient)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, (GAME as any).height);
      skyGrad.addColorStop(0, "#071025");
      skyGrad.addColorStop(1, "#071822");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, (GAME as any).width, (GAME as any).height);

      // stars / subtle noise (optional small dots)
      if (Math.random() < 0.02) {
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        const rx = Math.random() * (GAME as any).width;
        const ry = Math.random() * ((GAME as any).height / 2);
        ctx.fillRect(rx, ry, 1.2, 1.2);
      }

      // clouds (lighter on dark bg)
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      state.clouds.forEach((c) => {
        roundRect(ctx, c.x, c.y, c.w, c.h, 8);
        ctx.fill();
      });

      // ground line
      ctx.fillStyle = "#e6eef8";
      ctx.fillRect(0, (GAME as any).groundY + 20, (GAME as any).width, 6);

      // horizon decals (subtle)
      ctx.strokeStyle = "rgba(255,255,255,0.03)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      const dashW = 12;
      let x = -((state.elapsed * 60) % (dashW * 2));
      while (x < (GAME as any).width) {
        ctx.moveTo(x, (GAME as any).groundY + 18);
        ctx.lineTo(x + dashW, (GAME as any).groundY + 18);
        x += dashW * 2;
      }
      ctx.stroke();

      // obstacles (light)
      ctx.fillStyle = "#f8fafc";
      state.obstacles.forEach((o) => {
        ctx.fillRect(o.x, o.y, o.w, o.h);
      });

      // player (blue-ish) with eye
      ctx.save();
      ctx.fillStyle = "#60a5fa"; // lighter blue
      roundRect(ctx, state.player.x, state.player.y, state.player.w, state.player.h, 6);
      ctx.fill();
      ctx.fillStyle = "#071025";
      ctx.fillRect(state.player.x + state.player.w - 12, state.player.y + 8, 6, 6);
      ctx.restore();

      // HUD (score)
      ctx.fillStyle = "#e6eef8";
      ctx.font = "14px ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto";
      ctx.fillText(`Score: ${scoreRef.current}`, (GAME as any).width - 140, 28);
      ctx.fillText(`High: ${highScore}`, (GAME as any).width - 140, 48);

      // game over overlay
      if (gameOverRef.current) {
        ctx.fillStyle = "rgba(2,6,23,0.6)";
        ctx.fillRect(0, 0, (GAME as any).width, (GAME as any).height);
        ctx.fillStyle = "#f8fafc";
        ctx.textAlign = "center";
        ctx.font = "20px ui-sans-serif, system-ui";
        ctx.fillText("Game Over", (GAME as any).width / 2, (GAME as any).height / 2 - 6);
        ctx.font = "12px ui-sans-serif, system-ui";
        ctx.fillText("Press R or Tap Restart", (GAME as any).width / 2, (GAME as any).height / 2 + 18);
        ctx.textAlign = "start";
      }

      rafRef.current = requestAnimationFrame(loop);
    }

    rafRef.current = requestAnimationFrame(loop);

    // cleanup on unmount
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("touchstart", onTouchStart as any);
      canvas.removeEventListener("touchmove", onTouchMove as any);
      canvas.removeEventListener("touchend", onTouchEnd as any);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // UI controls that call the refs exposed by the canvas effect
  function handleStart() {
    setShowInstructions(false);
    // reset then start
    resetRef.current && resetRef.current();
  }
  function handleRestart() {
    resetRef.current && resetRef.current();
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col">
      <Header />
      <main className="container mx-auto px-4 py-12 flex-1 flex items-start justify-center">
        <Card className="w-full max-w-3xl text-center bg-slate-800 text-slate-100">
          <CardContent className="p-6 md:p-10">
            <div className="mb-6">
              <div className="text-6xl font-bold text-amber-400 mb-2">404</div>
              <h1 className="font-serif text-2xl font-bold text-slate-100 mb-2">Page Not Found</h1>
              <p className="text-slate-300 mb-4">The page you're looking for doesn't exist or has been moved.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
              <Link to="/">
                <Button variant="default" size="lg" className="w-full">
                  <Home className="h-4 w-4 mr-2" />
                  Return to Home
                </Button>
              </Link>

              <Link to="/collections">
                <Button variant="outline" className="w-full">
                  <Search className="h-4 w-4 mr-2" />
                  Browse Collections
                </Button>
              </Link>

              <Button variant="ghost" onClick={() => window.history.back()} className="w-full">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Go Back
              </Button>
            </div>

            {/* Game area */}
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <div className="text-sm text-slate-300">Try this little mini-game while you're lost 😄</div>
                <div className="space-x-2">
                  <span className="text-xs text-slate-300">Score: {score}</span>
                  <span className="text-xs text-slate-300">High: {highScore}</span>
                </div>
              </div>

              <div className="relative bg-slate-900 rounded-lg shadow-sm p-3">
                <canvas ref={canvasRef} className="w-full rounded-md block bg-transparent" />

                {/* overlay controls for mobile */}
                <div className="absolute inset-0 pointer-events-none">
                  {showInstructions && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-auto">
                      <div className="bg-slate-800/95 p-4 rounded-lg text-center max-w-xs">
                        <div className="font-semibold mb-2 text-slate-50">How to play</div>
                        <div className="text-sm text-slate-300 mb-2">Space / ↑ to jump — ↓ to duck. Tap to jump on mobile. Press R to restart.</div>
                        <div className="flex gap-2 justify-center">
                          <Button size="sm" onClick={handleStart}>Start</Button>
                          <Button size="sm" variant="ghost" onClick={() => setShowInstructions(false)}>Hide</Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Mobile quick buttons */}
              <div className="mt-3 flex items-center justify-center gap-3 md:hidden">
                <button
                  aria-label="Jump"
                  onClick={() => jumpRef.current && jumpRef.current()}
                  className="px-4 py-2 bg-amber-400 text-black rounded-md shadow"
                >
                  Jump
                </button>

                <button
                  aria-label="Duck"
                  onMouseDown={() => duckRef.current && duckRef.current(true)}
                  onMouseUp={() => duckRef.current && duckRef.current(false)}
                  onTouchStart={() => duckRef.current && duckRef.current(true)}
                  onTouchEnd={() => duckRef.current && duckRef.current(false)}
                  className="px-4 py-2 bg-slate-700 text-slate-100 rounded-md shadow"
                >
                  Duck
                </button>

                <button
                  onClick={handleRestart}
                  className="px-4 py-2 bg-slate-100 text-slate-900 rounded-md text-sm"
                >
                  Restart
                </button>
              </div>

            </div>

            <div className="mt-6 pt-4 border-t border-slate-700">
              <p className="text-xs text-slate-400">Attempted to access: <code className="bg-slate-800 px-2 py-1 rounded text-xs">{location.pathname}</code></p>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
