export interface PreviewSearchState {
  readonly theme: 'light' | 'dark';
  readonly preset: 'neutral' | 'paper';
  readonly density: 'default' | 'compact';
}

export function parsePreviewSearch(raw: Readonly<Record<string, unknown>>): PreviewSearchState {
  return {
    theme: raw['theme'] === 'dark' ? 'dark' : 'light',
    preset: raw['preset'] === 'paper' ? 'paper' : 'neutral',
    density: raw['density'] === 'compact' ? 'compact' : 'default',
  };
}

export const THEME_INIT_SCRIPT = [
  '(function(){',
  'var d=document.documentElement;',
  "if(location.pathname.startsWith('/preview/')){",
  'var q=new URLSearchParams(location.search);',
  "var k=q.get('theme')==='dark';",
  "d.classList.toggle('dark',k);",
  "d.style.colorScheme=k?'dark':'light';",
  "if(q.get('preset')==='paper'){d.setAttribute('data-preset','paper');}else{d.removeAttribute('data-preset');}",
  "if(q.get('density')==='compact'){d.setAttribute('data-density','compact');}else{d.removeAttribute('data-density');}",
  'return;',
  '}',
  "var p='system';",
  "try{var s=localStorage.getItem('rubric-theme');if(s==='light'||s==='dark')p=s;}catch(e){}",
  "var m=typeof window.matchMedia==='function'&&window.matchMedia('(prefers-color-scheme: dark)').matches;",
  "var k=p==='dark'||(p!=='light'&&m);",
  "d.classList.toggle('dark',k);",
  "d.style.colorScheme=k?'dark':'light';",
  "try{if(localStorage.getItem('rubric-preset')==='paper')d.setAttribute('data-preset','paper');}catch(e){}",
  "try{if(localStorage.getItem('rubric-density')==='compact')d.setAttribute('data-density','compact');}catch(e){}",
  '})();',
].join('');
