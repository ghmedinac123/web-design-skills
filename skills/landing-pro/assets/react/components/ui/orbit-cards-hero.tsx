"use client";
import { useEffect, useRef, useState } from "react";
import {
	ArrowRight,
	Pause,
	Play,
	MessageCircle,
	AudioLines,
	Users,
} from "lucide-react";
import "./orbit-cards-hero.css";

export interface OrbitHeroProps {
	brand?: string;
	titleLine1?: string;
	titleLine2?: string;
	subtitle?: string;
	primaryCta?: string;
	secondaryCta?: string;
	primaryHref?: string;
	secondaryHref?: string;
	ringSeconds?: number;
	className?: string;
	portrait?: string;
}

const panels = [
	[-18.1, 33.5, -34.3, "Focus", "Deep work, bigger results.", "#c3e866"],
	[-4.9, 29.2, 102, "Ideas", "Capture everything.", "#b49aee"],
	[47.3, 38.9, 43.6, "Plan", "Turn ideas into action.", "#ffb86d"],
	[-41.5, 29.6, 86.4, "", "", "1464822759023-fed622ff2c3b"],
	[44.3, 29, 157.6, "", "", "1470770841072-f978cf4d019e"],
	[-103.8, 30, -30, "Notes", "Jot it down.", "#8bb4ff"],
	[-105.2, 24, 90.9, "", "", "1470071459604-3b5ec3a7fe05"],
	[115.5, 31, 120, "Goals", "Track progress.", "#ef88a4"],
	[150, 32, -30, "Calm", "Breathe, reset.", "#7adcbb"],
	[178, 26, 70, "", "", "1500530855697-b586d89ba3ee"],
] as const;

// The slices are decorative. Keep one accessible copy of the content outside the ring.
function Panel({
	data,
	compact,
}: {
	data: (typeof panels)[number];
	compact: boolean;
}) {
	const [phi, arc, y, title, detail, color] = data;
	const n = Math.ceil(arc / (compact ? 7 : 3.4));
	const radius = 339,
		step = arc / n,
		half = (step * Math.PI) / 360;
	const width = (radius * arc * Math.PI) / 180,
		slice = width / n;
	const chord = 2 * radius * Math.sin(half) + 1.2;
	return (
		<div data-angle={phi}>
			{Array.from({ length: n }, (_, i) => {
				const angle = phi - arc / 2 + step * (i + 0.5);
				return (
					<div
						key={angle}
						className="oc-slice"
						style={{
							width: chord,
							left: -chord / 2,
							top: y - 41,
							transform:
								"rotateY(" +
								angle +
								"deg) translateZ(" +
								radius * Math.cos(half) +
								"px)",
						}}
					>
						<div
							className="oc-face"
							style={{
								width,
								left: -i * slice - (chord - slice) / 2,
								backgroundImage: title
									? undefined
									: "url(https://images.unsplash.com/photo-" +
										color +
										"?w=800&q=80)",
							}}
						>
							{title && (
								<>
									<span style={{ background: color }}>
										<MessageCircle size={16} />
									</span>
									<div>
										<b>{title}</b>
										<small>{detail}</small>
									</div>
								</>
							)}
						</div>
					</div>
				);
			})}
		</div>
	);
}

export function OrbitHero({
	brand = "Mindly",
	titleLine1 = "A clearer mind",
	titleLine2 = "for a brighter you.",
	subtitle = "Mindly helps you capture ideas, organize your thoughts,\nand stay focused — all in one beautiful space.",
	primaryCta = "Explore features",
	secondaryCta = "How it works",
	primaryHref = "#features",
	secondaryHref = "#how",
	ringSeconds = 46,
	className = "",
	portrait = "https://cdn.21st.dev/video-assets/user_301d0tM3ttjC11Mt7h14MfjnxiI/b67bebc2-a070-486b-9ef5-9a4a3fbb885c.webp",
}: OrbitHeroProps) {
	const scene = useRef<HTMLDivElement>(null),
		ring = useRef<HTMLDivElement>(null);
	const [paused, setPaused] = useState(false),
		[compact, setCompact] = useState(false);
	useEffect(() => {
		const el = scene.current;
		if (!el) return;
		const ro = new ResizeObserver(([box]) => {
			el.style.setProperty(
				"--oc-scale",
				String(Math.min(1, box.contentRect.width / 765)),
			);
			setCompact(box.contentRect.width < 600);
		});
		ro.observe(el);
		return () => ro.disconnect();
	}, []);
	useEffect(() => {
		const el = scene.current,
			rotor = ring.current;
		if (!el || !rotor) return;
		const reduced = matchMedia("(prefers-reduced-motion: reduce)");
		let visible = false;
		const children = Array.from(
			rotor.querySelectorAll<HTMLElement>("[data-angle]"),
		);
		const duration =
			Number.isFinite(ringSeconds) && ringSeconds > 0 ? ringSeconds : 46;
		let frame = 0,
			last = 0;
		const draw = (now: number) => {
			const delta = last ? Math.min(64, now - last) : 0;
			last = now;
			const angle =
				(Number(rotor.dataset.turn || 0) + (delta * 0.36) / duration) % 360;
			rotor.dataset.turn = String(angle);
			rotor.style.transform = "rotateY(" + angle + "deg)";
			for (const item of children) {
				item.classList.toggle(
					"oc-back",
					Math.cos(((Number(item.dataset.angle) + angle) * Math.PI) / 180) <
						0.02,
				);
			}
			if (visible && !paused && !reduced.matches && !document.hidden)
				frame = requestAnimationFrame(draw);
		};
		const sync = () => {
			cancelAnimationFrame(frame);
			last = 0;
			draw(0);
		};
		const io = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			sync();
		});
		io.observe(el);
		document.addEventListener("visibilitychange", sync);
		reduced.addEventListener("change", sync);
		sync();
		return () => {
			io.disconnect();
			cancelAnimationFrame(frame);
			document.removeEventListener("visibilitychange", sync);
			reduced.removeEventListener("change", sync);
		};
	}, [paused, ringSeconds, compact]);
	return (
		<section className={"orbit-cards " + className}>
			<header>
				<b>{brand}°</b>
				<button type="button" onClick={() => setPaused((p) => !p)}>
					{paused ? <Play size={15} /> : <Pause size={15} />}
					{paused ? "Resume" : "Pause"}
				</button>
			</header>
			<h1>
				{titleLine1}
				<em>{titleLine2}</em>
			</h1>
			<p>{subtitle}</p>
			<div className="oc-actions">
				<a href={primaryHref}>
					{primaryCta}
					<ArrowRight size={16} />
				</a>
				<a href={secondaryHref}>{secondaryCta}</a>
			</div>
			<aside aria-hidden="true">
				<AudioLines />
				Turn thoughts
				<br />
				into progress.
			</aside>
			<aside aria-hidden="true">
				<Users />
				Ideas, anytime,
				<br />
				anywhere.
			</aside>
			<div className="oc-scene" ref={scene} aria-hidden="true">
				<div className="oc-scale">
					<img
						key={portrait}
						onError={(e) => {
							e.currentTarget.hidden = true;
						}}
						src={portrait}
						alt=""
						width="720"
						height="537"
					/>
					<div className="oc-axis">
						<div ref={ring}>
							{panels.map((p) => (
								<Panel key={p[0]} data={p} compact={compact} />
							))}
						</div>
					</div>
				</div>
			</div>
			<ul>
				{panels.map(
					([, , , name, detail]) =>
						name && (
							<li key={name}>
								{name}. {detail}
							</li>
						),
				)}
			</ul>
		</section>
	);
}
export default OrbitHero;
