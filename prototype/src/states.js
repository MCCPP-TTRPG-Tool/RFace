/* =====================================================================
   States: what rain, fire, walking and mending do to clothes. No page code here.
   The rules and numbers are the ones the cave simulation already uses for its people's furs (offscreen-probe, branch cave-stage-1,
   valley/src/making.rs and valley/src/living.rs, numbers.txt), so a garment there and a garment here age alike.
   Almost all of those numbers are marked there as placeholders, not measurements.
   ===================================================================== */
const States = (() => {
const RULES = {rain_soaks_per_mm: .12, dries_per_h: .06, dries_by_fire_per_h: .3, wet_clo_left: .4, thin_loses: .3, split_loses: .25, holed_loses: .5, furs_last_h: 2000, seams_in_a_life: 12, patched_wear: .5};
const hold = x => Math.min(1, Math.max(0, x));
/* Share of soaking after some hours: rain wets, any other hour dries, and a fire (0 to 1, how close) dries faster. */
function wetter(wet, {hours, rain = 0, fire = 0}) { return hold(wet + hours * (rain > 0 ? rain * RULES.rain_soaks_per_mm : -(RULES.dries_per_h + RULES.dries_by_fire_per_h * hold(fire)))); }
/* Hours of walking wear a garment, and the more worn it is, the likelier a seam goes. luck is that garment's own number, 0 to 1, so the same life always ends the same way. */
function walked(g, hours, luck) { let {wear, split} = g, risk = 0, went = null; const steps = Math.max(1, Math.ceil(hours)), part = hours / steps / RULES.furs_last_h; for (let i = 0; i < steps; i++) { wear = hold(wear + part); if (!split) { risk += part * RULES.seams_in_a_life * wear; if (risk > -Math.log(1 - Math.min(.999999, luck))) { split = .6; went = (i + 1) * hours / steps; } } } return {wear, split, went}; }
/* A seam is sewn up again and the cloth stays as worn as it was; cloth worn right through is patched and is half worn after. */
const mended = g => ({split: 0, wear: g.wear >= 1 ? RULES.patched_wear : g.wear});
/* The share of its warmth, new and dry, that a garment still gives. Worn right through counts for more than a split seam, never both. */
const keeps = (g, wet) => (1 - RULES.thin_loses * g.wear) * (g.wear >= 1 ? 1 - RULES.holed_loses : g.split > 0 ? 1 - RULES.split_loses : 1) * (1 - wet * (1 - RULES.wet_clo_left));
return {RULES, wetter, walked, mended, keeps};
})();
