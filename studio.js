function unpack(raw){const {format,title,pages,audio}=JSON.parse(raw);if(format!=='bear/1'||!Array.isArray(pages)||!pages.length)throw Error('绘本格式不正确');return market}
