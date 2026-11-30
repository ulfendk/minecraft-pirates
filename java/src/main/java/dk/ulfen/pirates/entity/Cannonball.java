package dk.ulfen.pirates.entity;

import dk.ulfen.pirates.PirateRegistry;
import dk.ulfen.pirates.species.Rules;
import dk.ulfen.pirates.species.SpeciesRegistry;
import net.minecraft.core.particles.ParticleTypes;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.projectile.throwableitemprojectile.ThrowableItemProjectile;
import net.minecraft.world.item.Item;
import net.minecraft.world.level.Level;
import net.minecraft.world.phys.EntityHitResult;
import net.minecraft.world.phys.HitResult;

/**
 * A cannonball or chain shot, from a cannon or a broadside. A cannonball explodes where it
 * lands (breaking blocks only if mob griefing is on); chain shot breaks nothing but hits
 * hard. Both hit ships hard and splash into water. Numbers: src/vessels.mjs GUNNERY.
 */
public class Cannonball extends ThrowableItemProjectile {
	public Cannonball(EntityType<? extends Cannonball> type, Level level) {
		super(type, level);
	}

	private static Rules.Gunnery g() {
		return SpeciesRegistry.rules().gunnery();
	}

	public boolean chain() {
		return this.getType() == PirateRegistry.CHAIN_SHOT;
	}

	@Override
	protected Item getDefaultItem() {
		return PirateRegistry.item(chain() ? "chain_shot" : "cannonball");
	}

	@Override
	protected double getDefaultGravity() {
		return g().gravity();
	}

	@Override
	protected boolean canHitEntity(Entity target) {
		return super.canHitEntity(target) && !(target instanceof CannonEntity) && !(getOwner() != null && target == getOwner().getVehicle());
	}

	@Override
	public void tick() {
		super.tick();
		if (this.isRemoved()) return;
		if (this.level() instanceof ServerLevel level) {
			if (this.isInWater()) {
				level.playSound(null, getX(), getY(), getZ(), SoundEvents.GENERIC_SPLASH, SoundSource.NEUTRAL, 1.5F, 0.8F);
				level.sendParticles(ParticleTypes.SPLASH, getX(), getY() + 0.5, getZ(), 20, 0.4, 0.2, 0.4, 0.1);
				discard();
			} else if (this.tickCount > 200) discard();
		} else if (this.tickCount % 2 == 0) {
			this.level().addParticle(ParticleTypes.SMOKE, getX(), getY(), getZ(), 0, 0, 0);
		}
	}

	@Override
	protected void onHitEntity(EntityHitResult hit) {
		super.onHitEntity(hit);
		if (!(this.level() instanceof ServerLevel level)) return;
		Entity target = hit.getEntity();
		float damage = target instanceof ShipEntity ? g().shipDamage() : chain() ? g().chainDamage() : g().ballDamage();
		target.hurtServer(level, this.damageSources().thrown(this, this.getOwner()), damage);
	}

	@Override
	protected void onHit(HitResult hit) {
		super.onHit(hit);
		if (!(this.level() instanceof ServerLevel level) || this.isRemoved()) return;
		if (chain()) {
			level.playSound(null, getX(), getY(), getZ(), SoundEvents.ANVIL_LAND, SoundSource.NEUTRAL, 1.0F, 0.6F);
			level.sendParticles(ParticleTypes.CRIT, getX(), getY(), getZ(), 12, 0.3, 0.3, 0.3, 0.2);
		} else {
			level.explode(this, getX(), getY(), getZ(), g().explosion(), Level.ExplosionInteraction.MOB);
		}
		discard();
	}
}
