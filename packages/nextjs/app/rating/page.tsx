"use client";

import { useState } from "react";
import type { NextPage } from "next";
import { isAddress } from "viem";
import { useAccount } from "wagmi";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

function getLevelTitle(level: number): string {
  if (level === 0) return "Новичок";
  if (level <= 2) return "Ученик";
  if (level <= 5) return "Опытный";
  return "Эксперт";
}

function getLevelEmoji(level: number): string {
  if (level === 0) return "🌱";
  if (level <= 2) return "📚";
  if (level <= 5) return "⚔️";
  return "🏆";
}

const RatingPage: NextPage = () => {
  const { address: connectedAddress } = useAccount();

  const [readAddress, setReadAddress] = useState("");
  const [writeAddress, setWriteAddress] = useState("");
  const [pointsAmount, setPointsAmount] = useState("");

  const validReadAddress = isAddress(readAddress) ? readAddress : undefined;
  const validWriteAddress = isAddress(writeAddress) ? writeAddress : undefined;

  const { data: userPoints } = useScaffoldReadContract({
    contractName: "RatingSystem",
    functionName: "getPoints",
    args: [validReadAddress as `0x${string}`],
    query: { enabled: !!validReadAddress },
  });

  const { data: userLevel } = useScaffoldReadContract({
    contractName: "RatingSystem",
    functionName: "getLevel",
    args: [validReadAddress as `0x${string}`],
    query: { enabled: !!validReadAddress },
  });

  const { data: contractOwner } = useScaffoldReadContract({
    contractName: "RatingSystem",
    functionName: "owner",
  });

  const { writeContractAsync, isMining } = useScaffoldWriteContract({
    contractName: "RatingSystem",
  });

  const isOwner = connectedAddress && contractOwner && connectedAddress.toLowerCase() === contractOwner.toLowerCase();

  const points = userPoints !== undefined ? Number(userPoints) : null;
  const level = userLevel !== undefined ? Number(userLevel) : null;
  const progressInLevel = points !== null ? points % 100 : 0;

  const handleAddPoints = async () => {
    if (!validWriteAddress || !pointsAmount) return;
    const amount = BigInt(pointsAmount);
    if (amount <= 0n) return;

    await writeContractAsync({
      functionName: "addPoints",
      args: [validWriteAddress, amount],
    });
  };

  return (
    <div className="min-h-screen bg-base-200">
      <div className="container mx-auto px-4 py-10 max-w-2xl">
        <h1 className="text-4xl font-bold text-center mb-2">RatingChain</h1>
        <p className="text-center text-base-content/60 mb-10">Децентрализованная система рейтинга</p>

        {/* Секция чтения */}
        <div className="card bg-base-100 shadow-xl mb-6">
          <div className="card-body">
            <h2 className="card-title text-xl">Проверить рейтинг</h2>
            <div className="form-control">
              <label className="label">
                <span className="label-text">Адрес пользователя</span>
              </label>
              <input
                type="text"
                placeholder="0x..."
                className="input input-bordered w-full"
                value={readAddress}
                onChange={e => setReadAddress(e.target.value)}
              />
            </div>

            {points !== null && level !== null && validReadAddress && (
              <div className="mt-4">
                <div className="flex items-center gap-4 mb-3">
                  <span className="text-5xl">{getLevelEmoji(level)}</span>
                  <div>
                    <div className="text-2xl font-bold">
                      Уровень {level} — {getLevelTitle(level)}
                    </div>
                    <div className="text-base-content/60">{points} очков всего</div>
                  </div>
                </div>

                <div className="w-full">
                  <div className="flex justify-between text-sm mb-1">
                    <span>Прогресс до следующего уровня</span>
                    <span>{progressInLevel}/100 очков</span>
                  </div>
                  <progress className="progress progress-primary w-full" value={progressInLevel} max={100} />
                </div>
              </div>
            )}

            {readAddress && !isAddress(readAddress) && (
              <div className="alert alert-error mt-2">
                <span>Некорректный адрес</span>
              </div>
            )}
          </div>
        </div>

        {/* Секция записи — только для owner */}
        {isOwner && (
          <div className="card bg-base-100 shadow-xl">
            <div className="card-body">
              <h2 className="card-title text-xl">Начислить очки</h2>
              <p className="text-sm text-base-content/60">Доступно только владельцу контракта</p>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">Адрес получателя</span>
                </label>
                <input
                  type="text"
                  placeholder="0x..."
                  className="input input-bordered w-full"
                  value={writeAddress}
                  onChange={e => setWriteAddress(e.target.value)}
                />
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">Количество очков</span>
                </label>
                <input
                  type="number"
                  placeholder="100"
                  min="1"
                  className="input input-bordered w-full"
                  value={pointsAmount}
                  onChange={e => setPointsAmount(e.target.value)}
                />
              </div>

              <button
                className="btn btn-primary mt-2"
                disabled={!validWriteAddress || !pointsAmount || Number(pointsAmount) <= 0 || isMining}
                onClick={handleAddPoints}
              >
                {isMining ? (
                  <>
                    <span className="loading loading-spinner loading-sm" />
                    Ожидание подтверждения...
                  </>
                ) : (
                  "Начислить очки"
                )}
              </button>

              {writeAddress && !isAddress(writeAddress) && (
                <div className="alert alert-error mt-2">
                  <span>Некорректный адрес</span>
                </div>
              )}
            </div>
          </div>
        )}

        {!connectedAddress && (
          <div className="alert alert-info mt-6">
            <span>Подключите кошелёк через кнопку в шапке страницы</span>
          </div>
        )}

        {connectedAddress && !isOwner && (
          <div className="card bg-base-100 shadow-xl">
            <div className="card-body text-center text-base-content/50">
              <p>Начисление очков доступно только владельцу контракта</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RatingPage;
