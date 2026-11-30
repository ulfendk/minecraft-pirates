package dk.ulfen.pirates.entity;

import java.util.List;

import com.geckolib.animatable.manager.AnimatableManager;
import com.geckolib.animation.AnimationController;
import com.geckolib.animation.RawAnimation;
import com.geckolib.animation.object.PlayState;
import com.geckolib.constant.DataTickets;

import dk.ulfen.pirates.PirateRegistry;
import dk.ulfen.pirates.Pirates;
import dk.ulfen.pirates.species.Species;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.Identifier;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.sounds.SoundEvent;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.world.effect.MobEffectInstance;
import net.minecraft.world.effect.MobEffects;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.PathfinderMob;
import net.minecraft.world.entity.TamableAnimal;
import net.minecraft.world.entity.ai.attributes.AttributeSupplier;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.minecraft.world.entity.ai.goal.FloatGoal;
import net.minecraft.world.entity.ai.goal.FollowOwnerGoal;
import net.minecraft.world.entity.ai.goal.GoalSelector;
import net.minecraft.world.entity.ai.goal.LookAtPlayerGoal;
import net.minecraft.world.entity.ai.goal.MeleeAttackGoal;
import net.minecraft.world.entity.ai.goal.PanicGoal;
import net.minecraft.world.entity.ai.goal.RandomLookAroundGoal;
import net.minecraft.world.entity.ai.goal.RangedAttackGoal;
import net.minecraft.world.entity.ai.goal.SitWhenOrderedToGoal;
import net.minecraft.world.entity.ai.goal.WaterAvoidingRandomStrollGoal;
import net.minecraft.world.entity.ai.goal.target.HurtByTargetGoal;
import net.minecraft.world.entity.ai.goal.target.NearestAttackableTargetGoal;
import net.minecraft.world.entity.animal.golem.IronGolem;
import net.minecraft.world.entity.monster.Enemy;
import net.minecraft.world.entity.monster.RangedAttackMob;
import net.minecraft.world.entity.npc.villager.AbstractVillager;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.phys.Vec3;

/**
 * What the beings share, whatever they extend (Monster or TamableAnimal): attributes,
 * goals by kind, the Gunner's shots, the Captain's rally and the Parrot's lookout, and
 * the GeckoLib controllers. One instance per entity holds its timers.
 */
public final class BeingLogic {
	private final PathfinderMob mob;
	private final Being being;
	private int powerCooldown = 40;
	private int rallyCooldown;

	public <T extends PathfinderMob & Being> BeingLogic(T mob) {
		this.mob = mob;
		this.being = mob;
	}

	private Species s() {
		return this.being.species();
	}

	public static AttributeSupplier.Builder attributes(AttributeSupplier.Builder b, Species s) {
		return b.add(Attributes.MAX_HEALTH, s.health())
			.add(Attributes.MOVEMENT_SPEED, s.speed())
			.add(Attributes.FOLLOW_RANGE, s.followRange())
			.add(Attributes.KNOCKBACK_RESISTANCE, s.knockbackResistance())
			.add(Attributes.STEP_HEIGHT, 1.0)
			.add(Attributes.ATTACK_DAMAGE, Math.max(1, s.attack()));
	}

	public void addGoals(GoalSelector goals, GoalSelector targets) {
		Species s = s();
		goals.addGoal(0, new FloatGoal(this.mob));
		if (this.mob instanceof TamableAnimal tame) {
			goals.addGoal(1, new SitWhenOrderedToGoal(tame));
			goals.addGoal(2, new PanicGoal(this.mob, 1.3));
			goals.addGoal(5, new FollowOwnerGoal(tame, 1.1, 10.0F, 3.0F));
		} else if (s.gun() && this.mob instanceof RangedAttackMob ranged) {
			Species.Weapon w = s.weapon();
			goals.addGoal(3, new RangedAttackGoal(ranged, 1.0, Math.round(w.interval().get(0) * 20), Math.round(w.interval().get(1) * 20), w.range()));
		} else if (s.attack() > 0) {
			goals.addGoal(3, new MeleeAttackGoal(this.mob, 1.25, true));
		}
		goals.addGoal(8, new WaterAvoidingRandomStrollGoal(this.mob, 0.8));
		goals.addGoal(9, new LookAtPlayerGoal(this.mob, Player.class, 8.0F));
		goals.addGoal(10, new RandomLookAroundGoal(this.mob));
		if (s.hostile()) {
			targets.addGoal(1, new HurtByTargetGoal(this.mob).setAlertOthers());
			targets.addGoal(2, new NearestAttackableTargetGoal<>(this.mob, Player.class, true));
			targets.addGoal(3, new NearestAttackableTargetGoal<>(this.mob, AbstractVillager.class, false));
			targets.addGoal(3, new NearestAttackableTargetGoal<>(this.mob, IronGolem.class, true));
		}
	}

