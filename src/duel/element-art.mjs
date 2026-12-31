// 七元素图标取自仓库的「元素图标/原始UI」，适合深色牌面与面板。
// 逻辑仍使用「火/水/冰/雷」标签；这里只负责把标签显示为图标。
import pyro from '../../元素图标/原始UI/pyro.png'
import hydro from '../../元素图标/原始UI/hydro.png'
import anemo from '../../元素图标/原始UI/anemo.png'
import electro from '../../元素图标/原始UI/electro.png'
import dendro from '../../元素图标/原始UI/dendro.png'
import cryo from '../../元素图标/原始UI/cryo.png'
import geo from '../../元素图标/原始UI/geo.png'

export const glyphs={火:pyro,水:hydro,风:anemo,雷:electro,草:dendro,冰:cryo,岩:geo}

// The image carries the accessible name; the zero-size inline tag keeps the
// original text for innerText checks and copy/paste without showing on screen.
export const elementIcon=tag=>glyphs[tag]
 ?'<img class="emblem" src="'+glyphs[tag]+'" alt="'+tag+'" data-element="'+tag+'" draggable="false"><span class="glyph-name" aria-hidden="true">'+tag+'</span>'
 :tag||''
