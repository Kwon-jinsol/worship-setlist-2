import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ExternalLink, ChevronsDown } from "lucide-react";

/**
 * Worship Setlist · Minimal (Apple-like)
 * 재설계 v3 (스냅 + 작은 세로 화면 대응 + 곡별 YouTube 슬롯):
 * - 스냅 컨테이너는 하나(h-screen, overflow-y-auto, snap-y mandatory)
 * - 개요(Overview)는 h-screen 내부를 flex column으로 구성하고, 리스트 영역에만 overflow-y-auto를 부여하여
 *   짧은 세로 높이에서도 다음 섹션이 침범/겹치지 않도록 고정
 * - 곡 섹션마다 선택적 s.youtube 링크 버튼을 표시 (없으면 버튼 숨김)
 */

const playlist = {
  title: "Worship Night Playlist",
  url: "https://youtube.com/playlist?list=PLob2J5r1m3NOqnv0qFnhlqSa9Ku8MgeMo&si=2EJAaRTGT4GQCemP",
};

// s.youtube(선택): 각 곡의 YouTube URL을 채우면 섹션에 버튼이 나타납니다.
const songs = [
  { no: 1, title: "영접송", artist: "팀룩워십", lyrics: "사랑의 예수님 나를 찾아오셔서\n십자가로 대속 하사 내 마음 두드리네\n오 사랑의 예수님 지금 내 맘을 엽니다\n내 안에 거하셔서 나의 생명 되소서", youtube: "https://www.youtube.com/watch?v=W1uussHIX9o&list=PLob2J5r1m3NOqnv0qFnhlqSa9Ku8MgeMo&index=1" },
  { no: 2, title: "우린 주를 만나고", artist: "어노인팅", lyrics: "" },
  { no: 3, title: "나의 마음 주 안에서", artist: "라이프워십", lyrics: "" },
  { no: 4, title: "거룩하신 전능의 주", artist: "팀룩워십", lyrics: "" },
  { no: 5, title: "주를 더욱 사랑", artist: "팀룩워십", lyrics: "" },
  { no: 6, title: "사랑을 나눠요", artist: "위러브", lyrics: "" },
  { no: 7, title: "우리가 주를 더욱 사랑하고", artist: "위러브", lyrics: "" },
  { no: 8, title: "탕자의 고백", artist: "팀룩워십", lyrics: "" },
  { no: 9, title: "내 모습 이대로", artist: "제이어스", lyrics: "" },
  { no: 10, title: "나의 예배를 받으소서", artist: "팀룩워십", lyrics: "" },
];

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

