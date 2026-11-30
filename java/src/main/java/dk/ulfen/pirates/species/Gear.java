package dk.ulfen.pirates.species;

import org.jspecify.annotations.Nullable;

/**
 * One item of the mod, from data/pirates/items.json (src/items.mjs). `kind` is one of
 * basic, sword, gun, ammo, cannon, ship, flag, hat, armor, drink, map, treat.
 */
public record Gear(String id, String kind, int stack, @Nullable Sword sword, @Nullable Gun gun, @Nullable Hat hat, @Nullable Armor armor) {
	public record Sword(float damage, float speed, int durability, String tier, String repair, int enchant) {}

	public record Gun(float cooldown, float damage, float speed, float spread) {}

	public record Hat(int armor) {}

	public record Armor(int protection, int durability, String repair) {}
}
