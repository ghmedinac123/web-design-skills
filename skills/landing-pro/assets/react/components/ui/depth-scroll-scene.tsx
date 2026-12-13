"use client";
import {
	useEffect,
	useMemo,
	useRef,
	useState,
	type CSSProperties,
	type ReactNode,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { CatmullRomCurve3, MathUtils, Vector3 } from "three";
import "./depth-scroll-scene.css";

type Point = [number, number, number];

export interface DepthScrollSceneProps {
	/** Camera positions from the top of the section to its end. At least two. */
	rail: Point[];
	/** What the camera looks at. One point, or one per stop of the rail. */
	aim: Point | Point[];
	/** The 3D content. Lights included. */
	children: ReactNode;
	/** Shown without WebGL, with reduced motion and until the first frame. */
	poster: ReactNode;
	/** HTML laid over the scene. Keep headings, copy and actions here. */
	overlay?: ReactNode;
	/** Scroll length of the section in viewport heights. */
	travel?: number;
	/** True when the content animates on its own, for example a shader with time. */
	live?: boolean;
	fov?: number;
	className?: string;
}

const curve = (points: Point[]) =>
	new CatmullRomCurve3(
		points.map((p) => new Vector3(...p)),
		false,
		"centripetal",
	);

/* Moves the camera along the rail. The scroll position lives in a ref, so a
   scroll never re-renders React; it only asks the canvas for one more frame. */
function Rig({
	progress,
	rail,
	aim,
	fov,
	live,
}: {
	progress: { current: number };
	rail: Point[];
	aim: Point | Point[];
	fov: number;
	live: boolean;
}) {
	const path = useMemo(() => curve(rail), [rail]);
	const look = useMemo(
		() => (Array.isArray(aim[0]) ? curve(aim as Point[]) : null),
		[aim],
	);
	const fixed = useMemo(
		() => (Array.isArray(aim[0]) ? null : new Vector3(...(aim as Point))),
		[aim],
	);
	const at = useRef(-1);
	const eye = useMemo(() => new Vector3(), []);
	const invalidate = useThree((s) => s.invalidate);
	useFrame(({ camera, size }, delta) => {
		const goal = progress.current;
		// The same share of the gap per second at 60 Hz and at 120 Hz.
		const k = 1 - Math.pow(1 - 0.12, Math.min(0.064, delta) * 60);
		at.current = at.current < 0 ? goal : at.current + (goal - at.current) * k;
		if (Math.abs(goal - at.current) < 0.0004) at.current = goal;
		path.getPoint(at.current, camera.position);
		camera.lookAt(look ? look.getPoint(at.current, eye) : fixed!);
		if ("fov" in camera) {
			// In portrait keep the horizontal field of a 4:3 frame.
			const aspect = size.width / size.height;
			const half =
				(Math.tan(MathUtils.degToRad(fov) / 2) * Math.max(aspect, 4 / 3)) /
				aspect;
			const next = MathUtils.radToDeg(2 * Math.atan(half));
			if (Math.abs(camera.fov - next) > 0.01) {
				camera.fov = next;
				camera.updateProjectionMatrix();
			}
		}
		if (live || at.current !== goal) invalidate();
	});
	return null;
}

export function DepthScrollScene({
	rail,
	aim,
	children,
	poster,
	overlay,
	travel = 3,
	live = false,
	fov = 40,
	className = "",
}: DepthScrollSceneProps) {
	const area = useRef<HTMLElement>(null);
	const progress = useRef(0);
	const redraw = useRef<() => void>(() => {});
	// The canvas is only mounted where a scroll journey makes sense, so reduced
	// motion and very low windows never create a WebGL context.
	const [on, setOn] = useState(false);
	const [ready, setReady] = useState(false);
	useEffect(() => {
		const mq = window.matchMedia(
			"(prefers-reduced-motion: no-preference) and (min-height: 30rem)",
		);
		const sync = () => {
			setOn(mq.matches);
			if (!mq.matches) setReady(false);
		};
		sync();
		mq.addEventListener("change", sync);
		return () => mq.removeEventListener("change", sync);
	}, []);
	useEffect(() => {
		const el = area.current;
		if (!el || !on) return;
		let frame = 0;
		const read = () => {
			frame = 0;
			const box = el.getBoundingClientRect();
			const range = box.height - window.innerHeight;
			progress.current =
				range > 0 ? Math.min(1, Math.max(0, -box.top / range)) : 0;
			redraw.current();
		};
		const ask = () => {
			if (!frame) frame = requestAnimationFrame(read);
		};
		window.addEventListener("scroll", ask, { passive: true });
		window.addEventListener("resize", ask, { passive: true });
		read();
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", ask);
			window.removeEventListener("resize", ask);
			redraw.current = () => {};
		};
	}, [on]);
	return (
		<section
			ref={area}
			className={"depth-scroll " + className}
			data-on={on}
			style={{ "--depth-travel": travel } as CSSProperties}
		>
			<div className="depth-stage">
				<div className="depth-poster">{poster}</div>
				{on && (
					<div className="depth-canvas" data-ready={ready} aria-hidden="true">
						<Canvas
							frameloop="demand"
							dpr={[1, 2]}
							camera={{ fov, near: 0.1, far: 200, position: rail[0] }}
							gl={{ antialias: true, powerPreference: "high-performance" }}
							fallback={null}
							onCreated={({ invalidate }) => {
								redraw.current = () => invalidate();
								setReady(true);
							}}
						>
							<Rig
								progress={progress}
								rail={rail}
								aim={aim}
								fov={fov}
								live={live}
							/>
							{children}
						</Canvas>
					</div>
				)}
				{overlay && <div className="depth-overlay">{overlay}</div>}
			</div>
		</section>
	);
}
export default DepthScrollScene;
