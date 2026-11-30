package dk.ulfen.pirates.entity;

import com.geckolib.animatable.GeoEntity;
import com.geckolib.animatable.instance.AnimatableInstanceCache;
import com.geckolib.animatable.manager.AnimatableManager;
import com.geckolib.animation.AnimationController;
import com.geckolib.animation.RawAnimation;
import com.geckolib.animation.object.PlayState;
import com.geckolib.util.GeckoLibUtil;

import dk.ulfen.pirates.PirateRegistry;
import dk.ulfen.pirates.Pirates;
import dk.ulfen.pirates.species.Rules;
import dk.ulfen.pirates.species.SpeciesRegistry;
import net.minecraft.core.particles.ParticleTypes;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.sounds.SoundEvent;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.damagesource.DamageSource;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.Mob;
import net.minecraft.world.entity.ai.attributes.AttributeSupplier;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.storage.ValueInput;
import net.minecraft.world.level.storage.ValueOutput;
import net.minecraft.world.phys.Vec3;
import org.jspecify.annotations.Nullable;

/**
 * The cannon: it stands where it was put. Use it with Cannonballs or Chain Shot and it
 * turns to where you look and fires; sneak and use it to step through its elevations.
 * Only players' blows break it, and then it drops itself.
 */
public class CannonEntity extends Mob implements GeoEntity {
	private final AnimatableInstanceCache geoCache = GeckoLibUtil.createInstanceCache(this);
	private int elevation = 1;
	private long readyAt;

	public CannonEntity(EntityType<? extends CannonEntity> type, Level level) {
		super(type, level);
	}

	private static Rules.Gunnery g() {
		return SpeciesRegistry.rules().gunnery();
	}

	public static AttributeSupplier.Builder createAttributes() {
		return Mob.createMobAttributes()
			.add(Attributes.MAX_HEALTH, SpeciesRegistry.rules().cannon().health())
			.add(Attributes.MOVEMENT_SPEED, 0)
			.add(Attributes.KNOCKBACK_RESISTANCE, 1);
	}

	public int elevation() {
		return this.elevation;
	}

	public int stepElevation(@Nullable Player player) {
		this.elevation = (this.elevation + 1) % g().elevations().size();
		if (player instanceof ServerPlayer sp) {
			sp.sendOverlayMessage(Component.translatable(Pirates.MOD_ID + ".hud.elevation", Math.round(g().elevations().get(this.elevation))));
			this.playSound(SoundEvents.UI_BUTTON_CLICK.value(), 0.4F, 0.6F + this.elevation * 0.2F);
		}
		return this.elevation;
	}

	/** Turn to face `yaw`, the way a player looks. */
	public void face(float yaw) {
		this.setYRot(yaw);
		this.setYBodyRot(yaw);
		this.setYHeadRot(yaw);
		this.yRotO = yaw;
		this.yBodyRotO = yaw;
		this.yHeadRotO = yaw;
	}

	/** Which shot a player fires: what they hold if it is shot, else cannonballs, else chain shot (null: none). */
	public static @Nullable Item ammoOf(@Nullable Player player) {
		Item ball = PirateRegistry.item("cannonball"), chain = PirateRegistry.item("chain_shot");
		if (player == null) return ball;
		Item held = player.getMainHandItem().getItem();
		if (held == ball || held == chain) return held;
		if (player.getInventory().contains(new ItemStack(ball))) return ball;
		if (player.getInventory().contains(new ItemStack(chain))) return chain;
		return player.hasInfiniteMaterials() ? ball : null;
	}

	/** Take one of `item` from the player (nothing in creative). */
	public static boolean take(Player player, Item item) {
		if (player.hasInfiniteMaterials()) return true;
		var inv = player.getInventory();
		for (int i = 0; i < inv.getContainerSize(); i++) {
			ItemStack s = inv.getItem(i);
			if (s.is(item)) {
				s.shrink(1);
				return true;
			}
		}
		return false;
	}

