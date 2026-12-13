import {
	OrbitHero,
	type OrbitHeroProps,
} from "@/components/ui/orbit-cards-hero";
const settings: OrbitHeroProps = {
	brand: "Mindly",
	titleLine1: "A clearer mind",
	titleLine2: "for a brighter you.",
	subtitle:
		"Mindly helps you capture ideas, organize your thoughts,\nand stay focused — all in one beautiful space.",
	primaryCta: "Explore features",
	secondaryCta: "How it works",
	ringSeconds: 46,
};
export default function Demo(props: OrbitHeroProps) {
	return (
		<div className="w-full bg-background">
			<OrbitHero {...settings} {...props} />
			<section id="features" className="p-8">
				<h2>One place for your ideas</h2>
				<p>Collect notes, plan next steps and keep goals in view.</p>
			</section>
			<section id="how" className="p-8">
				<h2>How it works</h2>
				<p>Capture a thought. Choose one next action. Set aside time for it.</p>
			</section>
		</div>
	);
}
