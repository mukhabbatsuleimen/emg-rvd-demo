// Fictional names for demo accounts. Stored workflow actor IDs remain unchanged.
export const people={
 'duty-a':'Айдос Сәрсенов','duty-b':'Мұрат Әбдірахманов',engineer:'Әсел Қанатқызы',expert:'Ерлан Сейітов',geology:'Динара Омарова',asset:'Ербол Бекенов',contractor:'Нұрлан Қасымов',supervisor:'Талғат Есенов',master:'Бауыржан Төлегенов',gti:'Данияр Мұратұлы',geonav:'Аружан Сәрсенқызы',pgim:'Марат Қалиұлы',service:'Қайрат Әлімбеков',petro:'Мәдина Ермекқызы',empty:'Әлібек Нұрғали'};
const legacy={'Супервайзер · демо':'supervisor','Буровой мастер · демо':'master','Оператор ГТИ · демо':'gti','Буровой подрядчик А · демо':'contractor','Буровой подрядчик Б · демо':'contractor','Эксперт · демо':'expert','ДПГиРМ · демо':'geology'};
export const personName=id=>people[id]||people[legacy[id]]||id||'Исполнитель не указан';

export function compactName(id){const full=personName(id);if(!Object.values(people).includes(full))return full;const parts=full.split(' ');return parts.at(-1)+' '+parts[0][0]+'.';}
