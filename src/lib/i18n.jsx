import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STRINGS } from './strings';
import { getItem, setItem } from './storage';

const Ctx = createContext(null);

function initialLang() {
  const saved = getItem('lang', null);
  if (saved === 'ar' || saved === 'en') return saved;
  const first = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
  return String(first).toLowerCase().startsWith('ar') ? 'ar' : 'en';
}

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(initialLang);
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.title = STRINGS[lang].siteTitle;
  }, [lang, dir]);
  const setLang = useCallback((l) => { setLangState(l); setItem('lang', l); }, []);
  const t = useCallback((key, vars) => {
    let s = STRINGS[lang][key] ?? STRINGS.en[key] ?? key;
    if (vars) for (const k of Object.keys(vars)) s = s.replace(new RegExp(`\\{${k}\\}`, 'g'), vars[k]);
    return s;
  }, [lang]);
  const value = useMemo(() => ({ lang, dir, setLang, t, toggle: () => setLang(lang === 'ar' ? 'en' : 'ar') }), [lang, dir, setLang, t]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useT = () => useContext(Ctx);
