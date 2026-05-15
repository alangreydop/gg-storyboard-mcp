# Product Physics Rules

**Version:** 0.1.0

These rules are mandatory for all food, beverage, liquid, hand-held, and multi-product scenes. Violating these rules will cause QA to flag errors.

## Liquid Physics

### Rule L1 — Gravity-level liquid surface

If a cup, glass, or container is tilted, the liquid surface remains level with gravity — not parallel to the container walls.

**Correct:** Tilted cup → liquid surface is horizontal (gravity-level).  
**Wrong:** Tilted cup → liquid surface tilted at the same angle as the cup walls.

**Prompt fragment:**
```
If the cup or container is tilted, the liquid surface remains level with gravity. Internal layers deform consistently with the tilt. Foam, toppings, ice, pearls or inclusions follow gravity and collect naturally according to the container angle.
```

### Rule L2 — Internal layer deformation

When a container is tilted, internal layers (e.g., bubble tea layers, parfait layers, cocktail layers) deform consistently. The lower side of the container holds more volume; the upper side shows less.

### Rule L3 — Foam and toppings follow gravity

Foam, whipped cream, toppings, ice, tapioca pearls, and inclusions follow gravity. They collect toward the lower side of a tilted container.

### Rule L4 — Condensation is physical

Condensation droplets on cold containers follow gravity. They run downward. They do not float or appear on the wrong side.

## Scale and Hand Physics

### Rule S1 — Realistic product scale

The product must maintain realistic scale relative to the hand or environment. It must not appear oversized or undersized beyond plausible proportions.

### Rule S2 — Small female hand

If `handScaleReference: 'small_female_hand_160cm'` is set, the product must be sized appropriately for a smaller adult hand (~160 cm height reference).

**Prompt fragment:**
```
Maintain realistic product scale relative to the hand. The hand belongs to a smaller adult woman around 160 cm tall, so the product must not appear oversized. Fingers wrap naturally around the product without intersecting it.
```

### Rule S3 — Anatomically plausible grip

Fingers must wrap naturally around the product. No fingers intersecting or passing through the product surface.

## Multi-Unit Variation

### Rule M1 — No perfect clones

If multiple units of the same product appear in the scene, they must not be exact duplicates. Introduce small natural differences:

- Slight variation in position and rotation
- Different lighting response
- Minor differences in topping shape or distribution
- Small surface texture variations
- Different condensation patterns

**Prompt fragment:**
```
If multiple units of the same product appear in the scene, avoid exact duplication. Keep brand identity consistent, but introduce small natural differences in position, rotation, lighting response, topping shape, condensation and surface texture.
```

## Depth of Field

### Rule D1 — DoF limit for product/lifestyle

Do not use depth of field stronger than f/2.8 equivalent for product or lifestyle scenes. Background may separate softly, but the product context, scale, and shape must remain readable.

**Prompt fragment:**
```
Use modest commercial depth of field. Background may separate softly, but never blur so strongly that product context, scale or shape becomes unreadable. Do not exceed a look equivalent to f/2.8 for product/lifestyle scenes.
```

## Packaging Integrity (Named Reference Products)

### Rule P1 — No invented geometry

Do not change the principal geometry (shape, height, width ratio) of a named product's packaging.

### Rule P2 — No color blocking change

Do not change the primary color blocking of a named product's label or packaging.

### Rule P3 — No label hierarchy change

Preserve the visual hierarchy of the label: primary brand mark, product name, and key visual elements must remain in their relative positions and proportions.

### Rule P4 — No invented claims

Do not add claims, certifications, awards, health statements, prices, or ingredient lists that are not confirmed by the product owner.

### Rule P5 — Use reference placeholder

When `productMode: 'named_reference'`, use the placeholder `[REFERENCE IMAGE OF {PRODUCT_NAME}]` instead of long invented packaging descriptions.

## Shadow and Lighting Consistency

### Rule SH1 — Single light source direction

All shadows in a scene must be consistent with a single primary light source direction. Contradictory shadows (e.g., multiple objects casting shadows in different directions) are errors.

## Food Texture Physics

### Rule FT1 — Ice cream and frozen products

Ice cream, gelato, sorbet, and frozen products must show appropriate melt behavior for the ambient temperature implied. At room temperature, slight surface gloss and soft edges are expected. Do not show perfectly solid ice cream in a warm outdoor scene.

### Rule FT2 — Bread and dough products

Baked goods must show natural crumb structure, crust variation, and imperfect surface texture. Perfect uniformity is a physics error.
