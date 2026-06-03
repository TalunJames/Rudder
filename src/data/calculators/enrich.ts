import type { Entity } from '../../utils/types';

/** Derive missing revenue fields so the measure engine can size tools. */
export function enrichEntity(entity: Entity): Entity {
  const potential = { ...entity.potential };

  if (potential.parcelTax) {
    const pt = { ...potential.parcelTax };
    const parcels = entity.parcels ?? pt.parcels;
    if (pt.rate && parcels && !pt.gross) {
      pt.gross = Math.round(pt.rate * parcels);
    }
    if (pt.gross && parcels && !pt.rate) {
      pt.rate = Math.round((pt.gross / parcels) * 100) / 100;
    }
    potential.parcelTax = pt;
  }

  if (potential.gobond) {
    const bond = { ...potential.gobond };
    if (bond.amount && entity.assessedValuation && !bond.rate) {
      // Rough annual debt service rate per $100k AV (typical CA GO bond band)
      bond.rate = Math.round(((bond.amount / entity.assessedValuation) * 100 * 18.5) * 10) / 10;
    }
    potential.gobond = bond;
  }

  if (potential.saleTax) {
    const st = { ...potential.saleTax };
    if (st.increment && entity.households && !st.gross) {
      // Approximate annual taxable spend per household for gross sizing
      st.gross = Math.round(st.increment / 100 * 32_000 * entity.households);
    }
    potential.saleTax = st;
  }

  return { ...entity, potential };
}

export function enrichEntities(entities: Entity[]): Entity[] {
  return entities.map(enrichEntity);
}
