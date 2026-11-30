package dk.ulfen.pirates;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.function.Predicate;

import dk.ulfen.pirates.entity.CannonEntity;
import dk.ulfen.pirates.entity.Cannonball;
import dk.ulfen.pirates.entity.FlagEntity;
import dk.ulfen.pirates.entity.HostilePirate;
import dk.ulfen.pirates.entity.MusketBall;
import dk.ulfen.pirates.entity.PirateParrot;
import dk.ulfen.pirates.entity.ShipEntity;
import dk.ulfen.pirates.item.AmmoItem;
import dk.ulfen.pirates.item.GunItem;
import dk.ulfen.pirates.item.PlaceItem;
import dk.ulfen.pirates.item.ShipItem;
import dk.ulfen.pirates.item.TreasureMapItem;
import dk.ulfen.pirates.species.Gear;
import dk.ulfen.pirates.species.Rules;
import dk.ulfen.pirates.species.ShipSpec;
import dk.ulfen.pirates.species.Species;
import dk.ulfen.pirates.species.SpeciesRegistry;
import net.fabricmc.fabric.api.biome.v1.BiomeModifications;
import net.fabricmc.fabric.api.biome.v1.BiomeSelectionContext;
import net.fabricmc.fabric.api.biome.v1.BiomeSelectors;
import net.fabricmc.fabric.api.creativetab.v1.FabricCreativeModeTab;
import net.fabricmc.fabric.api.object.builder.v1.entity.FabricDefaultAttributeRegistry;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Holder;
import net.minecraft.core.Registry;
import net.minecraft.core.component.DataComponents;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.Identifier;
import net.minecraft.resources.ResourceKey;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.tags.BiomeTags;
import net.minecraft.tags.TagKey;
import net.minecraft.util.RandomSource;
import net.minecraft.world.Difficulty;
import net.minecraft.world.effect.MobEffectInstance;
import net.minecraft.world.entity.EntitySpawnReason;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.EquipmentSlot;
import net.minecraft.world.entity.EquipmentSlotGroup;
import net.minecraft.world.entity.Mob;
import net.minecraft.world.entity.MobCategory;
import net.minecraft.world.entity.SpawnPlacementTypes;
import net.minecraft.world.entity.SpawnPlacements;
import net.minecraft.world.entity.ai.attributes.AttributeModifier;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.minecraft.world.entity.monster.Monster;
import net.minecraft.world.food.FoodProperties;
import net.minecraft.world.item.CreativeModeTab;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.ItemUseAnimation;
import net.minecraft.world.item.Items;
import net.minecraft.world.item.SpawnEggItem;
import net.minecraft.world.item.ToolMaterial;
import net.minecraft.world.item.component.Consumable;
import net.minecraft.world.item.component.ItemAttributeModifiers;
import net.minecraft.world.item.consume_effects.ApplyStatusEffectsConsumeEffect;
import net.minecraft.world.item.equipment.ArmorMaterial;
import net.minecraft.world.item.equipment.ArmorType;
import net.minecraft.world.item.equipment.EquipmentAsset;
import net.minecraft.world.item.equipment.EquipmentAssets;
import net.minecraft.world.item.equipment.Equippable;
import net.minecraft.world.level.ServerLevelAccessor;
import net.minecraft.world.level.biome.Biome;
import net.minecraft.world.level.biome.Biomes;
import net.minecraft.world.level.levelgen.Heightmap;

/** Everything the mod adds to the game registries: the crew, the parrot, ships, cannons, flags, shots, items and the creative tab. */
public final class PirateRegistry {
	/** Entity types of the beings by species id, in the order of src/creatures/index.mjs. */
	public static final Map<String, EntityType<? extends Mob>> TYPES = new LinkedHashMap<>();
	public static final Map<String, EntityType<ShipEntity>> SHIPS = new LinkedHashMap<>();
	public static final Map<String, EntityType<FlagEntity>> FLAGS = new LinkedHashMap<>();
	public static final Map<String, Item> SPAWN_EGGS = new LinkedHashMap<>();
	public static final Map<String, Item> ITEMS = new LinkedHashMap<>();
	public static EntityType<CannonEntity> CANNON;
	public static EntityType<Cannonball> CANNONBALL;
	public static EntityType<Cannonball> CHAIN_SHOT;
	public static EntityType<MusketBall> MUSKET_BALL;

	private PirateRegistry() {}

