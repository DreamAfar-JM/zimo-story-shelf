const meta=()=>JSON.parse(localStorage.bearShelf||'[]'), bookKey=b=>'./saved/'+encodeURIComponent(b.id),mb=1048576;
async function cachedCopy(b){try{if(!meta().some(m=>m.id===b.id&&m.parts===b.parts))return;return await (await (await caches.open('bear-books-2')).match(bookKey(b)))?.text()}catch{}}
