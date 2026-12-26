const paths={
 compass:'<circle cx="12" cy="12" r="8.1"/><circle cx="12" cy="12" r="6.9"/><path fill="currentColor" d="M12 .4 13.55 10.4 23.6 12 13.55 13.6 12 23.6 10.45 13.6 .4 12 10.45 10.4Z"/><path d="m5 5 7 3 7-3-3 7 3 7-7-3-7 3 3-7Z"/><path d="M12 9 14 12 12 15 10 12Z" fill="#305780"/>',
 book:'<path d="M12 6C9.2 4 6.3 3.6 2 4.4v15c4.2-.8 7.2-.4 10 1.6 2.8-2 5.8-2.4 10-1.6v-15C18 3.6 14.8 4 12 6Zm0 0v15M5.5 8l3.5.5M5.5 12l3.5.6M16 8.5l2.5-.5"/>',
 sound:'<path d="M3 9v6h4l5 4V5L7 9Zm13-1a5.6 5.6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 mute:'<path d="M3 9v6h4l5 4V5L7 9Zm13 1 5 5m-5 0 5-5"/>',
 screen:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
 settings:'<path d="m10 2-.8 2.5L7 5.8 4.5 5l-2 3.6 1.8 2v2.8l-1.8 2 2 3.6L7 18.2l2.2 1.3L10 22h4l.8-2.5 2.2-1.3 2.5.8 2-3.6-1.8-2v-2.8l1.8-2-2-3.6-2.5.8-2.2-1.3L14 2Z"/><circle cx="12" cy="12" r="3.2"/>',
 time:'<path d="M5 3h14M5 21h14M7 3c0 5 0 5 5 9-5 4-5 4-5 9M17 3c0 5 0 5-5 9 5 4 5 4 5 9"/><path fill="currentColor" d="M9 8h6l-3 3ZM9 20l3-4 3 4Z"/>',
 space:'<path d="M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5m-9 5v10M7.5 4.5 17 10"/>',
 life:'<path d="M12 18c-5-5-4-11 0-16 4 5 5 11 0 16Zm0 0C5 18 2 13 2 7c3 1 5 2 7 4m3 7c7 0 10-5 10-11-3 1-5 2-7 4M4 19q8 5 16 0"/>',
 death:'<path d="M19.8 16A9.4 9.4 0 1 1 11 2.7 8.4 8.4 0 0 0 19.8 16Z"/><path d="M17.5 3 19 7l3 1.2L19 9.4l-1.5 3.4-1.4-3.4L13 8.2 16.1 7Z"/>',
 gate:'<path d="M4 21V10q0-6 8-8 8 2 8 8v11ZM12 2v19M9 12l3-3 3 3-3 3Z"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
 mark:'<path d="m4 12 5 5L20 6"/>',
 back:'<path d="m10 5-7 7 7 7m-7-7h18"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 undo:'<path d="M4 4v6h6m-6 0a8.5 8.5 0 1 1 1 8"/>',
 reset:'<path d="M4 3v6h6m10 12v-6h-6M4 9a8.5 8.5 0 0 1 16 0M4 15a8.5 8.5 0 0 0 16 0"/>',
 hint:'<path d="M9 18h6m-5 3h4m-5-6C2 9 7 3 12 3s10 6 3 12Z"/>',
 play:'<path d="m6 3 14 9-14 9Z"/>',
 mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
 home:'<path d="M2 12 12 3l10 9M5 10v11h5v-6h4v6h5V10"/>',
 eye:'<path d="M2 12q10-15 20 0Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
}
export const icon=k=>k?'<svg aria-hidden="true" viewBox="0 0 24 24" style="stroke-width:'+(k==='compass'?.42:1.65)+'">'+paths[k]+'</svg>':''
export const ids=['time','space','life','death','gate']
export const memories=[
 ['一枚苹果','小贩总把最大的一枚放在摊子的边缘。那是个孩子踮起脚恰好能碰到的高度。'],
 ['半张海图','绘图员留下了一张空白的纸，说要等出了城门，亲手填上另一半。'],
 ['未寄的种子','她把种子缝进袖口，等故乡下第一场雨。'],
 ['换防令','「接班的人来迟了。请代我告诉女儿，明早我们一道去看日出。」']
]
