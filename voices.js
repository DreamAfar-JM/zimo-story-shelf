const speakers=['Jenny','Ana','Guy','Andrew','Brian'];
const availableWords=inventory.words.filter(w=>!inventory.missing.Jenny.includes(w));
const sounds=new Map();function getSound(w,index){let v=speakers[index]||'Jenny';if(inventory.missing[v].includes(w))v='Jenny';const path=`voices/${v}-${w}.mp3`;if(!sounds.has(path)){if(sounds.size>=32)sounds.delete(sounds.keys().next().value);const s=new Audio(path);s.preload='auto';sounds.set(path,s)}return sounds.get(path)}
