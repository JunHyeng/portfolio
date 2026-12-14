import type { StatsDevice } from '../api/stats';
import { devicePercents } from './statsLabels';
import { formatCount } from './statsMath';
import styles from './DeviceBar.module.css';

/** 순서·색 고정 (색은 기기를 따라감, 순위를 따라가지 않음 — dataviz) */
const DEVICES: { key: StatsDevice; label: string; className: string }[] = [
  { key: 'DESKTOP', label: 'PC', className: styles.desktop },
  { key: 'MOBILE', label: '모바일', className: styles.mobile },
  { key: 'TABLET', label: '태블릿', className: styles.tablet },
];

/**
 * 기기 비율 쌓인 막대 + 범례를 겸한 표 (시안 v2-12). 막대는 장식(aria-hidden),
 * 같은 숫자는 아래 표가 글자로 준다. 조각 사이 2px 틈.
 */
export default function DeviceBar({ devices }: { devices: Record<StatsDevice, number> }) {
  const percents = devicePercents(devices);
  const total = devices.DESKTOP + devices.MOBILE + devices.TABLET;
  if (total === 0) return <p className={styles.empty}>아직 방문 기록이 없습니다.</p>;

  return (
    <>
      <div className={styles.bar} aria-hidden="true">
        {DEVICES.filter((device) => devices[device.key] > 0).map((device) => (
          <span
            key={device.key}
            className={`${styles.segment} ${device.className}`}
            style={{ flexGrow: devices[device.key] }}
          />
        ))}
      </div>
      <table className={styles.table}>
        <caption className="sr-only">기기별 페이지 조회</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">기기</th>
            <th scope="col">비율</th>
            <th scope="col">조회</th>
          </tr>
        </thead>
        <tbody>
          {DEVICES.map((device) => (
            <tr key={device.key}>
              <th scope="row">
                <span className={`${styles.swatch} ${device.className}`} aria-hidden="true" />
                {device.label}
              </th>
              <td className={styles.percent}>{percents[device.key]}%</td>
              <td className={styles.count}>{formatCount(devices[device.key])}회</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
