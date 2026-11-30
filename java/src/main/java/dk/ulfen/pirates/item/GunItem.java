package dk.ulfen.pirates.item;

import dk.ulfen.pirates.PirateRegistry;
import dk.ulfen.pirates.Pirates;
import dk.ulfen.pirates.entity.CannonEntity;
import dk.ulfen.pirates.entity.MusketBall;
import dk.ulfen.pirates.species.Gear;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.Level;

/** The Flintlock Pistol and the Musket: each shot takes one Lead Shot, then the gun must be reloaded. */
public class GunItem extends Item {
	private final Gear.Gun gun;

	public GunItem(Gear gear, Properties props) {
		super(props);
		this.gun = gear.gun();
	}

	public Gear.Gun gun() {
		return this.gun;
	}

	/** Fires a ball the way `shooter` looks. */
	public static MusketBall fire(ServerLevel level, LivingEntity shooter, Gear.Gun g) {
		MusketBall ball = new MusketBall(PirateRegistry.MUSKET_BALL, level);
		ball.setOwner(shooter);
		ball.setPos(shooter.getX(), shooter.getEyeY() - 0.1, shooter.getZ());
		ball.shootFromRotation(shooter, shooter.getXRot(), shooter.getYRot(), 0.0F, g.speed(), g.spread());
		ball.setDamage(g.damage());
		level.addFreshEntity(ball);
		MusketBall.smoke(level, shooter.getEyePosition().add(shooter.getViewVector(1.0F).scale(1.2)));
		return ball;
	}

	@Override
	public InteractionResult use(Level level, Player player, InteractionHand hand) {
		ItemStack held = player.getItemInHand(hand);
		if (level instanceof ServerLevel server) {
			if (!CannonEntity.take(player, PirateRegistry.item("lead_shot"))) {
				if (player instanceof ServerPlayer sp) sp.sendOverlayMessage(Component.translatable(Pirates.MOD_ID + ".hud.no_ammo", Component.translatable(PirateRegistry.item("lead_shot").getDescriptionId())));
				player.playSound(SoundEvents.DISPENSER_FAIL, 0.6F, 1.6F);
				return InteractionResult.FAIL;
			}
			fire(server, player, this.gun);
		}
		player.getCooldowns().addCooldown(held, Math.round(this.gun.cooldown() * 20));
		return InteractionResult.SUCCESS;
	}
}
