package dk.ulfen.pirates.test;

import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.List;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;

import dk.ulfen.pirates.PirateRegistry;
import dk.ulfen.pirates.Sea;
import dk.ulfen.pirates.entity.CannonEntity;
import dk.ulfen.pirates.entity.Cannonball;
import dk.ulfen.pirates.entity.FlagEntity;
import dk.ulfen.pirates.entity.HostilePirate;
import dk.ulfen.pirates.entity.MusketBall;
import dk.ulfen.pirates.entity.PirateParrot;
import dk.ulfen.pirates.entity.ShipEntity;
import dk.ulfen.pirates.item.GunItem;
import dk.ulfen.pirates.item.TreasureMapItem;
import dk.ulfen.pirates.species.ShipSpec;
import dk.ulfen.pirates.species.Species;
import dk.ulfen.pirates.species.SpeciesRegistry;
import net.fabricmc.fabric.api.gametest.v1.GameTest;
import net.minecraft.core.BlockPos;
import net.minecraft.core.component.DataComponents;
import net.minecraft.world.item.component.ItemAttributeModifiers;
import net.minecraft.core.registries.Registries;
import net.minecraft.gametest.framework.GameTestHelper;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.entity.EquipmentSlot;
import net.minecraft.world.entity.Mob;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.phys.AABB;
import net.minecraft.world.phys.Vec3;

/**
 * Server-side checks run by `./gradlew runGameTest` (and in CI): every being spawns as the
 * right kind and size, the sea model matches the Bedrock one, ships sail and fire broadsides,
 * the cannon fires, guns shoot, hats are helmets, parrots are tamed and perch, the captain
 * rallies, treasure is buried, and the camp and ship templates bring their crews.
 */
public class PirateGameTests {
	private static <T extends Mob> T spawn(GameTestHelper helper, String id, int x, int z) {
		T m = helper.spawn(PirateRegistry.<T>type(id), new BlockPos(x, 1, z));
		m.setNoAi(true);
		return m;
	}

	@GameTest(maxTicks = 100)
	public void everyBeingSpawns(GameTestHelper helper) {
		int x = 1;
		for (Species s : SpeciesRegistry.all()) {
			Mob m = spawn(helper, s.id(), x % 8, 1 + (x / 8) * 4);
			x += 2;
			Class<?> expected = s.hostile() ? HostilePirate.class : PirateParrot.class;
			if (!expected.isInstance(m)) helper.fail(s.id() + " is a " + m.getClass().getSimpleName());
			if (Math.abs(m.getBbHeight() - s.height()) > 0.01F) helper.fail(s.id() + " is " + m.getBbHeight() + " tall, expected " + s.height());
			if (Math.abs(m.getMaxHealth() - s.health()) > 0.01) helper.fail(s.id() + " has " + m.getMaxHealth() + " health");
		}
		helper.succeed();
	}

	/** Sea.java agrees with src/lib/sea.mjs on every fixture tools/java.mjs wrote. */
	@GameTest(maxTicks = 20)
	public void seaMatchesJs(GameTestHelper helper) {
		JsonArray fixtures;
		try (InputStream in = PirateGameTests.class.getResourceAsStream("/data/pirates/sea_fixtures.json")) {
			fixtures = new Gson().fromJson(new InputStreamReader(in, StandardCharsets.UTF_8), JsonArray.class);
		} catch (IOException e) {
			throw new IllegalStateException(e);
		}
		int checked = 0;
		for (JsonElement el : fixtures) {
			JsonObject f = el.getAsJsonObject();
			ShipSpec ship = SpeciesRegistry.ship(f.get("ship").getAsString());
			JsonObject w = f.getAsJsonObject("wind");
			Sea.Env env = new Sea.Env(true, false, false, new Sea.Wind(w.get("yaw").getAsDouble(), w.get("strength").getAsDouble()));
			Sea.State s = Sea.State.initial(f.get("start").getAsDouble());
			JsonArray inputs = f.getAsJsonArray("inputs"), states = f.getAsJsonArray("states");
			for (int t = 0; t < inputs.size(); t++) {
				JsonArray in = inputs.get(t).getAsJsonArray(), want = states.get(t).getAsJsonArray();
				Sea.Step r = Sea.step(s, in.get(0).getAsInt(), in.get(1).getAsInt(), ship.sea(), env);
				s = r.state();
				double[] got = { s.yaw(), s.speed(), s.sail(), r.vx(), r.vz() };
				for (int k = 0; k < got.length; k++) {
					if (Math.abs(got[k] - want.get(k).getAsDouble()) > 1e-4) helper.fail(ship.id() + " tick " + t + " value " + k + ": " + got[k] + " vs " + want.get(k));
				}
				checked++;
			}
		}
		if (checked == 0) helper.fail("No sea fixtures");
		helper.succeed();
	}

	/** A sloop on water sails ahead with full sail, and fires a broadside of its guns. */
	@GameTest(maxTicks = 200)
	public void sloopSailsAndFires(GameTestHelper helper) {
		for (int x = 0; x < 8; x++) for (int z = 0; z < 8; z++) helper.setBlock(new BlockPos(x, 1, z), Blocks.WATER);
		ShipEntity ship = helper.spawn(PirateRegistry.SHIPS.get("pirate_sloop"), new BlockPos(5, 2, 3));
		Vec3 start = ship.position();
		ship.testInput = new int[] { 1, 0 };
		int balls = ship.broadside(90, PirateRegistry.item("cannonball"), null);
		if (balls != ship.spec.guns().size() || balls < 1) helper.fail("The broadside fired " + balls);
		helper.succeedWhen(() -> helper.assertTrue(ship.position().distanceTo(start) > 1.0 && ship.sea().sail() > 0.5, "The sloop has not sailed: " + ship.position()));
	}

