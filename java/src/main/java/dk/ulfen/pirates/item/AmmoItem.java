package dk.ulfen.pirates.item;

import dk.ulfen.pirates.Pirates;
import dk.ulfen.pirates.entity.CannonEntity;
import dk.ulfen.pirates.entity.ShipEntity;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.Item;
import net.minecraft.world.level.Level;

/** Cannonballs and Chain Shot: aboard a ship, using one fires a broadside to the side you look. */
public class AmmoItem extends Item {
	public AmmoItem(Properties props) {
		super(props);
	}

	@Override
	public InteractionResult use(Level level, Player player, InteractionHand hand) {
		if (!(player.getVehicle() instanceof ShipEntity ship)) return InteractionResult.PASS;
		if (player instanceof ServerPlayer sp) {
			String ns = Pirates.MOD_ID;
			int n = ship.broadside(player.getYRot(), this, player);
			if (n == 0) sp.sendOverlayMessage(Component.translatable(ns + ".hud.no_guns"));
			else if (n < 0) sp.sendOverlayMessage(Component.translatable(ns + ".hud.reloading"));
			else {
				CannonEntity.take(player, this);
				sp.sendOverlayMessage(Component.translatable(ns + ".hud.broadside"));
			}
		}
		return InteractionResult.SUCCESS;
	}
}