function AmbientBlobs() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <motion.div
        aria-hidden
        className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-indigo-400/25 blur-3xl"
        animate={{ x: [0, 20, -10, 0], y: [0, -10, 10, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        aria-hidden
        className="absolute bottom-0 right-0 h-96 w-96 translate-x-1/4 translate-y-1/4 rounded-full bg-fuchsia-400/20 blur-3xl"
        animate={{ x: [0, -10, 10, 0], y: [0, 12, -12, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        aria-hidden
        className="absolute left-[-10%] top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-cyan-400/15 blur-3xl"
        animate={{ x: [0, 25, -5, 0], y: [0, -8, 8, 0] }}
        transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
      />
    </div>
  );
}

export default function SetlistMinimal() {
  const today = useMemo(() => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}.${mm}.${dd}`;
  }, []);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(0);

  // 첫 로딩: 컨테이너, 창 모두 최상단으로
  useEffect(() => {
    try {
      window.scrollTo({ top: 0 });
      const root = rootRef.current;
      if (root) root.scrollTop = 0;
    } catch {}
  }, []);

  // IO: 섹션 활성화 (컨테이너 기준)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const sections = Array.from(root.querySelectorAll('section[data-idx]')) as HTMLElement[];
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const i = Number(entry.target.getAttribute('data-idx'));
            if (!Number.isNaN(i)) setActive(i);
          }
        });
      },
      { threshold: 0.6, root }
    );
    sections.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  function scrollToIdx(i: number) {
    const root = rootRef.current;
    if (!root) return;
    const idx = Math.max(0, Math.min(songs.length - 1, i));
    const el = root.querySelector(`[data-idx="${idx}"]`) as HTMLElement | null;
    if (!el) return;
    const targetTop = el.getBoundingClientRect().top + root.scrollTop - root.getBoundingClientRect().top;
    root.scrollTo({ top: targetTop, behavior: 'smooth' });
  }

  function toOverview() {
    const root = rootRef.current;
    if (!root) return;
    root.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="relative h-screen w-full bg-gradient-to-b from-indigo-950 via-slate-950 to-black text-white">
      <AmbientBlobs />

      {/* 스냅 스크롤 컨테이너 */}
      <div ref={rootRef} className="h-full overflow-y-auto snap-y snap-mandatory scroll-smooth">
        {/* Overview 섹션 (전체 리스트) */}
        <section className="snap-start snap-always h-screen">
          <div className="flex h-full flex-col">
            {/* 헤더 */}
            <header className="px-4 pt-6">
              <div className="mx-auto max-w-md">
                <div className="text-xs text-white/70">Worship Night</div>
                <h1 className="text-lg font-semibold leading-tight">Setlist · {today}</h1>
              </div>
            </header>

            {/* 컨텐츠 영역 (리스트는 내부 스크롤) */}
            <div className="mx-auto max-w-md px-4 pt-4 flex-1 min-h-0">
              <div className="h-full rounded-3xl p-6 ring-1 ring-white/10 bg-white/5 flex flex-col">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-bold tracking-tight">전체 곡 리스트</h2>
                  <a
                    href={playlist.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="ms-auto rounded-xl px-3 py-2 text-sm bg-red-500/25 hover:bg-red-500/35 ring-1 ring-red-400/30 inline-flex items-center gap-1.5"
                  >
                    YouTube 플레이리스트 <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
                <p className="mt-1 text-sm text-white/60">아래 목록을 탭하면 해당 곡 섹션으로 이동합니다.</p>

                {/* 리스트 스크롤 박스 */}
                <div data-overview-scroll className="mt-4 flex-1 min-h-0 overflow-y-auto pr-1">
                  <ol className="space-y-2">
                    {songs.map((s, i) => (
                      <li key={s.no}>
                        <button
                          onClick={() => scrollToIdx(i)}
                          className="w-full text-left rounded-xl px-3 py-2 bg-white/5 ring-1 ring-white/10 hover:bg-white/10 active:scale-[0.99] transition"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-6 text-center text-sm text-white/60 tabular-nums">{s.no}</div>
                            <div className="min-w-0">
                              <div className="truncate font-medium">{s.title}</div>
                              <div className="text-xs text-white/60 mt-0.5">{s.artist}</div>
                            </div>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="mt-4 text-center text-xs text-white/60 shrink-0">
                  아래로 스크롤하면 곡별 섹션이 한 화면 단위로 넘어갑니다
                  <ChevronsDown className="inline ms-1 h-4 w-4" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 곡 섹션들 */}
        {songs.map((s, i) => (
          <section
            key={s.no}
            data-idx={i}
            className="snap-start snap-always h-screen px-4"
          >
            <div className={cn(
              "mx-auto max-w-md h-full rounded-3xl ring-1 ring-white/10 px-5 py-6 shadow-2xl flex flex-col",
              i === active ? "bg-white/10" : "bg-white/5"
            )}>
              <div className="flex items-start gap-3">
                <div>
                  <div className="text-xs text-white/60">Song {s.no} / {songs.length}</div>
                  <h3 className="mt-1 text-xl font-bold tracking-tight">{s.title}</h3>
                  <div className="mt-1 text-xs text-white/70">{s.artist}</div>
                </div>
                {/* 곡별 YouTube 버튼: s.youtube가 있을 때만 표시 */}
                {s.youtube && (
                  <a
                    href={s.youtube}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="ms-auto rounded-xl px-3 py-2 text-xs bg-red-500/25 hover:bg-red-500/35 ring-1 ring-red-400/30 inline-flex items-center gap-1.5"
                    aria-label={`${s.title} YouTube에서 보기`}
                  >
                    YouTube <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              {/* 가사 */}
              <div data-lyrics className="mt-4 grow rounded-2xl bg-black/15 ring-1 ring-white/10 p-4 text-[16px] sm:text-[18px] leading-7 sm:leading-8 tracking-[0.01em] whitespace-pre-line text-center font-medium selection:bg-white/20 overflow-auto">
                {s.lyrics?.trim() ? (
                  s.lyrics
                ) : (
                  <span className="block text-center text-white/60">가사 준비 중 • 필요하면 팀 내부 문서에서 관리해주세요.</span>
                )}
              </div>

              <div className="mt-5 flex items-center justify-center text-xs text-white/60">
                <button
                  onClick={toOverview}
                  className="rounded-lg px-3 py-2 bg-white/10 ring-1 ring-white/10"
                >전체 리스트로</button>
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* 진행 점(Dots) */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-30">
        <div className="mx-auto max-w-md px-4 pb-5">
          <div className="rounded-2xl bg-white/10 ring-1 ring-white/10 p-2 backdrop-blur">
            <div className="mx-auto max-w-[240px] flex items-center justify-center gap-1.5">
              {songs.map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-1.5 rounded-full transition-all",
                    i === active ? "w-6 bg-white" : "w-2 bg-white/40"
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ===== Runtime Tests (no-scroll side effects) =====
if (typeof window !== "undefined") {
  try {
    // 필수 DOM 확인
    const container = document.querySelector('[class*="snap-y"]');
    console.assert(!!container, "[TEST] 스냅 컨테이너 없음");
    // 개요 내부 스크롤 영역 존재 (짧은 세로 대응 핵심)
    const ovScroll = document.querySelector('[data-overview-scroll]');
    console.assert(!!ovScroll, "[TEST] 개요 내부 스크롤 박스 없음");
    // 기본 데이터 검증
    console.assert(songs.length === 10, "[TEST] 곡 개수 10개 아님");
    console.assert(/^https?:\/\//.test(playlist.url), "[TEST] URL 형식 오류");
    // 추가 테스트: 섹션 수 일치
    const sections = document.querySelectorAll('section[data-idx]');
    console.assert(sections.length === songs.length, "[TEST] 섹션 개수 불일치");
    // 추가 테스트: YouTube 버튼 개수 = youtube 링크 개수
    const ytButtons = document.querySelectorAll('a[aria-label$="YouTube에서 보기"]');
    const ytCount = songs.filter((s) => !!(s as any).youtube).length;
    console.assert(ytButtons.length === ytCount, "[TEST] YouTube 버튼 개수 불일치");
  } catch (e) {
    console.warn("[TEST] 런타임 테스트 실패", e);
  }
}
