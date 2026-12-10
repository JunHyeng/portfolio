import type { Project } from '../../../types/content';

/** 휠에 놓이는 카드 한 장 */
export type WheelItem =
  | {
      kind: 'project';
      /** React key */
      key: string;
      project: Project;
      /** 대표 이미지 (갤러리 첫 장 → 없으면 커버 → 없으면 null) */
      imageUrl: string | null;
      imageAlt: string;
    }
  | {
      kind: 'placeholder';
      key: string;
    };

/**
 * 공개 프로젝트마다 대표 카드 1장을 만들고, minCount보다 적으면 Coming soon 카드로 채운다.
 * maxCount보다 많으면 order 순으로 앞에서 maxCount개만 넣는다 (기본: 전부).
 */
export function buildWheelItems(
  projects: Project[],
  minCount = 5,
  maxCount = Number.POSITIVE_INFINITY,
): WheelItem[] {
  const items: WheelItem[] = [...projects]
    .sort((a, b) => a.order - b.order)
    .slice(0, maxCount)
    .map((project) => {
      const first = project.images[0];
      return {
        kind: 'project',
        key: project.slug,
        project,
        imageUrl: first?.url ?? project.coverUrl,
        imageAlt: first?.alt ?? project.title,
      };
    });

  for (let i = items.length; i < minCount; i++) {
    items.push({ kind: 'placeholder', key: `placeholder-${i + 1}` });
  }
  return items;
}

/**
 * 정면(active)에서 몇 칸 떨어졌는지. 바퀴처럼 한 바퀴 돌아 가까운 쪽으로 센다.
 * 예) 5장, active 0 → 1번은 +1(오른쪽), 4번은 -1(왼쪽)
 */
export function wheelOffset(index: number, activeIndex: number, count: number): number {
  const diff = (((index - activeIndex) % count) + count) % count;
  return diff > count / 2 ? diff - count : diff;
}

// 시안 03-works-b.svg (1920×1080)에서 잰 값
const WHEEL_RADIUS = 1009; // 바퀴 반지름(px)
const STEP_DEG = 17; // 카드 사이 각도
const TILT_RATIO = 0.45; // 회전각의 45%만 카드를 기울임
const SCALE_STEP_1 = 0.833; // 정면 240px → 옆 200px
const SCALE_STEP_2 = 0.75; // → 그다음 180px

export type CardPose = {
  /** 정면 카드 중심에서 가로 이동(px, 1920 기준) */
  x: number;
  /** 세로 이동(px, 아래가 +) */
  y: number;
  /** 기울기(deg) */
  rotate: number;
  scale: number;
};

/** offset(소수 가능)에 놓인 카드의 위치. 나중에 스크롤 회전(T4-2)에서도 그대로 쓴다. */
export function cardPose(offset: number): CardPose {
  const deg = offset * STEP_DEG;
  const rad = (deg * Math.PI) / 180;
  const abs = Math.abs(offset);
  const scale =
    abs <= 1
      ? 1 - (1 - SCALE_STEP_1) * abs
      : SCALE_STEP_1 - (SCALE_STEP_1 - SCALE_STEP_2) * Math.min(abs - 1, 1);

  return {
    x: WHEEL_RADIUS * Math.sin(rad),
    y: WHEEL_RADIUS * (1 - Math.cos(rad)),
    rotate: deg * TILT_RATIO,
    scale,
  };
}

/**
 * 개발 확인용 ?active=번호 (1부터) → 0부터 세는 index. 잘못된 값이면 null.
 */
export function parseActiveParam(value: string | null, count: number): number | null {
  if (value === null || !/^\d+$/.test(value)) return null;
  const n = Number(value);
  if (n < 1 || n > count) return null;
  return n - 1;
}

/** 틱 바 눈금 수 (시안: 눈금 30칸 + 끝 1개, 5칸마다 긴 눈금) */
export const TICK_COUNT = 30;

/** 소수 인덱스 f일 때 몇 번째 눈금까지 밝힐지. 정면 카드까지의 비율만큼 */
export function litFor(f: number, count: number): number {
  return Math.floor(((f + 1) / count) * TICK_COUNT);
}
