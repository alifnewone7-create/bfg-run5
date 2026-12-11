export const otcName = (name = '') => (name.endsWith('(OTC)') ? name : `${name} (OTC)`);
