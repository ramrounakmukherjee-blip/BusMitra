// BusMitra scroll film pipeline
// Run: node scroll-film/film.mjs <command> [...]
//
// Commands:
//   motion                        render the 4 camera-motion legs from the stills into scroll-film/out/
//   lastframe <leg.mp4> [out.png] extract the exact final frame (start frame for the next leg)
//   encode [leg.mp4 ...]          encode legs for scroll scrubbing into public/scroll/vid/
//   encode-mobile                 encode lighter 720p -g 4 phone variants (*-m.mp4)
//   probe <file>                  print stream facts (size, fps, duration, codec)
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";

// ffmpeg is not on PATH on this machine; it lives in a per-user folder.
function bin(name) {
  if (process.env.FFMPEG_BIN) return join(process.env.FFMPEG_BIN, `${name}.exe`);
  const local = join(process.env.LOCALAPPDATA ?? "", "ffmpeg");
  if (existsSync(local)) {
    for (const dir of readdirSync(local)) {
      const exe = join(local, dir, "bin", `${name}.exe`);
      if (existsSync(exe)) return exe;
    }
  }
  return name; // fall back to PATH
}

const ffmpeg = bin("ffmpeg");
const ffprobe = bin("ffprobe");

const [command, ...args] = process.argv.slice(2);

if (command === "lastframe") {
  const [input, output = input.replace(/\.mp4$/i, "") + "-last.png"] = args;
  if (!input) throw new Error("usage: lastframe <leg.mp4> [out.png]");
  // -update 1 rewrites the same file for every frame, so the file ends on the true last frame.
  execFileSync(ffmpeg, ["-y", "-i", input, "-update", "1", "-q:v", "1", output], {
    stdio: "inherit",
  });
  console.log(`last frame -> ${output}`);
} else if (command === "encode") {
  const outDir = "public/scroll/vid";
  mkdirSync(outDir, { recursive: true });
  const inputs =
    args.length > 0
      ? args
      : readdirSync("scroll-film/out")
          .filter((f) => f.endsWith(".mp4"))
          .map((f) => join("scroll-film/out", f));
  if (inputs.length === 0) throw new Error("no legs to encode in scroll-film/out");
  for (const input of inputs) {
    const output = join(outDir, basename(input));
    // lets-scroll scrub spec: native res, crf 20, keyframe every 8, no audio, faststart.
    execFileSync(
      ffmpeg,
      [
        "-y",
        "-i", input,
        "-an",
        "-c:v", "libx264",
        "-crf", "20",
        "-g", "8",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        output,
      ],
      { stdio: "inherit" }
    );
    console.log(`encoded ${input} -> ${output}`);
  }
} else if (command === "motion") {
  // Camera-motion legs built from the section stills with ffmpeg (used while AI video
  // generation is unavailable). 8 s, 30 fps, 1920x1080, no audio. Each leg matches the
  // section's `pan` in ScrollFilm.jsx: in / left / right / out.
  const FPS = 30, FRAMES = FPS * 8;
  const p = `(on/${FRAMES - 1})`;
  const ease = `${p}*${p}*(3-2*${p})`; // smoothstep, so motion starts and ends gently
  const center = (axis) => `(${axis}-${axis}/zoom)/2`;
  mkdirSync("scroll-film/out", { recursive: true });
  // Amplitudes are deliberately larger than the engine's still-only Ken Burns fallback
  // (14% zoom / 6vw pan) so the video legs read as real camera moves, not a poster pan.
  const legs = [
    { still: "public/scroll/still-01-stop.jpg", out: "scroll-film/out/leg-01-stop.mp4",
      z: `1+0.26*${ease}`, x: center("iw"), y: center("ih") },                 // push in
    { still: "public/scroll/still-02-ride.jpg", out: "scroll-film/out/leg-02-ride.mp4",
      z: `1.14+0.08*${ease}`, x: `(iw-iw/zoom)*(0.2+0.6*${ease})`, y: center("ih") }, // drift left
    { still: "public/scroll/still-03-control.jpg", out: "scroll-film/out/leg-03-control.mp4",
      z: `1.14+0.08*${ease}`, x: `(iw-iw/zoom)*(0.8-0.6*${ease})`, y: center("ih") }, // drift right
    { still: "public/scroll/still-04-city.jpg", out: "scroll-film/out/leg-04-city.mp4",
      z: `1.32-0.32*${ease}`, x: center("iw"), y: center("ih") },               // pull out
  ];
  for (const leg of legs) {
    const vf = [
      // Upscale first: zoompan rounds crop offsets to whole pixels, and a 3x source
      // makes that rounding a third of an output pixel, which removes the visible jitter.
      "scale=8064:-2:flags=lanczos",
      `zoompan=z='${leg.z}':x='${leg.x}':y='${leg.y}':d=${FRAMES}:s=1920x1080:fps=${FPS}`,
      "format=yuv420p",
    ].join(",");
    execFileSync(
      ffmpeg,
      [
        "-y", "-i", leg.still,
        "-vf", vf,
        "-frames:v", String(FRAMES),
        "-c:v", "libx264", "-preset", "slow", "-crf", "14",
        "-an", "-movflags", "+faststart",
        leg.out,
      ],
      { stdio: "inherit" }
    );
    console.log(`rendered ${leg.out}`);
  }
} else if (command === "encode-mobile") {
  // Lighter phone variants: 720p, tighter GOP (seek cost on a phone decoder is
  // dominated by frames-from-keyframe), higher crf. Engine picks these via clipMobile.
  const outDir = "public/scroll/vid";
  mkdirSync(outDir, { recursive: true });
  const inputs = readdirSync("scroll-film/out")
    .filter((f) => f.endsWith(".mp4"))
    .map((f) => join("scroll-film/out", f));
  if (inputs.length === 0) throw new Error("no legs to encode in scroll-film/out");
  for (const input of inputs) {
    const output = join(outDir, basename(input).replace(/\.mp4$/i, "-m.mp4"));
    execFileSync(
      ffmpeg,
      [
        "-y",
        "-i", input,
        "-an",
        "-vf", "scale=1280:720:flags=lanczos",
        "-c:v", "libx264",
        "-crf", "23",
        "-g", "4",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        output,
      ],
      { stdio: "inherit" }
    );
    console.log(`encoded ${input} -> ${output}`);
  }
} else if (command === "probe") {
  const [input] = args;
  if (!input) throw new Error("usage: probe <file>");
  const json = execFileSync(ffprobe, [
    "-v", "error",
    "-select_streams", "v:0",
    "-show_entries", "stream=codec_name,width,height,r_frame_rate,duration",
    "-of", "json",
    input,
  ]);
  console.log(JSON.parse(json.toString()).streams[0]);
} else {
  console.log("usage: node scroll-film/film.mjs <lastframe|encode|probe> [...]");
  process.exit(1);
}
