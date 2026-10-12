export type CameraQuality = { issues: string[]; sharpness: number; darkFraction: number; brightFraction: number };

// Capture guidance only. Limits require calibration on paired phone/scanner sheets;
// registration-grid validity and answer certainty remain the engine's responsibility.
export function assessCameraFrame(data: Uint8ClampedArray, width: number, height: number): CameraQuality {
  if (width < 3 || height < 3 || data.length !== width * height * 4) throw new Error('Camera frame unavailable');
  const gray = new Float32Array(width * height);
  let dark = 0, bright = 0, sum = 0, squares = 0, count = 0;
  for (let i = 0; i < gray.length; i++) gray[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
  // Ignore the outer background; assess the central sheet region.
  for (let y = Math.max(1, Math.floor(height * 0.1)); y < Math.min(height - 1, height * 0.9); y++) {
    for (let x = Math.max(1, Math.floor(width * 0.1)); x < Math.min(width - 1, width * 0.9); x++) {
      const i = y * width + x, value = gray[i];
      dark += Number(value < 45); bright += Number(value > 250);
      const laplace = gray[i - 1] + gray[i + 1] + gray[i - width] + gray[i + width] - 4 * value;
      sum += laplace; squares += laplace * laplace; count++;
    }
  }
  const sharpness = Math.max(0, squares / count - (sum / count) ** 2);
  const darkFraction = dark / count, brightFraction = bright / count;
  const issues: string[] = [];
  if (darkFraction > 0.4) issues.push('Too dark. Add even light and remove shadows.');
  if (sharpness < 35) issues.push('Detail is unclear. Clean the lens, focus on the bubbles and hold steady.');
  // White paper alone is not proof of glare; do not reject based on brightFraction.
  return { issues, sharpness, darkFraction, brightFraction };
}
