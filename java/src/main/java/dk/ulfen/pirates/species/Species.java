package dk.ulfen.pirates.species;

import java.util.List;

import org.jspecify.annotations.Nullable;

/**
 * One being's stats, weapon, power and spawn rules, generated from src/creatures/*.mjs into
 * data/pirates/species.json by tools/java.mjs (the same numbers as the Bedrock add-on).
 */
public record Species(
	String id,
	String kind,
	double health,
	int xp,
	float width,
	float height,
	double speed,
	double attack,
	double knockbackResistance,
	double followRange,
	@Nullable Weapon weapon,
	String power,
	@Nullable Rally rally,
	@Nullable Lookout lookout,
	@Nullable Tame tame,
	boolean shoulder,
	Traits traits,
	Sounds sounds,
	List<Spawn> spawn,
	List<String> egg,
	List<String> animations,
	boolean glow
) {
	public boolean hostile() {
		return kind.equals("hostile");
	}

	public boolean hasAnimation(String name) {
		return animations.contains(name);
	}

	public boolean gun() {
		return weapon != null && weapon.type().equals("gun");
	}

	/** Gun (interval in seconds, spread in degrees) or cutlass. */
	public record Weapon(String type, List<Float> interval, float range, int burst, float spread, float damage) {}

	public record Rally(double radius, int seconds, int cooldown) {}

	public record Lookout(double radius, int cooldown) {}

	public record Tame(List<String> items, float chance) {}

	public record Traits(boolean noFall, boolean undead, boolean burnsInDaylight) {}

	public record Sounds(String ambient, String hurt, String death, String step, float pitchMin, float pitchMax, int interval) {}

	public record Spawn(List<String> biomes, String placement, int weight, int min, int max) {}
}
