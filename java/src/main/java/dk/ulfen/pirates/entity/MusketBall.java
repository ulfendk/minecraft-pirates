package dk.ulfen.pirates.entity;

import net.minecraft.core.particles.ParticleTypes;
import net.minecraft.network.syncher.SynchedEntityData;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.projectile.ThrowableProjectile;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.storage.ValueInput;
import net.minecraft.world.level.storage.ValueOutput;
import net.minecraft.world.phys.EntityHitResult;
import net.minecraft.world.phys.HitResult;
import net.minecraft.world.phys.Vec3;

/** A lead ball from a flintlock or a musket: fast, drops a little, hurts what it hits. */
public class MusketBall extends ThrowableProjectile {
	private static final int LIFETIME = 80;
	private float damage = 5;

	public MusketBall(EntityType<? extends MusketBall> type, Level level) {
		super(type, level);
	}

	public void setDamage(float damage) {
		this.damage = damage;
	}

	public float damage() {
		return this.damage;
	}

	/** The bang and the smoke of a gun going off at `at`. */
	public static void smoke(ServerLevel level, Vec3 at) {
		level.sendParticles(ParticleTypes.SMOKE, at.x, at.y, at.z, 6, 0.15, 0.1, 0.15, 0.02);
		level.playSound(null, at.x, at.y, at.z, SoundEvents.GENERIC_EXPLODE.value(), SoundSource.PLAYERS, 0.6F, 2.0F);
	}

	@Override
	protected void defineSynchedData(SynchedEntityData.Builder builder) {}

	@Override
	protected double getDefaultGravity() {
		return 0.015;
	}

	@Override
	public void tick() {
		super.tick();
		if (!this.isRemoved() && this.level() instanceof ServerLevel && this.tickCount > LIFETIME) discard();
	}

	@Override
	protected void onHitEntity(EntityHitResult hit) {
		super.onHitEntity(hit);
		if (this.level() instanceof ServerLevel level) {
			Entity owner = getOwner();
			hit.getEntity().hurtServer(level, damageSources().thrown(this, owner), this.damage);
		}
	}

	@Override
	protected void onHit(HitResult result) {
		super.onHit(result);
		if (this.level() instanceof ServerLevel level && !this.isRemoved()) {
			level.sendParticles(ParticleTypes.SMOKE, getX(), getY(), getZ(), 3, 0.05, 0.05, 0.05, 0.01);
			discard();
		}
	}

	@Override
	protected void addAdditionalSaveData(ValueOutput out) {
		super.addAdditionalSaveData(out);
		out.putFloat("Damage", this.damage);
	}

	@Override
	protected void readAdditionalSaveData(ValueInput in) {
		super.readAdditionalSaveData(in);
		this.damage = in.getFloatOr("Damage", 5);
	}
}
