import { DepthScrollScene } from "@/components/ui/depth-scroll-scene";

// Replace the boxes with the model of the product and the poster with a render of it.
export default function Demo() {
	return (
		<div className="w-full">
			<DepthScrollScene
				rail={[
					[0, 1.2, 9],
					[3.5, 1.6, 4],
					[0.5, 2.4, -1],
				]}
				aim={[
					[0, 0.6, 0],
					[0, 0.8, -2],
					[0, 0.5, -6],
				]}
				poster={
					<div
						style={{
							height: "100%",
							background: "linear-gradient(#0b1f3a, #05070c)",
						}}
					/>
				}
				overlay={
					<div className="p-8">
						<h1>Mira la pieza por dentro</h1>
						<a href="#detalle">Ver medidas</a>
					</div>
				}
			>
				<color attach="background" args={["#05070c"]} />
				<fog attach="fog" args={["#05070c", 6, 22]} />
				<ambientLight intensity={0.4} />
				<directionalLight position={[4, 6, 3]} intensity={2.2} />
				{[0, -3, -6].map((z) => (
					<mesh key={z} position={[z === -3 ? 1.4 : -1.2, 0.6, z]}>
						<boxGeometry args={[1.2, 1.2, 1.2]} />
						<meshStandardMaterial color="#1f6feb" roughness={0.35} />
					</mesh>
				))}
			</DepthScrollScene>
			<section id="detalle" className="p-8">
				<h2>Medidas</h2>
			</section>
		</div>
	);
}
