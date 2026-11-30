package dk.ulfen.pirates.species;

import java.util.List;

import dk.ulfen.pirates.Sea;

/** One ship from data/pirates/ships.json (src/vessels.mjs): size, the sea numbers, seats and guns (blocks). */
public record ShipSpec(String id, float scale, float width, float height, double health, Sea.Spec sea, List<List<Double>> seats, List<Sea.Gun> guns) {}
