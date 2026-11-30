package dk.ulfen.pirates.species;

import java.util.List;

/** The shared numbers in data/pirates/rules.json: gunnery, rum, treasure maps, the cannon and flags. */
public record Rules(Gunnery gunnery, Rum rum, Treasure treasure, Thing cannon, List<Flag> flags) {
	public record Gunnery(double speed, double gravity, double drag, List<Double> elevations, Muzzle muzzle, double cooldown, double broadsideCooldown,
		float explosion, float ballDamage, float chainDamage, float shipDamage) {}

	public record Muzzle(double forward, double up) {}

	public record Rum(List<Effect> effects, int hunger) {}

	public record Effect(String id, int seconds, int amplifier) {}

	public record Treasure(int min, int max, int buryWithin, int digWithin, int depth) {}

	public record Thing(float width, float height, double health) {}

	public record Flag(String id, float width, float height, double health) {}

}
