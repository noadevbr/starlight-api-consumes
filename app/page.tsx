'use client';

import { useState } from "react";
import type { NextPage } from "next";
import Image from "next/image";
import {
  fetchSkinInfo,
  fetchSkinRender,
  RenderTypes,
  RenderCrops
} from "starlightskinapi";
import styles from "./page.module.css";

type SkinInfo = {
  playerUUID?: string;
  skinUrl?: string;
  userCape?: string;
  skinTextureWidth?: number;
  skinTextureHeight?: number;
};

const renderTypes = [
  RenderTypes.Default,
  RenderTypes.Marching,
  RenderTypes.Walking,
  RenderTypes.Crouching,
  RenderTypes.Crossed,
  RenderTypes.CrissCross,
  RenderTypes.Cheering,
  RenderTypes.Head,
  RenderTypes.Sleeping,
  RenderTypes.Pointing,
  RenderTypes.Ornament
] as const;

const Home: NextPage = () => {
  const [player, setPlayer] = useState("");
  const [info, setInfo] = useState<SkinInfo | null>(null);
  const [renders, setRenders] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFetch = async () => {
    if (!player.trim()) return;

    setLoading(true);
    setError(null);
    setInfo(null);
    setRenders({});

    try {
      const data = await fetchSkinInfo(player);

      if (!data.success) throw new Error(data.error || "skin nao encontrada");

      setInfo({
        playerUUID: data.playerUUID,
        skinUrl: data.skinUrl,
        userCape: data.userCape,
        skinTextureWidth: data.skinTextureWidth,
        skinTextureHeight: data.skinTextureHeight,
      });

      const results: Record<string, string> = {};
      const promises = renderTypes.map(async (pose) => {
        try {
          const res = await fetchSkinRender(player, { type: pose, crop: RenderCrops.Full });
          results[pose] = res.success ? res.url : `erro na render: ${res.error}`;
        } catch (err) {
          results[pose] = `crash: ${pose}: ${(err as Error).message}`;
        }
      });

      await Promise.all(promises);
      setRenders(results);
    } catch (err) {
      setError((err as Error).message || "Erro inesperado!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>StarLight Skin API Consume</h1>

      <div className={styles.inputSection}>
        <input
          type="text"
          placeholder="digite o nick do jogador"
          value={player}
          onChange={(e) => setPlayer(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleFetch()}
          className={styles.input}
        />
        <button
          onClick={handleFetch}
          disabled={loading || !player.trim()}
          className={styles.button}
          type="button"
        >
          {loading ? "Carregando..." : "Buscar"}
        </button>
      </div>

      {error && <p className={styles.error}>⚠️ {error}</p>}

      {info && (
        <div className={styles.infoBox}>
          <h2>informações do player</h2>

          <p><strong>UUID:</strong> {info.playerUUID || "?"}</p>

          <p>
            <strong>Skin:</strong>{" "}
            {info.skinUrl ? (
              <a href={info.skinUrl} target="_blank" rel="noopener noreferrer">
                Ver skin
              </a>
            ) : (
              "Nenhuma"
            )}
          </p>

          <p>
            <strong>Capa:</strong>{" "}
            {info.userCape ? (
              <a href={info.userCape} target="_blank" rel="noopener noreferrer">
                Ver capa
              </a>
            ) : (
              "Nenhuma"
            )}
          </p>

          <p>
            <strong>Textura:</strong>{" "}
            {info.skinTextureWidth}x{info.skinTextureHeight}
          </p>

          <h3>Renders</h3>
          <div className={styles.renderGrid}>
            {Object.entries(renders).map(([pose, url]) => (
              <div key={pose} className={styles.renderCard}>
                <strong>{pose}</strong>
                {url.startsWith("Erro") ? (
                  <p className={styles.errorText}>{url}</p>
                ) : (
                  <Image
                    src={url}
                    alt={`Render da pose ${pose}`}
                    width={180}
                    height={360}
                    className={styles.image}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
