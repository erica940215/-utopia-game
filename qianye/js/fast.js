// 最先執行的小檔案：瀏覽器內建的 Math.hypot 很慢，每次還會留下垃圾，換成單純的開根號
const q=Math.sqrt;Math.hypot=(a=0,b=0,c=0)=>q(a*a+b*b+c*c);