	public static Identifier id(String path) {
		return Identifier.fromNamespaceAndPath(Pirates.MOD_ID, path);
	}

	public static Item item(String id) {
		Item i = ITEMS.get(id);
		if (i == null) throw new IllegalArgumentException("Unknown item " + id);
		return i;
	}

	@SuppressWarnings("unchecked")
	public static <T extends Mob> EntityType<T> type(String speciesId) {
		EntityType<? extends Mob> t = TYPES.get(speciesId);
		if (t == null) throw new IllegalArgumentException("Unknown being " + speciesId);
		return (EntityType<T>) t;
	}

	private static <T extends net.minecraft.world.entity.Entity> EntityType<T> entity(String name, EntityType.Builder<T> builder) {
		ResourceKey<EntityType<?>> key = ResourceKey.create(Registries.ENTITY_TYPE, id(name));
		return Registry.register(BuiltInRegistries.ENTITY_TYPE, key, builder.build(key));
	}

	static void register() {
		for (Species s : SpeciesRegistry.all()) registerBeing(s);
		for (ShipSpec s : SpeciesRegistry.ships()) {
			EntityType<ShipEntity> type = entity(s.id(), EntityType.Builder.<ShipEntity>of(ShipEntity::new, MobCategory.MISC).sized(s.width(), s.height()).clientTrackingRange(16));
			FabricDefaultAttributeRegistry.register(type, ShipEntity.createAttributes(s));
			SHIPS.put(s.id(), type);
		}
		Rules rules = SpeciesRegistry.rules();
		CANNON = entity("cannon", EntityType.Builder.of(CannonEntity::new, MobCategory.MISC).sized(rules.cannon().width(), rules.cannon().height()).clientTrackingRange(10));
		FabricDefaultAttributeRegistry.register(CANNON, CannonEntity.createAttributes());
		for (Rules.Flag f : rules.flags()) {
			EntityType<FlagEntity> type = entity(f.id(), EntityType.Builder.of(FlagEntity::new, MobCategory.MISC).sized(f.width(), f.height()).clientTrackingRange(10));
			FabricDefaultAttributeRegistry.register(type, FlagEntity.createAttributes(f.health()));
			FLAGS.put(f.id(), type);
		}
		CANNONBALL = entity("cannonball", EntityType.Builder.<Cannonball>of(Cannonball::new, MobCategory.MISC).sized(0.3F, 0.3F).clientTrackingRange(10).updateInterval(1));
		CHAIN_SHOT = entity("chain_shot", EntityType.Builder.<Cannonball>of(Cannonball::new, MobCategory.MISC).sized(0.3F, 0.3F).clientTrackingRange(10).updateInterval(1));
		MUSKET_BALL = entity("musket_ball", EntityType.Builder.<MusketBall>of(MusketBall::new, MobCategory.MISC).sized(0.2F, 0.2F).clientTrackingRange(8).updateInterval(1));

		registerItems();

		CreativeModeTab tab = FabricCreativeModeTab.builder()
			.title(Component.translatable("itemGroup." + Pirates.MOD_ID))
			.icon(() -> new ItemStack(item("pirate_galleon")))
			.displayItems((params, out) -> {
				ITEMS.values().forEach(out::accept);
				SPAWN_EGGS.values().forEach(out::accept);
			})
			.build();
		Registry.register(BuiltInRegistries.CREATIVE_MODE_TAB, id("pirates"), tab);
	}

	private static void registerBeing(Species s) {
		EntityType.Builder<? extends Mob> builder = s.hostile()
			? EntityType.Builder.<HostilePirate>of(HostilePirate::new, MobCategory.MONSTER)
			: EntityType.Builder.<PirateParrot>of(PirateParrot::new, MobCategory.CREATURE);
		builder.sized(s.width(), s.height()).eyeHeight(s.height() * 0.88F).clientTrackingRange(10);
		EntityType<? extends Mob> type = entity(s.id(), builder);
		TYPES.put(s.id(), type);
		FabricDefaultAttributeRegistry.register(type, s.hostile() ? HostilePirate.createAttributes(s) : PirateParrot.createAttributes(s));
		registerSpawns(s, type);
	}

	// ---------------------------------------------------------------- items

	private static Item register(String name, Function<Item.Properties, Item> factory, Item.Properties props) {
		ResourceKey<Item> key = ResourceKey.create(Registries.ITEM, id(name));
		return Registry.register(BuiltInRegistries.ITEM, key, factory.apply(props.setId(key)));
	}

