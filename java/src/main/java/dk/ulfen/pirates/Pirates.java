package dk.ulfen.pirates;

import dk.ulfen.pirates.species.SpeciesRegistry;
import net.fabricmc.api.ModInitializer;

public class Pirates implements ModInitializer {
	public static final String MOD_ID = "pirates";

	@Override
	public void onInitialize() {
		SpeciesRegistry.load();
		PirateRegistry.register();
	}
}
