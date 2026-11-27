const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const smoothstep = (start: number, end: number, value: number) => {
  const t = clamp((value - start) / (end - start), 0, 1);
  return t * t * (3 - 2 * t);
};

export class SmokeFlow {
  private readonly surface = document.createElement('canvas');
  private readonly context = this.surface.getContext('2d')!;
  private readonly output: CanvasRenderingContext2D | null;
  private width = 0;
  private height = 0;
  private raster: ImageData | null = null;
  private density = new Float32Array(0);
  private next = new Float32Array(0);
  private flowX = new Float32Array(0);
  private flowY = new Float32Array(0);
  private wake = new Float32Array(0);
  private solid = new Uint8Array(0);
  private source = new Float32Array(0);
  private nozzle = new Float32Array(0);
  private fade = new Float32Array(0);
  private wakeSway = new Float32Array(0);
  private time = 0;

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.output = canvas.getContext('2d');
  }

  resize(width: number, height: number) {
    if (!width || !height || !this.output) return;
    this.width = width;
    this.height = height;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.output.setTransform(dpr, 0, 0, dpr, 0, 0);
    const narrow = width < height * .83;
    const columns = narrow ? 140 : 228;
    const rows = narrow ? 168 : 138;
    this.surface.width = columns;
    this.surface.height = rows;
    this.raster = this.context.createImageData(columns, rows);
    const cells = columns * rows;
    this.density = new Float32Array(cells);
    this.next = new Float32Array(cells);
    this.flowX = new Float32Array(cells);
    this.flowY = new Float32Array(cells);
    this.wake = new Float32Array(cells);
    this.solid = new Uint8Array(cells);
    this.fade = new Float32Array(cells);
    this.wakeSway = new Float32Array(rows);
    this.source = new Float32Array(columns);
    this.nozzle = new Float32Array(columns);

    const radiusX = narrow ? .345 : .365;
    const radiusY = narrow ? .112 : .205;
    const inlets = [.328, .365, .403, .439, .475, .525, .561, .597, .635, .672];
    for (let x = 0; x < columns; x++) {
      const u = x / (columns - 1);
      for (const inlet of inlets) {
        const distance = (u - inlet) * (narrow ? 132 : 154);
        const strength = Math.exp(-distance * distance * .5);
        if (strength <= this.source[x]) continue;
        this.source[x] = strength;
        this.nozzle[x] = inlet;
      }
    }
    for (let y = 0; y < rows; y++) {
      const v = y / (rows - 1);
      const verticalFade = smoothstep(0, .14, v) * (1 - smoothstep(.991, 1.01, v));
      for (let x = 0; x < columns; x++) {
        const u = x / (columns - 1);
        const i = y * columns + x;
        const px = (u - .5) / radiusX;
        const py = (v - .51) / radiusY;
        const radiusSquared = px * px + py * py;
        this.solid[i] = Number(radiusSquared < 1);
        const scale = 1 / Math.max(1, radiusSquared * radiusSquared);
        const outlet = smoothstep(narrow ? .51 : .54, narrow ? .68 : .79, v) * (1 - smoothstep(.24, .42, Math.abs(u - .5)));
        const returnFlow = narrow ? 1 - .93 * smoothstep(.51, .68, v) : 1;
        // Turn the incident flow downward, then guide each branch toward its own lower corner.
        this.flowX[i] = -2 * px * py * scale * radiusX / radiusY * returnFlow + Math.tanh(px * 2.6) * outlet * (narrow ? .83 : .48);
        this.flowY[i] = 1 - (py * py - px * px) * scale;
        this.wake[i] = smoothstep(.65, .99, v) * (1 - smoothstep(.85, 1.65, Math.abs(px)));
        this.fade[i] = verticalFade * smoothstep(0, .047, u) * (1 - smoothstep(.953, 1, u));
        this.raster.data.set([196, 219, 213], i * 4);
      }
    }

    for (let i = 0; i < 48; i++) this.advect(.060, .65);
  }

  private advect(dt: number, pace: number) {
    const { width: columns, height: rows } = this.surface;
    const advance = dt * (.135 + .83 * pace);
    this.time += dt * (2.6 + pace * 3.1);
    for (let y = 0; y < rows; y++) {
      this.wakeSway[y] = Math.sin(this.time - y * .172) * (.09 + pace * .17);
    }
    const diffusion = Math.min(.10, dt * 2.35);
    const decay = 1 - dt * (.16 + .3 * pace);
    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < columns - 1; x++) {
        const i = y * columns + x;
        if (this.solid[i]) { this.next[i] = 0; continue; }
        const sx = clamp(x - advance * columns * (this.flowX[i] + this.wakeSway[y] * this.wake[i]), 0, columns - 1.001);
        const sy = clamp(y - advance * rows * this.flowY[i], 0, rows - 1.001);
        const ix = sx | 0;
        const iy = sy | 0;
        const tx = sx - ix;
        const ty = sy - iy;
        const j = iy * columns + ix;
        const top = this.density[j] * (1 - tx) + this.density[j + 1] * tx;
        const bottom = this.density[j + columns] * (1 - tx) + this.density[j + columns + 1] * tx;
        const carried = top * (1 - ty) + bottom * ty;
        const blur = (this.density[i - 1] + this.density[i + 1] + this.density[i - columns] + this.density[i + columns]) * .25;
        const mixed = (carried * (1 - diffusion) + blur * diffusion) * decay;
        const source = y <= 10 ? this.source[x] * (.68 + .25 * Math.sin(this.time * 2.15 + this.nozzle[x] * 49)) : 0;
        this.next[i] = Math.max(mixed, source);
      }
    }
    [this.density, this.next] = [this.next, this.density];
  }

  render(dt: number, speedKmh: number) {
    if (!this.output || !this.raster || !dt) return;
    const pace = clamp(speedKmh / 200, 0, 1);
    this.advect(dt, pace);
    for (let i = 0; i < this.density.length; i++) {
      this.raster.data[i * 4 + 3] = 255 * Math.min(1, this.density[i] * 1.75) * this.fade[i];
    }
    this.context.putImageData(this.raster, 0, 0);
    this.output.clearRect(0, 0, this.width, this.height);
    this.output.imageSmoothingEnabled = true;
    this.output.globalAlpha = .10 + pace * .45;
    this.output.drawImage(this.surface, 0, 0, this.width, this.height);
    this.output.globalAlpha = 1;
  }
}