	/** The coat: leather and wool, a little better than a leather tunic. */
	private static final ArmorMaterial COAT = new ArmorMaterial(9, Map.of(ArmorType.HELMET, 1, ArmorType.CHESTPLATE, 4, ArmorType.LEGGINGS, 2, ArmorType.BOOTS, 1), 15,
		SoundEvents.ARMOR_EQUIP_LEATHER, 0.0F, 0.0F, TagKey.create(Registries.ITEM, id("repairs_pirate_armor")), ResourceKey.create(EquipmentAssets.ROOT_ID, id("pirate")));

	/** A hat is a helmet: worn on the head, with its armour. Its 3D model is drawn on the head (no armour texture). */
	private static Item.Properties hat(String id, int armor) {
		return new Item.Properties().stacksTo(1)
			.component(DataComponents.EQUIPPABLE, Equippable.builder(EquipmentSlot.HEAD).setEquipSound(SoundEvents.ARMOR_EQUIP_LEATHER).build())
			.attributes(ItemAttributeModifiers.builder()
				.add(Attributes.ARMOR, new AttributeModifier(id(id + "_armor"), armor, AttributeModifier.Operation.ADD_VALUE), EquipmentSlotGroup.HEAD)
				.build());
	}

	private static Item.Properties rum() {
		Rules.Rum r = SpeciesRegistry.rules().rum();
		List<MobEffectInstance> effects = new ArrayList<>();
		for (Rules.Effect e : r.effects()) {
			Holder<net.minecraft.world.effect.MobEffect> effect = BuiltInRegistries.MOB_EFFECT.get(Identifier.withDefaultNamespace(e.id())).orElseThrow();
			effects.add(new MobEffectInstance(effect, e.seconds() * 20, e.amplifier()));
		}
		Consumable drink = Consumable.builder().consumeSeconds(1.6F).animation(ItemUseAnimation.DRINK).sound(SoundEvents.GENERIC_DRINK).hasConsumeParticles(false)
			.onConsume(new ApplyStatusEffectsConsumeEffect(effects)).build();
		FoodProperties food = new FoodProperties.Builder().nutrition(r.hunger()).saturationModifier(0.1F).alwaysEdible().build();
		return new Item.Properties().stacksTo(16).food(food, drink).usingConvertsTo(Items.GLASS_BOTTLE);
	}

	private static void registerItems() {
		for (Gear g : SpeciesRegistry.gear()) {
			Item.Properties p = new Item.Properties().stacksTo(g.stack());
			Item item = switch (g.kind()) {
				case "sword" -> {
					Gear.Sword s = g.sword();
					boolean diamond = s.tier().equals("diamond");
					// The material adds 2 (iron) or 3 (diamond), the fist 1.
					yield register(g.id(), Item::new, p.sword(diamond ? ToolMaterial.DIAMOND : ToolMaterial.IRON, s.damage() - 1 - (diamond ? 3 : 2), s.speed()).durability(s.durability()));
				}
				case "gun" -> register(g.id(), props -> new GunItem(g, props), p);
				case "ammo" -> g.id().equals("lead_shot") ? register(g.id(), Item::new, p) : register(g.id(), AmmoItem::new, p);
				case "cannon" -> register(g.id(), props -> new PlaceItem(() -> CANNON, props), p);
				case "flag" -> register(g.id(), props -> new PlaceItem(() -> FLAGS.get(g.id()), props), p);
				case "ship" -> register(g.id(), props -> new ShipItem(() -> SHIPS.get(g.id()), props), p);
				case "hat" -> register(g.id(), Item::new, hat(g.id(), g.hat().armor()));
				case "armor" -> register(g.id(), Item::new, p.humanoidArmor(COAT, ArmorType.CHESTPLATE));
				case "drink" -> register(g.id(), Item::new, rum());
				case "map" -> register(g.id(), TreasureMapItem::new, p);
				default -> register(g.id(), Item::new, p);
			};
			ITEMS.put(g.id(), item);
		}
		for (Species s : SpeciesRegistry.all()) {
			SPAWN_EGGS.put(s.id(), register(s.id() + "_spawn_egg", SpawnEggItem::new, new Item.Properties().spawnEgg(TYPES.get(s.id()))));
		}
	}

