/*
 * Bond enthalpies: what it costs to break the bonds and what comes back when new ones form.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.BondEnergy = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* Mean bond enthalpies in kJ per mole, the values the Thanawiya tables use. */
  var BONDS = {
    'H-H': 436,
    'O=O': 498,
    'O-H': 463,
    'C-H': 413,
    'C-C': 348,
    'C=C': 612,
    'C=O': 799,
    'N-H': 391,
    'N=N': 945,
    'Cl-Cl': 242,
    'H-Cl': 431,
    'C-Cl': 328,
    'C-O': 358,
    'S-H': 339
  };

  function fail(message) { throw new Error(message); }

  function bond(name) {
    var e = BONDS[name];
    if (e === undefined) fail('الرابطة لازم تكون من الجدول');
    return e;
  }

  function list() {
    return Object.keys(BONDS).map(function (k) { return { name: k, energy: BONDS[k] }; });
  }

  function count(value) {
    var c = Number(value);
    if (!isFinite(c) || c < 0) fail('عدد الروابط مش ممكن يكون سالب');
    if (Math.abs(c - Math.round(c)) > 1e-9) fail('عدد الروابط لازم يكون عدد صحيح');
    return Math.round(c);
  }

  /* One side of the reaction: a list of {bond, count} pairs and what they add up to. */
  function side(rows) {
    if (!Array.isArray(rows)) fail('لازم تدخل الروابط كقائمة');
    var total = 0;
    var items = rows.map(function (r) {
      var c = count(r.count);
      if (c === 0) return { bond: r.bond, count: 0, energy: 0, subtotal: 0 };
      var e = bond(r.bond);
      total += c * e;
      return { bond: r.bond, count: c, energy: e, subtotal: c * e };
    });
    return { items: items, total: total };
  }

  /* The reaction enthalpy: broken minus formed. Negative means the reaction gives out heat. */
  function reaction(brokenRows, formedRows) {
    var b = side(brokenRows);
    var f = side(formedRows);
    var dh = b.total - f.total;
    if (b.total === 0 && f.total === 0) fail('مفيش روابط في الطرفين، مفيش تفاعل تحسبه');
    return {
      broken: b,
      formed: f,
      enthalpy: dh,
      exothermic: dh < 0,
      label: dh < 0 ? 'طاردة للحرارة' : (dh > 0 ? 'ماصة للحرارة' : 'متعادلة')
    };
  }

  return { BONDS: BONDS, bonds: list, bond: bond, side: side, reaction: reaction };
});
