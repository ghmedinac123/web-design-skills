"use client";
import { useEffect, useId, useRef, useState } from "react";
import {
	motion,
	useReducedMotion,
	useScroll,
	useTransform,
	type MotionValue,
} from "framer-motion";
import {
	ArrowDownRight,
	Volume2,
	VolumeX,
	MapPin,
	Wind,
	BrickWall,
	Sunset,
} from "lucide-react";
import "./stone-house-scroll-hero.css";
const base = "https://cdn.21st.dev/assets/mirror/";
const mp4 =
	base +
	"01/017004afe0dc52afeb6159a3010f446361e896494c8637257e4e0d91092914ac.mp4";
const webm =
	base +
	"4c/4c594a34f2035ac399de31da4c17607a0f8a8600cad555451525ded5bb3f8a5c.webm";
const poster =
	base +
	"5e/5e3468966ae011262943ae095525fd2c599d358d364644081cba993be3f6aaf1.webp";
const first =
	base +
	"95/95c4186c76ab5d51e83e0c8ba312f095ef5d0e01e452a775752bd717fe8a4108.webp";
const surf =
	base +
	"66/6681e5dfb057ab1909691b2e160fdc3d23814333816ac0ace7a4b69e6c68b610.mp3";
const rooms = [
	[
		"Steps",
		"Stone stairs cut into the ridge",
		"d0/d05fd26427cda1b18c53104b7cc0fb7ca1ef0f5bf0cd9d72ec764935bda71ec3.webp",
	],
	[
		"Main room",
		"A long sofa under the deep timber roof",
		"4b/4b2b5e40828b5e0ac6f0fb1a22ea64c0f6bea75842fe9e236c134cb365171df7.webp",
	],
	[
		"Terrace",
		"Two loungers on the terrace facing the peaks",
		"71/719598a3fcf6cb3f7eebe9dfa2fdeb86536775d56411fb997e8406e2034b9734.webp",
	],
	[
		"Pool",
		"Water at the infinity edge meeting the bay",
		"cf/cfd49212284fdb853f85d5fcc480b65c05a5f89b60f4632d62b4675551a74029.webp",
	],
] as const;
const details = [
	[MapPin, "Morne Clair, West Indies"],
	[BrickWall, "Stone, timber and glass"],
	[Wind, "Cross ventilation"],
	[Sunset, "West towards the peaks"],
] as const;

// Time in the original take. The transcoded file adds frames at the steps and glass.
const travel = [
	[0, 0],
	[0.04, 0.35],
	[0.16, 2.5],
	[0.25, 5.7],
	[0.3, 6.25],
	[0.35, 6.9],
	[0.48, 10.9],
	[0.555, 11.2],
	[0.625, 11.45],
	[0.66, 11.85],
	[0.71, 14.2],
	[0.77, 16.1],
	[0.82, 16.9],
	[0.86, 17.6],
	[0.93, 18.75],
	[0.96, 19.85],
	[1, 19.85],
];
const slope = travel
	.slice(1)
	.map(([p, t], i) => (t - travel[i][1]) / (p - travel[i][0]));
