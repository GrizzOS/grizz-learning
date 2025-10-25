/**
 * Very small No-Ship Gate prototype
 */

const profanityList = ['damn','shit','fuck'];

function looksLikePII(text){
  if(!text) return false;
  if(text.match(/[0-9]{3}-[0-9]{2}-[0-9]{4}/)) return true;
  if(text.match(/\\b[0-9]{3}[-. ]?[0-9]{3}[-. ]?[0-9]{4}\\b/)) return true;
  if(text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}/i)) return true;
  return false;
}

function hasProfanity(text){
  if(!text) return false;
  const t = text.toLowerCase();
  return profanityList.some(p => t.includes(p));
}

function runNoShipGate(jsonString){
  const blockedReasons = [];
  if(looksLikePII(jsonString)) blockedReasons.push('pii_detected');
  if(hasProfanity(jsonString)) blockedReasons.push('profanity_detected');
  const blocked = blockedReasons.length > 0;
  return { blocked, reasons: blockedReasons };
}

module.exports = { runNoShipGate };