	/** The Gunner fires its pistol at `target`. */
	public void shootAt(ServerLevel level, LivingEntity target) {
		Species.Weapon w = s().weapon();
		if (w == null) return;
		MusketBall ball = new MusketBall(PirateRegistry.MUSKET_BALL, level);
		ball.setOwner(this.mob);
		Vec3 from = this.mob.getEyePosition().add(this.mob.getViewVector(1.0F).scale(0.6)).add(0, -0.2, 0);
		ball.setPos(from.x, from.y, from.z);
		Vec3 to = target.position().add(0, target.getBbHeight() * 0.6, 0).subtract(from);
		ball.shoot(to.x, to.y + to.horizontalDistance() * 0.02, to.z, 3.0F, w.spread() * 1.5F);
		ball.setDamage(w.damage());
		level.addFreshEntity(ball);
		MusketBall.smoke(level, from);
		this.being.playAction("attack");
	}

	/** Hurt: the Captain rallies every pirate near (speed and strength). Returns how many. */
	public int rally(ServerLevel level) {
		Species.Rally r = s().rally();
		if (r == null || this.rallyCooldown > 0) return 0;
		this.rallyCooldown = r.cooldown() * 20;
		this.being.playAction("cast");
		level.playSound(null, this.mob, SoundEvents.EVOKER_PREPARE_ATTACK, SoundSource.HOSTILE, 2.0F, 0.7F);
		List<PathfinderMob> crew = level.getEntitiesOfClass(PathfinderMob.class, this.mob.getBoundingBox().inflate(r.radius()),
			e -> e instanceof Being b && b.species().hostile());
		for (PathfinderMob e : crew) {
			e.addEffect(new MobEffectInstance(MobEffects.SPEED, r.seconds() * 20, 0), this.mob);
			e.addEffect(new MobEffectInstance(MobEffects.STRENGTH, r.seconds() * 20, 0), this.mob);
		}
		for (ServerPlayer p : level.players()) if (p.distanceTo(this.mob) < r.radius() + 8) p.sendOverlayMessage(Component.translatable(Pirates.MOD_ID + ".rally"));
		return crew.size();
	}

	/** The tame Parrot's lookout: squawks at its owner when a monster is near. Returns true if it did. */
	public boolean lookout(ServerLevel level) {
		Species.Lookout l = s().lookout();
		if (l == null || this.powerCooldown > 0 || !(this.mob instanceof TamableAnimal t) || !t.isTame() || !(t.getOwner() instanceof ServerPlayer owner)) return false;
		boolean danger = !level.getEntitiesOfClass(LivingEntity.class, this.mob.getBoundingBox().inflate(l.radius()), e -> e instanceof Enemy && e.isAlive()).isEmpty();
		if (!danger) return false;
		this.powerCooldown = l.cooldown() * 20;
		this.being.playAction("squawk");
		level.playSound(null, this.mob, SoundEvents.PARROT_AMBIENT, SoundSource.NEUTRAL, 1.5F, 1.5F);
		owner.sendOverlayMessage(Component.translatable(Pirates.MOD_ID + ".squawk"));
		return true;
	}

	public void tick(ServerLevel level) {
		if (this.rallyCooldown > 0) this.rallyCooldown--;
		if (this.powerCooldown > 0) this.powerCooldown--;
		else if (this.mob.tickCount % 10 == 0 && "lookout".equals(s().power())) lookout(level);
	}

	public static SoundEvent sound(String id) {
		return BuiltInRegistries.SOUND_EVENT.getValue(Identifier.parse(id));
	}

	public float voicePitch() {
		Species.Sounds so = s().sounds();
		return so.pitchMin() + this.mob.getRandom().nextFloat() * (so.pitchMax() - so.pitchMin());
	}

	public String animation(String name) {
		return "animation." + Pirates.MOD_ID + "." + s().id() + "." + name;
	}

	public void registerControllers(AnimatableManager.ControllerRegistrar controllers) {
		Species s = s();
		controllers.add(new AnimationController<>("move", 4, state -> {
			Vec3 v = state.getDataOrDefault(DataTickets.VELOCITY, Vec3.ZERO);
			double speed = Math.sqrt(v.x * v.x + v.z * v.z) * 20;
			String anim = speed > 4 && s.hasAnimation("run") ? "run" : speed > 0.4 && s.hasAnimation("walk") ? "walk" : "idle";
			return state.setAndContinue(RawAnimation.begin().thenLoop(animation(anim)));
		}));
		AnimationController<?> action = new AnimationController<>("action", 2, state -> PlayState.STOP);
		for (String extra : List.of("attack", "cast", "squawk")) {
			if (s.hasAnimation(extra)) action.triggerableAnim(extra, RawAnimation.begin().thenPlay(animation(extra)));
		}
		controllers.add(action);
	}
}
