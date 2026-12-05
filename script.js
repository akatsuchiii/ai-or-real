function track(name, params = {}) {
    if (typeof window.gtag === 'function') {
        try { window.gtag('event', name, params); } catch (_) { /* Analytics must not interrupt the quiz. */ }
    }
}
let bank=[];
const $=id=>document.getElementById(id);
let order=[],answers=[],started=0;
const label=x=>x?'AI生成':'実写';
function shuffle(a) {
    for(let i=a.length-1;i>0;i--) {
        let j=Math.floor(Math.random()*(i+1));
        [a[i],a[j]]=[a[j],a[i]]
    }
    return a
}
function load(q) {
    return new Promise(resolve=> {
        let im=new Image();
        let t=setTimeout(()=>resolve(false),15000);
        im.onload=()=> {
            clearTimeout(t);
            resolve(true)
        };
        im.onerror=()=> {
            clearTimeout(t);
            resolve(false)
        };
        im.src=q.src
    })
}
fetch('questions.json').then(r=> {
    if(!r.ok)throw Error('questions');
    return r.json()
}).then(data=> {
    bank=data;
    return Promise.all(bank.map(load))
}).then(ok=> {
    if(ok.every(Boolean)) {
        $('status').textContent=`全${bank.length}問 ・ 2択クイズ`;
        $('go').disabled=false
    } else {
        $('status').textContent='一部の実写画像を取得できませんでした。通信環境を確認して再読み込みしてください。'
    }
}).catch(()=> {
    $('status').textContent='問題データを読み込めませんでした。再読み込みしてください。'
});
function start() {
    order=shuffle([...bank]);
    answers=[];
    started=Date.now();
    track('quiz_start', {question_count: order.length});
    $('start').hidden=true;
    $('end').hidden=true;
    $('game').hidden=false;
    show()
}
function show() {
    let i=answers.length;
    $('count').textContent=`QUESTION ${i+1} / ${order.length}`;
    $('bar').max=order.length;
    $('bar').value=i+1;
    $('photo').src=order[i].src
}
function answer(ai) {
    if(answers.length>=order.length)return;
    const q = order[answers.length];
    track('quiz_answer', {question_id: String(bank.indexOf(q)+1), image_id: q.src.split('/').pop().split('?')[0], answer_type: ai ? 'ai' : 'real', actual_type: q.ai ? 'ai' : 'real', is_correct: Number(ai === q.ai)});
    answers.push(ai);
    if(answers.length<order.length)show();
    else finish()
}
function finish() {
    $('game').hidden=true;
    $('end').hidden=false;
    let n=answers.filter((a,i)=>a===order[i].ai).length;
    const pct=Math.round(n/order.length*100);
    track('quiz_complete', {score: pct, correct_count: n, question_count: order.length, duration_seconds: Math.round((Date.now()-started)/1000), perfect_score: Number(n===order.length)});
    $('score').textContent=pct+'%';
    const ranks=[[100,'神の審美眼','あなたの目は、どんな嘘も見逃さない。'],
    [90,'真実の見抜き手','AIもあなたの目は欺けない。'],
        [80,'卓越した観察眼','わずかな違和感も見逃さない。'],
        [70,'鋭い洞察力','真実を見抜く才能の持ち主。'],
        [60,'観察眼の原石','あと少しで見抜ける世界が変わる。'],
        [50,'真実と虚構の狭間','もう何を信じればいいのか。'],
        [30,'AIの手のひらの上','すっかりAIに翻弄されています。'],
        [0,'AIに愛された人','あなたにとっては、すべてが現実。']];
    const rank=ranks.find(r=>(n===order.length?100:Math.min(99,pct))>=r[0]);
    let verdict=$('verdict');
    if(!verdict) {
        verdict=document.createElement('div');
        verdict.id='verdict';
        verdict.style.cssText='text-align:center;margin:20px 0;';
        $('summary').after(verdict)
    }
    const heading=document.createElement('h2');
    heading.textContent=rank[1];
    const comment=document.createElement('p');
    comment.textContent=rank[2];
    verdict.replaceChildren(heading,comment);
    $('summary').textContent=`${n} / ${order.length} 問正解 ・ ${Math.round((Date.now()-started)/1000)}秒`;
    $('review').replaceChildren();
    order.forEach((q,i)=> {
        let row=document.createElement('div');
        row.className='review';
        let im=new Image();
        im.src=q.src;
        im.alt='問題 '+(i+1);
        let body=document.createElement('div');
        let text=document.createElement('p');
        text.textContent=`${answers[i]===q.ai?'○':'×'} Q${i+1} 正解：${label(q.ai)} / 回答：${label(answers[i])}`;
        body.append(text);
        if(q.credit) {
            let a=document.createElement('a');
            a.href=q.credit;
            a.target='_blank';
            a.rel='noopener';
            a.textContent='写真の出典・ライセンス';
            body.append(a)
        }
        row.append(im,body);
        $('review').append(row)
    });
    window.scrollTo(0,0)
}
$('go').onclick=start;
$('again').onclick=()=> { track('quiz_retry'); start(); };
$('ai').onclick=()=>answer(true);
$('real').onclick=()=>answer(false);
