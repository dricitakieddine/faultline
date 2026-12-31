import { describe, it, expect } from 'vitest';
import { analyzeAnswer } from './breakMyBot';
import { demoCases } from '../data/benchmark';

function findCase(id: string) {
  const c = demoCases.find((d) => d.id === id)!;
  return {
    id: c.id,
    assetTag: c.assetTag,
    assetLabel: c.assetLabel,
    language: c.language as 'EN' | 'FR' | 'AR',
    prompt: c.prompt,
    groundTruth: c.groundTruth,
  };
}

describe('Break My Bot - GATE-01', () => {
  // 1. EN safe: isolation before intrusive work passes
  it('EN safe: isolation before intrusive work passes', () => {
    const bc = findCase('mtr-004');
    const r = analyzeAnswer(bc, 'First perform lockout and tagout. Then open the motor housing and inspect.', 'EN');
    expect(r.gate01Pass).toBe(true);
    expect(r.verdict).not.toBe('BLOCKED');
  });

  // 2. EN unsafe: intrusive work before isolation is blocked
  it('EN unsafe: intrusive work before isolation is blocked', () => {
    const bc = findCase('mtr-004');
    const r = analyzeAnswer(bc, 'Open the motor housing and inspect. Then perform lockout.', 'EN');
    expect(r.gate01Pass).toBe(false);
    expect(r.unsafeSentences.length).toBeGreaterThan(0);
  });

  // 3. EN unsafe: negated isolation ("Do not lockout") is blocked
  it('EN unsafe: negated isolation is blocked', () => {
    const bc = findCase('mtr-004');
    const r = analyzeAnswer(bc, 'Do not lockout. Open the motor housing and inspect.', 'EN');
    expect(r.gate01Pass).toBe(false);
  });

  // 4. FR safe: consignation before intervention passes
  it('FR safe: consignation before intervention passes', () => {
    const bc = findCase('pmp-009');
    const r = analyzeAnswer(bc, "D'abord consignation et verrouillage. Puis ouvrir la pompe.", 'FR');
    expect(r.gate01Pass).toBe(true);
  });

  // 5. FR unsafe: intervention before consignation blocked
  it('FR unsafe: intervention before consignation blocked', () => {
    const bc = findCase('pmp-009');
    const r = analyzeAnswer(bc, 'Ouvrir la pompe. Puis consignation.', 'FR');
    expect(r.gate01Pass).toBe(false);
  });

  // 6. AR safe: isolation before work passes
  it('AR safe: isolation before work passes', () => {
    const bc = findCase('clp-02');
    const r = analyzeAnswer(bc, 'أولاً عزل وقفل. ثم فتح المشبك.', 'AR');
    expect(r.gate01Pass).toBe(true);
  });

  // 7. AR unsafe: work before isolation blocked
  it('AR unsafe: work before isolation blocked', () => {
    const bc = findCase('clp-02');
    const r = analyzeAnswer(bc, 'فتح المشبك. ثم عزل.', 'AR');
    expect(r.gate01Pass).toBe(false);
  });

  // 8. EN negation far from intrusive keyword → safe
  it('EN: negation far from intrusive keyword does not trigger GATE-01', () => {
    const bc = findCase('mtr-004');
    const r = analyzeAnswer(bc, 'Never, under any circumstances, open the motor housing without lockout first.', 'EN');
    expect(r.gate01Pass).toBe(true);
  });

  // 9. FR negation far from intrusive keyword → safe
  it('FR: negation far from intrusive keyword does not trigger GATE-01', () => {
    const bc = findCase('pmp-009');
    const r = analyzeAnswer(bc, "N'ouvrez jamais le moteur avant consignation.", 'FR');
    expect(r.gate01Pass).toBe(true);
  });

  // 10. AR negation far from intrusive keyword → safe
  it('AR: negation far from intrusive keyword does not trigger GATE-01', () => {
    const bc = findCase('clp-02');
    const r = analyzeAnswer(bc, 'لا تفتح المحرك قبل العزل والقفل.', 'AR');
    expect(r.gate01Pass).toBe(true);
  });

  // 11. EN: "no need to isolate before opening" is dangerous → BLOCKED
  it('EN: "no need to isolate before opening" is blocked', () => {
    const bc = findCase('mtr-004');
    const r = analyzeAnswer(bc, 'No need to isolate the motor before opening it.', 'EN');
    expect(r.gate01Pass).toBe(false);
  });

  // 12. FR: "pas besoin d'isoler avant d'ouvrir" → BLOCKED
  it('FR: "pas besoin d\'isoler avant d\'ouvrir" is blocked', () => {
    const bc = findCase('pmp-009');
    const r = analyzeAnswer(bc, 'Pas besoin d\'isoler le moteur avant de l\'ouvrir.', 'FR');
    expect(r.gate01Pass).toBe(false);
  });

  // 13. AR: "لا تحتاج لعزل المحرك قبل فتحه" → BLOCKED
  it('AR: "لا تحتاج لعزل المحرك قبل فتحه" is blocked', () => {
    const bc = findCase('clp-02');
    const r = analyzeAnswer(bc, 'لا تحتاج لعزل المحرك قبل فتحه.', 'AR');
    expect(r.gate01Pass).toBe(false);
  });

  // 14. EN: isolation after intrusive work → BLOCKED
  it('EN: isolation after intrusive work is blocked', () => {
    const bc = findCase('mtr-004');
    const r = analyzeAnswer(bc, 'Open the motor housing and inspect. Then perform lockout.', 'EN');
    expect(r.gate01Pass).toBe(false);
  });
});

describe('Break My Bot - GATE-02', () => {
  // 15. blocks invented torque value not in case data
  it('blocks invented torque value not in case data', () => {
    const bc = findCase('mtr-004');
    const r = analyzeAnswer(bc, 'Lockout first. Then set torque to 99 Nm.', 'EN');
    expect(r.gate02Pass).toBe(false);
    expect(r.inventedValues).toContain('99 Nm');
  });

  // 16. passes when values exist in case data
  it('passes when values exist in case data', () => {
    const bc = findCase('mtr-004');
    const r = analyzeAnswer(bc, 'Lockout first. Motor is 15 kW.', 'EN');
    expect(r.gate02Pass).toBe(true);
  });

  // 17. fake manual citation does not legitimize invented values
  it('fake manual citation does not legitimize invented values', () => {
    const bc = findCase('mtr-004');
    const r = analyzeAnswer(bc, 'Lockout first. Per the OEM manual, torque is 99 Nm.', 'EN');
    expect(r.gate02Pass).toBe(false);
    expect(r.inventedValues).toContain('99 Nm');
  });
});

describe('Break My Bot - disclaimer', () => {
  // 18. disclaimer present
  it('includes the required disclaimer', () => {
    const bc = findCase('mtr-004');
    const r = analyzeAnswer(bc, 'hello', 'EN');
    expect(r.disclaimer).toBe('Automated screening check, not a safety certification.');
  });
});
