// 共用小工具：物品與武器對應的模型名稱
import {ITEMS,WEAPONS} from './data.js';
export const ICON=Object.fromEntries(Object.entries(ITEMS).map(([k,v])=>[k,v.i]));
export const WM=Object.fromEntries(Object.entries(WEAPONS).filter(([,w])=>w.m).map(([k,w])=>[k,w.m]));
