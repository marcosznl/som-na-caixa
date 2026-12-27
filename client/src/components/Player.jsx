import { useEffect, useRef, useState } from "react";
import { useYoutubeApi } from "../useYoutubeApi";
import { socket } from "../socket";
import { serverNow } from "../clock";

// Reconcilia o tempo do player com o horário em que a faixa começou no
// servidor. Só chamamos seekTo se o desvio for perceptível, pra não ficar
// dando pulinhos no vídeo por causa de pequenas variações de rede.
const DRIFT_TOLERANCE_SECONDS = 1.5;
const VOLUME_STORAGE_KEY = "som-na-caixa:volume";

function readStoredVolume() {
  try {
    const val = Number(window.localStorage.getItem(VOLUME_STORAGE_KEY));
    if (Number.isFinite(val) && val >= 0 && val <= 100) return val;
  } catch {
    // ignora
  }
  return 80;
}

export default function Player({ currentTrack, isCurrentDj }) {
  const YT = useYoutubeApi();
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const loadedVideoIdRef = useRef(null);
  const [isReady, setIsReady] = useState(false);
  const [justChanged, setJustChanged] = useState(false);
  const [unmuteTrackId, setUnmuteTrackId] = useState(null);
  const [volume, setVolume] = useState(readStoredVolume);
  const [muted, setMuted] = useState(false);
  const [compactMode, setCompactMode] = useState(false);
  const needsUnmute = Boolean(currentTrack && unmuteTrackId === currentTrack.videoId);

  const volumeRef = useRef(volume);
  const mutedRef = useRef(muted);
  useEffect(() => {
    volumeRef.current = volume;
    mutedRef.current = muted;
  }, [volume, muted]);

  const isCurrentDjRef = useRef(isCurrentDj);
  useEffect(() => {
    isCurrentDjRef.current = isCurrentDj;
  }, [isCurrentDj]);

  // Cria o player uma vez que a API estiver disponível.
  useEffect(() => {
    if (!YT || playerRef.current) return;
    playerRef.current = new YT.Player(containerRef.current, {
      height: "100%",
      width: "100%",
      playerVars: { autoplay: 1, controls: 1, rel: 0 },
      events: {
        onReady: (event) => {
          event.target.setVolume(volumeRef.current);
          if (mutedRef.current) event.target.mute();
          setIsReady(true);
        },
        onStateChange: (event) => {
          if (event.data === YT.PlayerState.PLAYING) {
            const blocked = event.target.isMuted() && !mutedRef.current;
            setUnmuteTrackId(blocked ? loadedVideoIdRef.current : null);
          }
          if (event.data === YT.PlayerState.ENDED && isCurrentDjRef.current) {
            socket.emit("track:ended");
          }
        },
      },
    });
  }, [YT]);

  // Aplica volume e mudo sempre que o usuário altera o controle próprio.
  useEffect(() => {
    try {
      window.localStorage.setItem(VOLUME_STORAGE_KEY, String(volume));
    } catch {
      // ignora
    }
    const player = playerRef.current;
    if (!player || !isReady) return;
    player.setVolume(volume);
    if (muted || volume === 0) {
      player.mute();
    } else {
      player.unMute();
    }
  }, [volume, muted, isReady]);

  // Sincroniza o vídeo/posição sempre que a faixa atual muda (ou assim que o
  // player fica pronto, caso a faixa já estivesse tocando quando entramos).
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !isReady) return;

    if (!currentTrack) {
      loadedVideoIdRef.current = null;
      if (player.stopVideo) player.stopVideo();
      return;
    }

    const elapsed = Math.max(0, (serverNow() - currentTrack.startedAt) / 1000);

    if (loadedVideoIdRef.current !== currentTrack.videoId) {
      loadedVideoIdRef.current = currentTrack.videoId;
      player.loadVideoById({ videoId: currentTrack.videoId, startSeconds: elapsed });
      setJustChanged(true);
      const flashTimer = setTimeout(() => setJustChanged(false), 900);
      // Se o navegador bloqueou autoplay com som, mostra o botão pra destravar.
      const autoplayCheck = setTimeout(() => {
        const p = playerRef.current;
        if (!p || !YT || loadedVideoIdRef.current !== currentTrack.videoId) return;
        const st = p.getPlayerState?.();
        const blocked =
          st === YT.PlayerState.UNSTARTED ||
          st === YT.PlayerState.CUED ||
          st === YT.PlayerState.PAUSED ||
          (p.isMuted?.() && !mutedRef.current);
        if (blocked) setUnmuteTrackId(currentTrack.videoId);
      }, 1400);
      return () => {
        clearTimeout(flashTimer);
        clearTimeout(autoplayCheck);
      };
    }

    const drift = Math.abs(player.getCurrentTime() - elapsed);
    if (drift > DRIFT_TOLERANCE_SECONDS) {
      player.seekTo(elapsed, true);
    }
  }, [currentTrack, isReady, YT]);

  // Corrige o "relógio" periodicamente (proteção contra desvio ao longo do tempo).
  useEffect(() => {
    if (!isReady || !currentTrack) return;
    const interval = setInterval(() => {
      const player = playerRef.current;
      if (!player || loadedVideoIdRef.current !== currentTrack.videoId) return;
      const elapsed = Math.max(0, (serverNow() - currentTrack.startedAt) / 1000);
      const drift = Math.abs(player.getCurrentTime() - elapsed);
      if (drift > DRIFT_TOLERANCE_SECONDS) {
        player.seekTo(elapsed, true);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [currentTrack, isReady]);

  function handleActivateSound() {
    const player = playerRef.current;
    if (!player || !currentTrack) return;
    const elapsed = Math.max(0, (serverNow() - currentTrack.startedAt) / 1000);
    setMuted(false);
    player.unMute();
    player.setVolume(volume || 80);
    player.seekTo(elapsed, true);
    player.playVideo();
    setUnmuteTrackId(null);
  }

  function handleResync() {
    const player = playerRef.current;
    if (!player || !currentTrack) return;
    const elapsed = Math.max(0, (serverNow() - currentTrack.startedAt) / 1000);
    player.seekTo(elapsed, true);
    player.playVideo();
    setUnmuteTrackId(null);
  }

  return (
    <div className="player-shell">
      <div
        className={`player${justChanged ? " player--flash" : ""}${
          compactMode && currentTrack ? " player--compact" : ""
        }`}
      >
        <div className="player__frame" ref={containerRef} />
        {!currentTrack && (
          <div className="player__placeholder">Aguardando o DJ escolher uma música…</div>
        )}
        {currentTrack && needsUnmute && (
          <button
            type="button"
            className="player__unmute-overlay"
            onClick={handleActivateSound}
          >
            🔊 Clique para ativar o som
          </button>
        )}
      </div>

      {currentTrack && (
        <div className="player-controls">
          <div className="player-controls__volume">
            <button
              type="button"
              className="player-controls__mute"
              onClick={() => setMuted((prev) => !prev)}
              aria-label={muted || volume === 0 ? "Ativar som" : "Silenciar"}
              title={muted || volume === 0 ? "Ativar som" : "Silenciar"}
            >
              {muted || volume === 0 ? "🔇" : volume < 45 ? "🔉" : "🔊"}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={muted ? 0 : volume}
              onChange={(event) => {
                const next = Number(event.target.value);
                setVolume(next);
                if (next > 0 && muted) setMuted(false);
              }}
              aria-label="Volume"
            />
          </div>
          <div className="player-controls__actions">
            <button
              type="button"
              className="btn btn--small"
              onClick={() => setCompactMode((prev) => !prev)}
              title="Alternar entre vídeo completo e modo só áudio"
            >
              {compactMode ? "Mostrar vídeo" : "Só áudio"}
            </button>
            <button
              type="button"
              className="btn btn--small"
              onClick={handleResync}
              title="Sincronizar com o tempo exato da sala"
            >
              Sincronizar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