const m = travel.map((_, i) => {
	const a = slope[i - 1] ?? slope[0],
		b = slope[i] ?? slope[i - 1];
	return a * b > 0 ? (2 * a * b) / (a + b) : 0;
});
const clamp = (x: number, max = 1) => Math.max(0, Math.min(x, max));
function timeAt(p: number) {
	let i = 0;
	while (i < travel.length - 2 && p > travel[i + 1][0]) i++;
	const [x, y] = travel[i],
		[end, z] = travel[i + 1];
	const h = end - x,
		t = clamp((p - x) / h);
	return (
		y +
		(z - y) * t * t * (3 - 2 * t) +
		h * t * (1 - t) * ((1 - t) * m[i] - t * m[i + 1])
	);
}
function frameAt(p: number) {
	const f = 24 * timeAt(p);
	return Math.floor(f + 2 * clamp(f - 138, 24) + 3 * clamp(f - 256, 19));
}
const edge = [
	[16.4, 0.611],
	[16.8, 0.625],
	[17.2, 0.645],
	[17.6, 0.672],
	[17.9, 0.705],
	[18.1, 0.735],
	[18.3, 0.776],
	[18.45, 0.815],
	[18.6, 0.862],
	[18.7, 0.912],
	[18.8, 0.978],
	[18.9, 1.08],
];
function edgeAt(time: number) {
	const i = edge.findIndex(([t]) => t >= time);
	if (i < 0) return 2;
	if (!i) return edge[0][1];
	const [t, y] = edge[i - 1],
		[t2, y2] = edge[i];
	return y + ((time - t) * (y2 - y)) / (t2 - t);
}
const beats = [
	[0, 0.17, "place", ["Built from", "the ground itself."]],
	[0.255, 0.35, "stone", ["One material.", "A hundred ways", "to hold light."]],
	[0.385, 0.475, "shade", ["02 / Shade"]],
	[0.49, 0.66, "glass", ["Stone", "Shadow", "Air"]],
	[0.785, 0.865, "light", ["Between stone", "and light."]],
	[0.862, 1, "end", ["Made for", "the heat."]],
] as const;
function Line({
	text,
	p,
	start,
}: {
	text: string;
	p: MotionValue<number>;
	start: number;
}) {
	const y = useTransform(p, [start, start + 0.026], ["108%", "0%"]);
	return (
		<span>
			<motion.span style={{ y }}>{text}</motion.span>
		</span>
	);
}
function Beat({
	beat,
	p,
}: {
	beat: (typeof beats)[number];
	p: MotionValue<number>;
}) {
	const [a, b, id, lines] = beat;
	const opacity = useTransform(
		p,
		[a, a + 0.02, b - 0.03, b],
		[a === 0 ? 1 : 0, 1, 1, b === 1 ? 1 : 0],
	);
	const clipPath = useTransform(p, (v) => {
		const y = edgeAt(timeAt(v)) - 0.5;
		return "inset(0 0 calc(50% - " + y + " * max(100svh,56.25vw)) 0)";
	});
	return (
		<motion.div
			aria-hidden="true"
			className={"stone-beat stone-" + id}
			style={{ opacity, clipPath: id === "end" ? clipPath : undefined }}
		>
			{lines.map((line, i) => (
				<Line
					key={line}
					text={line}
					p={p}
					start={a === 0 ? -0.1 : a + i * (id === "glass" ? 0.035 : 0.006)}
				/>
			))}
		</motion.div>
	);
}

