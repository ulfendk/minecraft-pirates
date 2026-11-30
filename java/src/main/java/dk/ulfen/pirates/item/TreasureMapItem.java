package dk.ulfen.pirates.item;

import dk.ulfen.pirates.Pirates;
import dk.ulfen.pirates.Sea;
import dk.ulfen.pirates.species.Rules;
import dk.ulfen.pirates.species.SpeciesRegistry;
import net.minecraft.core.BlockPos;
import net.minecraft.core.component.DataComponents;
import net.minecraft.core.particles.DustParticleOptions;
import net.minecraft.core.registries.Registries;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.Identifier;
import net.minecraft.resources.ResourceKey;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.entity.EquipmentSlot;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.component.CustomData;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.entity.ChestBlockEntity;
import net.minecraft.world.level.levelgen.Heightmap;
import org.jspecify.annotations.Nullable;

/**
 * A treasure map. Use it and it picks a spot a few hundred blocks away; while you hold it,
 * it tells you how far and which way. Come close and the treasure is buried a few blocks
 * under the spot (a chest with the treasure loot); stand on it and it says "Dig here!".
 * The same rules as the Bedrock add-on (scripts/treasure.js).
 */
public class TreasureMapItem extends Item {
	public TreasureMapItem(Properties props) {
		super(props);
	}

	public record Target(int x, int z, @Nullable Integer y, String dim) {}

	public static @Nullable Target target(ItemStack stack) {
		CompoundTag t = stack.getOrDefault(DataComponents.CUSTOM_DATA, CustomData.EMPTY).copyTag();
		if (!t.contains("TreasureX")) return null;
		return new Target(t.getIntOr("TreasureX", 0), t.getIntOr("TreasureZ", 0), t.contains("TreasureY") ? t.getIntOr("TreasureY", 0) : null, t.getStringOr("TreasureDim", ""));
	}

	/** Pick the treasure's spot for a new map. */
	public static Target chart(ItemStack stack, Entity at) {
		Rules.Treasure r = SpeciesRegistry.rules().treasure();
		double a = at.getRandom().nextDouble() * Math.PI * 2;
		double d = r.min() + at.getRandom().nextDouble() * (r.max() - r.min());
		int x = (int) Math.floor(at.getX() + Math.cos(a) * d), z = (int) Math.floor(at.getZ() + Math.sin(a) * d);
		String dim = at.level().dimension().identifier().toString();
		CustomData.update(DataComponents.CUSTOM_DATA, stack, tag -> {
			tag.putInt("TreasureX", x);
			tag.putInt("TreasureZ", z);
			tag.putString("TreasureDim", dim);
		});
		return target(stack);
	}

	/** Bury the chest under (x, z). Returns its y. */
	public static int bury(ServerLevel level, int x, int z) {
		int y = level.getHeight(Heightmap.Types.OCEAN_FLOOR, x, z) - 1 - SpeciesRegistry.rules().treasure().depth();
		BlockPos pos = new BlockPos(x, y, z);
		level.setBlock(pos, Blocks.CHEST.defaultBlockState(), 3);
		if (level.getBlockEntity(pos) instanceof ChestBlockEntity chest) {
			chest.setLootTable(ResourceKey.create(Registries.LOOT_TABLE, Identifier.fromNamespaceAndPath(Pirates.MOD_ID, "chests/treasure")), level.getRandom().nextLong());
		}
		return y;
	}

	private static Component dir(double yaw) {
		return Component.translatable(Pirates.MOD_ID + ".dir." + Sea.compass(yaw));
	}

	/** Tell the holder where the treasure is, burying it once they are close. */
	public static void guide(ServerLevel level, ServerPlayer player, ItemStack stack) {
		Target t = target(stack);
		if (t == null) return;
		String ns = Pirates.MOD_ID;
		if (!t.dim().equals(level.dimension().identifier().toString())) {
			player.sendOverlayMessage(Component.translatable(ns + ".map.other_world"));
			return;
		}
		Rules.Treasure r = SpeciesRegistry.rules().treasure();
		double x = player.getX(), z = player.getZ();
		long d = Math.round(Math.hypot(t.x() + 0.5 - x, t.z() + 0.5 - z));
		Component way = dir(Sea.yawTo(x, z, t.x() + 0.5, t.z() + 0.5));
		Integer y = t.y();
		if (d < r.buryWithin() && y == null && level.hasChunkAt(new BlockPos(t.x(), 64, t.z()))) {
			int buried = bury(level, t.x(), t.z());
			CustomData.update(DataComponents.CUSTOM_DATA, stack, tag -> tag.putInt("TreasureY", buried));
			y = buried;
		}
		if (y != null && d <= r.digWithin()) {
			player.sendOverlayMessage(Component.translatable(ns + ".map.dig"));
			return;
		}
		if (d < r.buryWithin()) {
			int top = level.getHeight(Heightmap.Types.MOTION_BLOCKING, t.x(), t.z());
			for (int k = -2; k <= 2; k++) for (int s : new int[] { 1, -1 }) {
				level.sendParticles(player, new DustParticleOptions(0xC02018, 1.2F), true, false, t.x() + 0.5 + k * 0.4, top + 0.2, t.z() + 0.5 + s * k * 0.4, 1, 0, 0, 0, 0);
			}
			player.sendOverlayMessage(Component.translatable(ns + ".map.near", d, way));
			return;
		}
		player.sendOverlayMessage(Component.translatable(ns + ".map.far", d, way));
	}

	@Override
	public InteractionResult use(Level level, Player player, InteractionHand hand) {
		ItemStack stack = player.getItemInHand(hand);
		if (level instanceof ServerLevel server && player instanceof ServerPlayer sp) {
			if (target(stack) == null) {
				Target t = chart(stack, player);
				player.playSound(SoundEvents.BOOK_PAGE_TURN, 1, 1);
				sp.sendOverlayMessage(Component.translatable(Pirates.MOD_ID + ".map.new", Math.round(Math.hypot(t.x() - player.getX(), t.z() - player.getZ())),
					dir(Sea.yawTo(player.getX(), player.getZ(), t.x(), t.z()))));
			} else guide(server, sp, stack);
		}
		return InteractionResult.SUCCESS;
	}

	@Override
	public void inventoryTick(ItemStack stack, ServerLevel level, Entity entity, @Nullable EquipmentSlot slot) {
		if (slot == EquipmentSlot.MAINHAND && entity instanceof ServerPlayer p && entity.tickCount % 10 == 0) guide(level, p, stack);
	}
}
