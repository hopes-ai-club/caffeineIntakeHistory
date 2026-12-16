"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useIntakeRecords } from "@/hooks/useIntakeRecords";
import { useSettings } from "@/hooks/useSettings";
import { useNow } from "@/hooks/useNow";
import {
  HALF_LIFE_HOURS, calculateResidualMg, sampleResidualCurve, findResidualPeak,
  calculateBedtimeResidualMg, getLastCupTimeResult, type LastCupTimeResult,
} from "@/lib/caffeine";
import { formatTime, getBedtime, startOfDay } from "@/lib/datetime";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const displayMg = (mg: number) => Math.round(mg).toLocaleString("ja-JP");
/** ホームのカットオフ・バナーと同じ仮設定（追加1杯・就寝時残量目標）。lib側の計算は再利用するが、定数はHome（3-1）側が非exportのため複製する。 */
const CUTOFF_CUP_MG = 90;
const CUTOFF_TARGET_MG = 50;

function unavailableCutoffMessage(result: Extract<LastCupTimeResult, { status: "unavailable" }>, dailyLimitMg: number): string {
  switch (result.reason) {
    case "bedtime-passed": return "今日の就寝時刻を過ぎています。これからのカフェイン摂取は控えるのがおすすめです。";
    case "daily-limit-exceeded": return `これから${CUTOFF_CUP_MG}mg以上のカフェインを摂取すると、今日の摂取量が設定上限の${dailyLimitMg}mgを超過します。`;
    case "bedtime-target-reached": return `現時点で、就寝時の推定残量は目標の${CUTOFF_TARGET_MG}mg以上です。今日は追加の摂取を控えるのがおすすめです。`;
    case "cutoff-passed": return `就寝時の推定残量が${CUTOFF_TARGET_MG}mg以下となる目安摂取時刻を過ぎています。`;
  }
}
/** カーブの表示範囲。ホーム・詳細で共通の仕様（当日06:00〜翌日02:00、5分刻み）。 */
const CURVE_START_HOUR = 6;
const CURVE_END_HOUR = 26;
const CURVE_INTERVAL_MINUTES = 5;

const VB_WIDTH = 320;
const CHART_TOP = 18;
const CHART_BOTTOM = 178;
const LABEL_GAP = 5;
const HEADROOM = 1.15;

export interface ResidualCardProps {
  /** 開閉状態。閉じている間は非表示・非操作にする。 */
  open: boolean;
  /** ホームと同じ集計時刻。省略時は共有時計を使う。 */
  now?: Date;
  /** 閉じる操作（戻るボタン・Esc）を呼び出し側へ通知する。 */
  onClose: () => void;
}