export function StoneHouseScrollHero() {
	const area = useRef<HTMLDivElement>(null),
		video = useRef<HTMLVideoElement>(null);
	const audio = useRef<HTMLAudioElement | null>(null);
	const [sound, setSound] = useState(false),
		[failed, setFailed] = useState(false);
	const [soundError, setSoundError] = useState(false);
	const calm = useReducedMotion() || failed;
	const id = useId();
	const { scrollYProgress: p } = useScroll({
		target: area,
		offset: ["start start", "end end"],
	});
	const scale = useTransform(p, [0.96, 1], [1, 1.02]);
	const visibility = useTransform(p, (v) =>
		v >= 0.94 ? ("visible" as const) : ("hidden" as const),
	);
	const opacity = useTransform(p, [0.94, 0.97], [0, 1]);
	useEffect(() => {
		const v = video.current;
		if (calm || !v) return;
		let target = frameAt(p.get());
		const seek = () => {
			if (v.readyState < 1 || v.seeking || !Number.isFinite(v.duration)) return;
			const seconds = Math.max(
				0,
				Math.min(v.duration - 0.1, (target + 0.5) / 24),
			);
			if (Math.abs(v.currentTime - seconds) > 0.02) v.currentTime = seconds;
		};
		const stop = p.on("change", (progress) => {
			target = frameAt(progress);
			seek();
		});
		v.addEventListener("loadedmetadata", seek);
		v.addEventListener("seeked", seek);
		const onError = () => setFailed(true);
		const last = v.querySelector("source:last-child");
		last?.addEventListener("error", onError);
		const wake = () => {
			void v
				.play()
				.then(() => {
					v.pause();
					seek();
					window.removeEventListener("pointerup", wake);
				})
				.catch(() => {});
		};
		window.addEventListener("pointerup", wake);
		wake();
		seek();
		return () => {
			stop();
			window.removeEventListener("pointerup", wake);
			v.removeEventListener("loadedmetadata", seek);
			v.removeEventListener("seeked", seek);
			last?.removeEventListener("error", onError);
			v.pause();
		};
	}, [calm, p]);
	useEffect(() => {
		const el = area.current;
		if (!el || !sound || calm) return;
		const track = audio.current;
		if (!track) return;
		let visible = true;
		const sync = () => {
			if (!visible || document.hidden) track.pause();
			else void track.play().catch(() => setSound(false));
		};
		const io = new IntersectionObserver(([e]) => {
			visible = e.isIntersecting;
			sync();
		});
		io.observe(el);
		document.addEventListener("visibilitychange", sync);
		const adjust = (v: number) => {
			track.volume = 0.06 + 0.3 * Math.abs(2 * v - 1);
		};
		adjust(p.get());
		const stop = p.on("change", adjust);
		return () => {
			io.disconnect();
			document.removeEventListener("visibilitychange", sync);
			track.pause();
			stop();
		};
	}, [sound, calm, p]);
	function toggle() {
		const track = (audio.current ??= new Audio(surf));
		track.loop = true;
		if (sound) {
			track.pause();
			setSound(false);
			return;
		}
		setSoundError(false);
		track.volume = 0.25;
		setSound(true);
		void track.play().catch((error) => {
			if (error.name !== "AbortError") {
				setSound(false);
				setSoundError(true);
			}
		});
	}
	return (
		<section className="stone-trip" aria-label="Stone House">
			<div className="stone-area" data-static={!!calm} ref={area}>
				<div className="stone-stage">
					{calm ? (
						<img src={poster} alt="Two green peaks above the sea at dusk" />
					) : (
						<motion.video
							ref={video}
							muted
							playsInline
							preload="auto"
							poster={first}
							style={{ scale }}
							aria-label="From the ridge through the house to the pool"
							onError={() => setFailed(true)}
						>
							<source src={mp4} type="video/mp4" />
							<source src={webm} type="video/webm" />
						</motion.video>
					)}
					<header>
						<h1>Stone House</h1>
						{!calm && (
							<button type="button" aria-pressed={sound} onClick={toggle}>
								{sound ? <Volume2 /> : <VolumeX />}
								{soundError ? "Retry sound" : sound ? "Sound on" : "Sound off"}
							</button>
						)}
					</header>
					{calm ? (
						<p className="stone-beat stone-place">
							Built from
							<br />
							the ground itself.
						</p>
					) : (
						beats.map((b) => <Beat key={b[2]} beat={b} p={p} />)
					)}
					<motion.a
						href={"#" + id}
						style={
							calm
								? { visibility: "visible", opacity: 1 }
								: { visibility, opacity }
						}
					>
						Explore the house <ArrowDownRight />
					</motion.a>
				</div>
			</div>
			<div className="stone-info" id={id} tabIndex={-1}>
				<h2>A house shaped by what was already here.</h2>
				<p>
					Stone from the ridge, a roof deep enough to hold the shade, and glass
					that slides away for the air off the sea.
				</p>
				<ul>
					{details.map(([Icon, label]) => (
						<li key={label}>
							<Icon aria-hidden />
							{label}
						</li>
					))}
				</ul>
				<div>
					{rooms.map(([name, alt, path]) => (
						<motion.figure
							key={name}
							initial={calm ? false : { y: 25, opacity: 0 }}
							whileInView={{ y: 0, opacity: 1 }}
							viewport={{ once: true }}
							transition={{ duration: calm ? 0 : 0.65 }}
						>
							<img loading="lazy" src={base + path} alt={alt} />
							<figcaption>{name}</figcaption>
						</motion.figure>
					))}
				</div>
			</div>
		</section>
	);
}