	/** Fire a ball of `ammo` from `from` along `velocity`. */
	public static Cannonball launch(ServerLevel level, Item ammo, Vec3 from, Vec3 velocity, @Nullable Entity owner) {
		Cannonball ball = new Cannonball(ammo == PirateRegistry.item("chain_shot") ? PirateRegistry.CHAIN_SHOT : PirateRegistry.CANNONBALL, level);
		ball.setItem(new ItemStack(ammo));
		if (owner != null) ball.setOwner(owner);
		ball.setPos(from);
		ball.setDeltaMovement(velocity);
		level.addFreshEntity(ball);
		level.playSound(null, from.x, from.y, from.z, SoundEvents.GENERIC_EXPLODE.value(), SoundSource.PLAYERS, 1.4F, 0.7F);
		level.sendParticles(ParticleTypes.EXPLOSION, from.x, from.y, from.z, 1, 0, 0, 0, 0);
		level.sendParticles(ParticleTypes.LARGE_SMOKE, from.x, from.y, from.z, 6, 0.3, 0.2, 0.3, 0.02);
		return ball;
	}

	/** Fire; with a player, turn to where they look and use their shot. */
	public boolean fire(@Nullable Player player) {
		if (!(this.level() instanceof ServerLevel level)) return false;
		long now = level.getGameTime();
		if (now < this.readyAt) return false;
		Item ammo = ammoOf(player);
		if (ammo == null || (player != null && !take(player, ammo))) {
			if (player instanceof ServerPlayer sp) sp.sendOverlayMessage(Component.translatable(Pirates.MOD_ID + ".hud.no_ammo", Component.translatable(PirateRegistry.item("cannonball").getDescriptionId())));
			this.playSound(SoundEvents.DISPENSER_FAIL, 0.6F, 1.6F);
			return false;
		}
		this.readyAt = now + Math.round(g().cooldown() * 20);
		if (player != null) face(player.getYRot());
		double yaw = Math.toRadians(this.getYRot()), a = Math.toRadians(g().elevations().get(this.elevation));
		Vec3 ahead = new Vec3(-Math.sin(yaw), 0, Math.cos(yaw));
		Vec3 from = this.position().add(ahead.scale(g().muzzle().forward())).add(0, g().muzzle().up(), 0);
		double v = g().speed();
		launch(level, ammo, from, new Vec3(ahead.x * Math.cos(a) * v, Math.sin(a) * v, ahead.z * Math.cos(a) * v), player);
		this.triggerAnim("action", "fire");
		return true;
	}

	@Override
	protected InteractionResult mobInteract(Player player, InteractionHand hand) {
		if (hand != InteractionHand.MAIN_HAND) return InteractionResult.PASS;
		if (!this.level().isClientSide()) {
			if (player.isShiftKeyDown()) stepElevation(player);
			else fire(player);
		}
		return InteractionResult.SUCCESS;
	}

	@Override
	public boolean hurtServer(ServerLevel level, DamageSource source, float amount) {
		return Standing.hurt(this, level, source, amount) && super.hurtServer(level, source, Standing.amount(this, source, amount));
	}

	@Override
	protected void tickDeath() {
		Standing.tickDeath(this);
	}

	@Override
	protected SoundEvent getHurtSound(DamageSource source) {
		return SoundEvents.WOOD_HIT;
	}

	@Override
	protected SoundEvent getDeathSound() {
		return SoundEvents.WOOD_BREAK;
	}

	@Override
	public boolean isPushable() {
		return false;
	}

	@Override
	protected void doPush(Entity entity) {}

	@Override
	public boolean isPushedByFluid() {
		return false;
	}

	@Override
	public boolean canBeLeashed() {
		return false;
	}

	@Override
	public boolean removeWhenFarAway(double distance) {
		return false;
	}

	@Override
	public boolean requiresCustomPersistence() {
		return true;
	}

	@Override
	protected void addAdditionalSaveData(ValueOutput output) {
		super.addAdditionalSaveData(output);
		output.putInt("Elevation", this.elevation);
	}

	@Override
	protected void readAdditionalSaveData(ValueInput input) {
		super.readAdditionalSaveData(input);
		this.elevation = Math.clamp(input.getIntOr("Elevation", 1), 0, g().elevations().size() - 1);
	}

	@Override
	public void registerControllers(AnimatableManager.ControllerRegistrar controllers) {
		AnimationController<CannonEntity> action = new AnimationController<>("action", 0, state -> PlayState.STOP);
		action.triggerableAnim("fire", RawAnimation.begin().thenPlay("animation." + Pirates.MOD_ID + ".cannon.fire"));
		controllers.add(action);
	}

	@Override
	public AnimatableInstanceCache getAnimatableInstanceCache() {
		return this.geoCache;
	}
}
