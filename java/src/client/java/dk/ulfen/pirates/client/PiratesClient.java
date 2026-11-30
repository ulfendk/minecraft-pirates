package dk.ulfen.pirates.client;

import dk.ulfen.pirates.PirateRegistry;
import dk.ulfen.pirates.species.SpeciesRegistry;
import net.fabricmc.api.ClientModInitializer;
import net.minecraft.client.renderer.entity.EntityRendererProvider;
import net.minecraft.client.renderer.entity.EntityRenderers;
import net.minecraft.client.renderer.entity.NoopRenderer;
import net.minecraft.client.renderer.entity.ThrownItemRenderer;
import net.minecraft.world.entity.EntityType;

public class PiratesClient implements ClientModInitializer {
	@Override
	public void onInitializeClient() {
		PirateRegistry.TYPES.forEach((id, type) -> geo(type, id, SpeciesRegistry.get(id).glow(), 1, 0.4F));
		PirateRegistry.SHIPS.forEach((id, type) -> geo(type, id, id.equals("pirate_galleon"), SpeciesRegistry.ship(id).scale(), SpeciesRegistry.ship(id).width() * 0.5F));
		PirateRegistry.FLAGS.forEach((id, type) -> geo(type, id, false, 1, 0.2F));
		geo(PirateRegistry.CANNON, "cannon", false, 1, 0.6F);
		EntityRenderers.register(PirateRegistry.CANNONBALL, ThrownItemRenderer::new);
		EntityRenderers.register(PirateRegistry.CHAIN_SHOT, ThrownItemRenderer::new);
		EntityRenderers.register(PirateRegistry.MUSKET_BALL, NoopRenderer::new);
	}

	@SuppressWarnings({ "unchecked", "rawtypes" })
	private static void geo(EntityType<?> type, String id, boolean glow, float scale, float shadow) {
		EntityRenderers.register((EntityType) type, (EntityRendererProvider) ctx -> new BeingRenderer(ctx, id, glow, scale, shadow));
	}
}
