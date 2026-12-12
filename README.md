# Amer Karim · Bond Energy and Enthalpy

The bonds a reaction breaks, the bonds it makes, and the difference between them. In Arabic, for the Thanawiya thermochemistry chapter.

**Live:** https://amerkarim8.github.io/Amer-Karim-Bond-Energy-and-Enthalpy/

## What it does

1. **The bonds broken.** Three rows of bond type and count, added up. Breaking four C–H bonds and two O=O costs 2648 kJ per mole.
2. **The bonds formed.** The same for the products: two C=O and four O–H gives back 3450.
3. **The enthalpy change.** `ΔH = Σ(broken) − Σ(formed)`, which is -802 for methane burning, labelled طاردة للحرارة. A reaction that breaks stronger bonds than it makes comes out positive and labelled ماصة, which is the case students usually get backwards.
4. **The table.** The fourteen mean bond enthalpies the course uses, listed from the same data the calculation reads, with a note that mean values differ between tables so the answer is approximate.

A bond that is not in the table, a negative count, a fractional count, and a reaction with nothing on either side are refused in Arabic.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
BondEnergy.side([{ bond: 'C-H', count: 4 }]).total          // 1652
BondEnergy.reaction(
  [{ bond: 'C-H', count: 4 }, { bond: 'O=O', count: 2 }],
  [{ bond: 'C=O', count: 2 }, { bond: 'O-H', count: 4 }]
).enthalpy                                                   // -802
```

## Tests

```bash
npm test
```

Eleven tests with the built-in `node:test` runner: the four C–H bonds, an empty side adding to nothing, methane burning at -802 and labelled exothermic, hydrogen burning, breaking methane into its atoms coming out endothermic, ammonia synthesis coming out exothermic, a reaction that changes nothing coming out at zero, five refusals with their Arabic messages, the fourteen bonds in the table, the library in a bare `vm` context, and the page loading that same library without carrying the energies itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
