// 2.7 新玩法共用的多人訊息，還有共用的狀態 S.v7（房主說了算，自動同步給大家）
import {G} from './actors.js';
export const RX={};
// 告訴所有人；房主收到隊友的會再轉給其他人
export const tell=(k,d)=>{if(G.net)G.ev({e:'y7',k,d})};
// 請房主處理。自己就是房主（或單人）就直接做
export const ask=(k,d)=>{if(G.auth)RX[k]?.(d,null);else G.ev({e:'x7',k,d})};
export const v7=()=>G.S?(G.S.v7||(G.S.v7={})):{};
