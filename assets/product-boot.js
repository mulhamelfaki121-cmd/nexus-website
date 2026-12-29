(function(){
  try{
    if(localStorage.getItem('nexus-lang')==='ar'){document.documentElement.setAttribute('lang','ar');document.documentElement.setAttribute('dir','rtl');}
    var saved=localStorage.getItem('nexus-theme');
    var theme=(saved==='light'||saved==='dark')?saved:((window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches)?'light':'dark');
    document.documentElement.setAttribute('data-theme',theme);document.documentElement.style.colorScheme=theme;
  }catch(e){}
})();