	/** The cannon fires a ball and takes the ammunition. */
	@GameTest(maxTicks = 60)
	public void cannonFires(GameTestHelper helper) {
		CannonEntity cannon = helper.spawn(PirateRegistry.CANNON, new BlockPos(2, 1, 2));
		if (!cannon.fire(null)) helper.fail("The cannon did not fire");
		long balls = helper.getLevel().getEntitiesOfClass(Cannonball.class, cannon.getBoundingBox().inflate(4)).size();
		if (balls != 1) helper.fail(balls + " balls");
		if (cannon.stepElevation(null) != 2) helper.fail("Elevation did not step");
		helper.succeed();
	}

	/** Guns shoot musket balls; flags and ships spawn; hats are helmets. */
	@GameTest(maxTicks = 60)
	public void gearWorks(GameTestHelper helper) {
		var player = helper.makeMockServerPlayerInLevel();
		MusketBall ball = GunItem.fire(helper.getLevel(), player, SpeciesRegistry.gear("musket").gun());
		if (ball.damage() < 10) helper.fail("The musket does " + ball.damage());
		for (var type : PirateRegistry.FLAGS.values()) if (!(helper.spawn(type, new BlockPos(1, 1, 1)) instanceof FlagEntity)) helper.fail("Flag");
		for (String hat : List.of("tricorne", "captains_hat", "bandana", "eyepatch")) {
			ItemStack stack = new ItemStack(PirateRegistry.item(hat));
			var equippable = stack.get(DataComponents.EQUIPPABLE);
			if (equippable == null || equippable.slot() != EquipmentSlot.HEAD) helper.fail(hat + " is not worn on the head");
			double armor = stack.getOrDefault(DataComponents.ATTRIBUTE_MODIFIERS, ItemAttributeModifiers.EMPTY).compute(Attributes.ARMOR, 0, EquipmentSlot.HEAD);
			if (armor < 1) helper.fail(hat + " gives no armour as a helmet");
		}
		helper.succeed();
	}

	/** Parrots take crackers and become tame, and ride on their owner's shoulder. */
	@GameTest(maxTicks = 100)
	public void parrotTamesAndPerches(GameTestHelper helper) {
		var player = helper.makeMockServerPlayerInLevel();
		PirateParrot p = spawn(helper, "pirate_parrot", 2, 2);
		player.setItemInHand(InteractionHand.MAIN_HAND, new ItemStack(PirateRegistry.item("cracker"), 64));
		for (int k = 0; k < 60 && !p.isTame(); k++) p.mobInteract(player, InteractionHand.MAIN_HAND);
		if (!p.isTame() || !p.isOwnedBy(player)) helper.fail("The parrot was not tamed");
		if (!p.perch(player) || !p.isPerched()) helper.fail("The parrot did not perch");
		helper.succeed();
	}

	/** The captain rallies the crew when hurt. */
	@GameTest(maxTicks = 60)
	public void captainRallies(GameTestHelper helper) {
		HostilePirate captain = spawn(helper, "pirate_captain", 2, 2);
		HostilePirate deck = spawn(helper, "pirate_deckhand", 4, 2);
		if (captain.logic().rally(helper.getLevel()) < 2) helper.fail("The rally reached no one");
		if (deck.getActiveEffects().isEmpty()) helper.fail("The deckhand was not rallied");
		helper.succeed();
	}

	/** A treasure map charts a spot, and the treasure is a chest under it. */
	@GameTest(maxTicks = 40)
	public void treasureIsBuried(GameTestHelper helper) {
		var player = helper.makeMockServerPlayerInLevel();
		ItemStack map = new ItemStack(PirateRegistry.item("treasure_map"));
		TreasureMapItem.Target t = TreasureMapItem.chart(map, player);
		if (t == null || Math.hypot(t.x() - player.getX(), t.z() - player.getZ()) < 200) helper.fail("Bad target " + t);
		BlockPos at = helper.absolutePos(new BlockPos(3, 0, 3));
		int y = TreasureMapItem.bury(helper.getLevel(), at.getX(), at.getZ());
		if (!helper.getLevel().getBlockState(new BlockPos(at.getX(), y, at.getZ())).is(Blocks.CHEST)) helper.fail("No chest at y " + y);
		helper.succeed();
	}

	private static void structure(GameTestHelper helper, String name, int crew) {
		if (helper.getLevel().registryAccess().lookupOrThrow(Registries.STRUCTURE).getValue(PirateRegistry.id(name)) == null) helper.fail("No " + name + " structure");
		AABB area = helper.getBounds();
		List<HostilePirate> pirates = helper.getLevel().getEntitiesOfClass(HostilePirate.class, area);
		if (pirates.size() != crew) helper.fail(pirates.size() + " pirates in the " + name + ", expected " + crew);
		for (HostilePirate p : pirates) if (!p.isPersistenceRequired()) helper.fail("A pirate in the " + name + " may despawn");
		long chests = BlockPos.betweenClosedStream(area.deflate(0.5)).filter(p -> helper.getLevel().getBlockState(p).is(Blocks.CHEST)).count();
		if (chests != 1) helper.fail(chests + " chests in the " + name);
		helper.succeed();
	}

	@GameTest(structure = "pirates:camp", maxTicks = 60)
	public void camp(GameTestHelper helper) {
		structure(helper, "camp", 4);
	}

	@GameTest(structure = "pirates:ship", maxTicks = 60)
	public void ship(GameTestHelper helper) {
		structure(helper, "ship", 5);
	}
}