	// ---------------------------------------------------------------- spawning

	@SuppressWarnings({ "unchecked", "rawtypes" })
	private static void registerSpawns(Species s, EntityType<? extends Mob> type) {
		SpawnPlacements.register((EntityType) type, SpawnPlacementTypes.ON_GROUND, Heightmap.Types.MOTION_BLOCKING_NO_LEAVES,
			(SpawnPlacements.SpawnPredicate) (t, level, reason, pos, random) -> checkSpawn(s, (EntityType<? extends Mob>) t, level, reason, pos, random));
		MobCategory category = s.hostile() ? MobCategory.MONSTER : MobCategory.CREATURE;
		for (Species.Spawn sp : s.spawn()) {
			Predicate<BiomeSelectionContext> where = sp.biomes().stream().map(PirateRegistry::biomes).reduce(Predicate::or).orElse(c -> false);
			BiomeModifications.addSpawn(where, category, type, sp.weight(), sp.min(), sp.max());
		}
	}

	/** A spawn is allowed if any of the species' spawn entries allows it here (biome and placement). */
	@SuppressWarnings({ "unchecked", "rawtypes" })
	private static boolean checkSpawn(Species s, EntityType<? extends Mob> type, ServerLevelAccessor level, EntitySpawnReason reason, BlockPos pos, RandomSource random) {
		if (s.hostile() && level.getDifficulty() == Difficulty.PEACEFUL) return false;
		boolean spawner = reason == EntitySpawnReason.SPAWNER || reason == EntitySpawnReason.TRIAL_SPAWNER;
		Holder<Biome> biome = level.getBiome(pos);
		EntityType raw = type;
		for (Species.Spawn sp : s.spawn()) {
			if (!spawner && sp.biomes().stream().noneMatch(b -> inBiome(biome, b))) continue;
			boolean ok = switch (sp.placement()) {
				case "night" -> s.hostile() ? Monster.checkMonsterSpawnRules(raw, level, reason, pos, random) : level.getRawBrightness(pos, 0) <= 7;
				case "day" -> Mob.checkMobSpawnRules(raw, level, reason, pos, random) && level.getRawBrightness(pos, 0) > 8;
				case "any" -> s.hostile() ? Monster.checkAnyLightMonsterSpawnRules(raw, level, reason, pos, random) : Mob.checkMobSpawnRules(raw, level, reason, pos, random);
				default -> false;
			};
			if (ok) return true;
		}
		return false;
	}

	/** Biome groups used in the shared spec (src/lib/behavior.mjs has the Bedrock tags). */
	private static final Map<String, List<Object>> BIOMES = new LinkedHashMap<>();

	static {
		BIOMES.put("forest", List.of(BiomeTags.IS_FOREST));
		BIOMES.put("plains", List.of(Biomes.PLAINS, Biomes.SUNFLOWER_PLAINS));
		BIOMES.put("jungle", List.of(BiomeTags.IS_JUNGLE));
		BIOMES.put("beach", List.of(BiomeTags.IS_BEACH));
		BIOMES.put("ocean", List.of(BiomeTags.IS_OCEAN));
		BIOMES.put("overworld", List.of(BiomeTags.IS_OVERWORLD));
	}

	private static List<Object> group(String name) {
		List<Object> g = BIOMES.get(name);
		if (g == null) throw new IllegalArgumentException("Unknown biome group " + name);
		return g;
	}

	@SuppressWarnings("unchecked")
	private static Predicate<BiomeSelectionContext> biomes(String name) {
		List<Predicate<BiomeSelectionContext>> out = new ArrayList<>();
		List<ResourceKey<Biome>> keys = new ArrayList<>();
		for (Object o : group(name)) {
			if (o instanceof TagKey<?> tag) out.add(BiomeSelectors.tag((TagKey<Biome>) tag));
			else keys.add((ResourceKey<Biome>) o);
		}
		if (!keys.isEmpty()) out.add(BiomeSelectors.includeByKey(keys));
		return out.stream().reduce(Predicate::or).orElse(c -> false);
	}

	@SuppressWarnings("unchecked")
	private static boolean inBiome(Holder<Biome> biome, String name) {
		for (Object o : group(name)) {
			if (o instanceof TagKey<?> tag ? biome.is((TagKey<Biome>) tag) : biome.is((ResourceKey<Biome>) o)) return true;
		}
		return false;
	}
}