/** 体内残量の詳細をボトムシートで表示する。 */
export default function ResidualCard({ open, onClose, now: suppliedNow }: ResidualCardProps) {
  const intake = useIntakeRecords();
  const preferences = useSettings();
  const clock = useNow();
  const now = suppliedNow ?? clock;

  useEffect(() => {
    if (!open) return;
    function handleKeydown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeydown);
    return () => document.removeEventListener("keydown", handleKeydown);
  }, [open, onClose]);

  const loading = !now || intake.status === "loading" || preferences.status === "loading";
  const broken = intake.status === "error" || preferences.status === "error";
  const ready = !loading && !broken;

  const records = intake.records;
  const settings = preferences.settings;

  const curveStart = ready ? new Date(startOfDay(now!).getTime() + CURVE_START_HOUR * 3_600_000) : null;
  const curveEnd = ready ? new Date(startOfDay(now!).getTime() + CURVE_END_HOUR * 3_600_000) : null;
  const curve = ready ? sampleResidualCurve(records, curveStart!, curveEnd!, CURVE_INTERVAL_MINUTES) : [];
  const peak = ready ? findResidualPeak(curve) : null;
  const current = ready ? calculateResidualMg(records, now!) : 0;
  const bedtime = ready ? getBedtime(now!, settings.bedtime) : null;
  const bedtimeResidual = ready ? calculateBedtimeResidualMg(records, settings, now!) : 0;
  const cutoff = ready ? getLastCupTimeResult(records, settings, CUTOFF_CUP_MG, CUTOFF_TARGET_MG, now!) : null;

  const chartMaxMg = ready ? Math.max(peak?.residualMg ?? 0, settings.dailyLimitMg, 1) * HEADROOM : 1;
  const mapX = (at: number) => ((at - curveStart!.getTime()) / (curveEnd!.getTime() - curveStart!.getTime())) * VB_WIDTH;
  const mapY = (mg: number) => CHART_BOTTOM - Math.max(0, Math.min(1, mg / chartMaxMg)) * (CHART_BOTTOM - CHART_TOP);
  const inRange = (at: number) => ready && at >= curveStart!.getTime() && at <= curveEnd!.getTime();

  const linePath = ready
    ? curve.map((point, index) => `${index === 0 ? "M" : "L"}${mapX(Date.parse(point.at)).toFixed(1)},${mapY(point.residualMg).toFixed(1)}`).join(" ")
    : "";
  const areaPath = ready && curve.length > 0
    ? `${linePath} L${VB_WIDTH},${CHART_BOTTOM} L0,${CHART_BOTTOM} Z`
    : "";

  const nowX = ready && inRange(now!.getTime()) ? mapX(now!.getTime()) : null;
  const bedtimeX = ready && bedtime && inRange(bedtime.getTime()) ? mapX(bedtime.getTime()) : null;
  const limitY = ready ? mapY(settings.dailyLimitMg) : 0;

  const xTicks = ready
    ? Array.from({ length: 6 }, (_, i) => new Date(curveStart!.getTime() + (i / 5) * (curveEnd!.getTime() - curveStart!.getTime())))
    : [];

  return (
    <div
      role="presentation"
      aria-hidden={!open}
      inert={!open}
      className={`fixed inset-0 z-50 flex flex-col justify-end bg-bg-overlay transition-opacity duration-[240ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="residual-card-title"
        className={`mx-auto flex max-h-[92dvh] min-h-[min(60dvh,480px)] w-full flex-col rounded-t-radius-30 border-t border-border-subtle bg-bg-base px-space-20 pt-space-20 pb-[max(22px,env(safe-area-inset-bottom))] transition-transform duration-[240ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none min-[600px]:max-w-[420px] ${open ? "translate-y-0" : "translate-y-full"}`}
      >
        <span aria-hidden="true" className="mb-space-12 h-space-4 w-11 shrink-0 self-center rounded-radius-99 bg-border-strong" />
        <header className="mb-space-24 flex shrink-0 flex-wrap items-center justify-between gap-space-8">
          <h1 id="residual-card-title" className="text-size-26 font-semibold tracking-[-0.01em]">体内残量</h1>
          <div className="flex items-center gap-space-14">
            <span className="font-mono text-size-13 text-text-tertiary">半減期 {HALF_LIFE_HOURS.toFixed(1)}h</span>
            <button type="button" onClick={onClose} className={`min-h-11 rounded-radius-5 text-size-15 text-text-tertiary ${focus}`}>閉じる</button>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {broken ? (
            <p role="alert" className="rounded-radius-18 border border-danger bg-danger-soft p-space-16 text-size-14 text-danger">
              記録または設定を読み込めませんでした。データを確認できないため、詳細を表示できません。再読み込みしてお試しください。
            </p>
          ) : loading ? (
            <p role="status" className="text-size-14 text-text-secondary">読み込み中…</p>
          ) : (
            <>
              <div className="mb-space-4 flex items-end gap-space-8">
                <span className="font-mono text-size-64 leading-[0.85] tracking-[-0.02em] text-accent">{displayMg(current)}</span>
                <span className="pb-space-6 font-mono text-size-17 text-text-tertiary">mg</span>
              </div>
              {peak && peak.residualMg > 0 && (
                <p className="mb-space-20 text-size-14 text-text-secondary">
                  ピークは <span className="font-mono">{formatTime(new Date(peak.at))}</span> の <span className="font-mono">{displayMg(peak.residualMg)}mg</span>
                </p>
              )}

              <div className="rounded-radius-22 border border-border-subtle bg-surface-card px-space-16 pb-[12px] pt-[18px]">
                <svg viewBox={`0 0 ${VB_WIDTH} ${CHART_BOTTOM}`} className="block h-auto w-full overflow-visible font-mono">
                  <defs>
                    <linearGradient id="residual-curve-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {areaPath && <path d={areaPath} fill="url(#residual-curve-fill)" />}
                  <line x1={0} y1={limitY} x2={VB_WIDTH} y2={limitY} stroke="var(--color-danger)" strokeWidth={1} strokeDasharray="4 5" />
                  {bedtimeX !== null && <line x1={bedtimeX} y1={CHART_TOP} x2={bedtimeX} y2={CHART_BOTTOM} stroke="var(--color-sleep)" strokeWidth={1} />}
                  {nowX !== null && <line x1={nowX} y1={CHART_TOP} x2={nowX} y2={CHART_BOTTOM} stroke="var(--color-chart-marker)" strokeWidth={1} strokeDasharray="3 4" />}
                  {linePath && <path d={linePath} fill="none" stroke="var(--color-accent)" strokeWidth={2.2} strokeLinejoin="round" />}
                  {nowX !== null && <circle cx={nowX} cy={mapY(current)} r={4.5} fill="var(--color-accent)" stroke="var(--color-surface-card)" strokeWidth={1.5} />}

                  <text x={0} y={limitY - LABEL_GAP} fill="var(--color-danger)" fontSize={11}>上限 {displayMg(settings.dailyLimitMg)}mg</text>
                  {bedtimeX !== null && (
                    <text x={bedtimeX} y={CHART_TOP - LABEL_GAP} textAnchor={bedtimeX > VB_WIDTH - 32 ? "end" : bedtimeX < 32 ? "start" : "middle"} fill="var(--color-sleep)" fontSize={11}>就寝 {settings.bedtime}</text>
                  )}
                </svg>
                <div className="flex justify-between pt-space-6 font-mono text-size-11 text-text-quaternary">
                  {xTicks.map((tick) => <span key={tick.toISOString()}>{formatTime(tick)}</span>)}
                </div>
              </div>

              <div className="mt-space-16 flex gap-space-10">
                <div className="flex flex-1 flex-col gap-[7px] rounded-radius-18 border border-border-subtle bg-surface-card p-space-16">
                  <span className="text-size-13 text-text-tertiary">就寝時の残量</span>
                  <span className="font-mono text-size-22 text-text-primary">{displayMg(bedtimeResidual)}<span className="text-size-13 text-text-tertiary"> mg</span></span>
                  <span className="text-size-12 text-sleep">就寝時点（{settings.bedtime}）の推定値</span>
                </div>
                <div className="flex flex-1 flex-col gap-[7px] rounded-radius-18 border border-border-subtle bg-surface-card p-space-16">
                  <span className="text-size-13 text-text-tertiary">最後の1杯</span>
                  {cutoff?.status === "available" ? (
                    <>
                      <span className="font-mono text-size-22 text-accent">{formatTime(cutoff.cutoff)}</span>
                      <span className="text-size-12 text-text-tertiary">まで（{CUTOFF_CUP_MG}mg想定）</span>
                    </>
                  ) : cutoff && (
                    <span className="text-size-13 text-text-secondary">{unavailableCutoffMessage(cutoff, settings.dailyLimitMg)}</span>
                  )}
                </div>
              </div>
              <p className="mt-space-10 text-size-12 text-text-tertiary">
                この目安は、これから90mgのカフェインを摂取した場合と、就寝時の目標カフェイン残量を50mgとする前提で計算しています。医学的な安全性を保証するものではありません。
              </p>

              <div className="mt-space-16 overflow-hidden rounded-radius-22 border border-border-subtle bg-surface-card">
                <Link href="/settings" onClick={onClose} className={`flex items-center justify-between px-space-16 py-space-16 ${focus}`}>
                  <span className="text-size-15">就寝時刻</span>
                  <span className="flex items-center gap-space-6">
                    <span className="font-mono text-size-15 text-text-secondary">{settings.bedtime}</span>
                    <span aria-hidden="true" className="text-size-14 text-text-quaternary">›</span>
                  </span>
                </Link>
                <div className="flex items-center justify-between border-t border-border-subtle px-space-16 py-space-16">
                  <span className="text-size-15 text-text-secondary">半減期モデル</span>
                  <span className="font-mono text-size-15 text-text-quaternary">固定 {HALF_LIFE_HOURS.toFixed(1)}h</span>
                </div>
                <Link href="/settings" onClick={onClose} className={`flex items-center justify-between border-t border-border-subtle px-space-16 py-space-16 ${focus}`}>
                  <span className="text-size-15">1日の上限</span>
                  <span className="flex items-center gap-space-6">
                    <span className="font-mono text-size-15 text-text-secondary">{displayMg(settings.dailyLimitMg)} mg</span>
                    <span aria-hidden="true" className="text-size-14 text-text-quaternary">›</span>
                  </span>
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
