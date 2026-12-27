(function(){
  try{
    if(localStorage.getItem('nexus-lang')==='ar'){document.documentElement.setAttribute('lang','ar');document.documentElement.setAttribute('dir','rtl');}
    if(localStorage.getItem('nexus-theme')==='light'){document.documentElement.setAttribute('data-theme','light');}
  }catch(e){}
})();
