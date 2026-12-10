type SaveBrowser = { share?: (data:ShareData)=>Promise<void>; canShare?: (data:ShareData)=>boolean };
function downloadImage(blob:Blob,name:string) {
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
  window.setTimeout(()=>URL.revokeObjectURL(url),60000);
}
/** Call directly from the click while the browser's share permission is active. */
export function saveImageBlob(blob:Blob,name:string,browser:SaveBrowser=navigator,download=downloadImage):Promise<void> {
  const file=new File([blob],name,{type:'image/png'});
  try {
    if(browser.share&&browser.canShare?.({files:[file]}))return browser.share({files:[file],title:'My geography postcard'}).catch(error=>{
      if(error?.name!=='AbortError')download(blob,name);
    });
  } catch { /* A browser may expose file sharing without allowing this file. */ }
  download(blob,name);return Promise.resolve();
}
