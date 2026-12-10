import { Canvas, StyleSheet } from "@react-pdf/renderer";
import type { Row } from "@/pdf/components/timeline/buildRows";
import {
  CENTER,
  DOT_0,
  DOT_1,
  GUTTER_WIDTH,
  LANE_0,
  LANE_1,
  LINE,
  LINE_COLOR,
  ROW_GAP,
} from "@/pdf/theme";

const ONGOING_DASH_LENGTHS = [3.2, 2, 1];
const ONGOING_DASH_GAP = 1.5;
const CURVE_HEIGHT = ROW_GAP + CENTER - DOT_0 / 2;
const ROW_OVERLAP = LINE / 2;

const styles = StyleSheet.create({
  gutter: {
    alignSelf: "stretch",
    width: GUTTER_WIDTH,
  },
});

export function Gutter(p: Readonly<{ row: Row }>) {
  const { row } = p;
  const x = row.depth === 0 ? LANE_0 : LANE_1;
  const nextX = row.nextDepth === 1 ? LANE_1 : LANE_0;
  const dotSize = row.depth === 0 ? DOT_0 : DOT_1;

  return (
    <Canvas
      style={styles.gutter}
      paint={(painter, _width, height) => {
        // Yoga also calls paint to measure the canvas, before it knows its height.
        if (!height) return null;

        painter.lineWidth(LINE).strokeColor(LINE_COLOR);

        if (!row.isFirst || !row.isLast) {
          painter.moveTo(x, row.isFirst ? CENTER : -ROW_OVERLAP);
          if (row.isLast) {
            painter.lineTo(x, CENTER);
          } else {
            if (nextX !== x) {
              // Keep a vertical tangent at the join and the curve on this page.
              const end = height - ROW_OVERLAP;
              const start = Math.max(CENTER, end - CURVE_HEIGHT);
              const middle = (start + end) / 2;
              painter
                .lineTo(x, start)
                .bezierCurveTo(x, middle, nextX, middle, nextX, end);
            }
            // A small overlap prevents rasterization gaps between row canvases.
            painter.lineTo(nextX, height + ROW_OVERLAP);
          }
          painter.stroke();
        }

        if (row.isFirst && row.ongoing) {
          painter.lineCap("round");
          let bottom = CENTER;
          for (const length of ONGOING_DASH_LENGTHS) {
            bottom -= ONGOING_DASH_GAP;
            const top = bottom - length;
            painter.moveTo(x, top + LINE / 2).lineTo(x, bottom - LINE / 2);
            bottom = top;
          }
          painter.stroke();
        }

        painter.circle(x, CENTER, dotSize / 2).fill(LINE_COLOR);
        return null;
      }}
    />
  );
}
