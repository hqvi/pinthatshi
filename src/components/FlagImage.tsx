import {useEffect,useState} from 'react';
import { flagUrl } from '../game/flags';
export function FlagImage({id,label='Flag to identify',onReady}:{id:string;label?:string;onReady?:()=>void}){
 const src=flagUrl(id),[failed,setFailed]=useState(false);
 useEffect(()=>{setFailed(false);},[src]);
 if(failed)return <span role="alert">Flag could not load. Reload to retry.</span>;
 return src?<img className="quiz-flag" src={src} alt={label} draggable={false} onLoad={onReady} onError={()=>setFailed(true)}/>:<span role="status">Flag unavailable</span>;
}
