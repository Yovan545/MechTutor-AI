// Shared by the server and the app: lesson helpers (demo lesson, cleaning AI output).
export const VISUALS = ['gear', 'piston', 'spring', 'flow', 'heat'];

export function pickVisual(text = '') {
  const t = text.toLowerCase();
  if (/(piston|engine|cylinder|crank|cam|turbo|ic engine|diesel|petrol)/.test(t)) return 'piston';
  if (/(spring|damper|shock|vibration|suspension)/.test(t)) return 'spring';
  if (/(pump|turbine|fluid|pipe|flow|hydraulic|pneumatic|bernoulli|nozzle)/.test(t)) return 'flow';
  if (/(heat|thermo|refrigerat|boiler|cooling|air condition|\brac\b|peltier|temperature|exchanger)/.test(t)) return 'heat';
  return 'gear';
}

const clip = (v, n) => (typeof v === 'string' ? v.replace(/[*#`_]/g, '').trim().slice(0, n) : '');

export function lessonToText(lesson) {
  const parts = [lesson.title, ...lesson.scenes.map(s => `${s.heading}\n${s.points.map(p => '- ' + p).join('\n')}\n${s.narration}`)];
  if (lesson.questions?.length) parts.push(...lesson.questions.map((x, i) => `Q${i + 1}. ${x.q}\n${x.a}`));
  return parts.join('\n\n');
}

// Accepts whatever the AI returned (object or text) and always gives back a safe lesson.
export function normalizeLesson(raw, question = '') {
  let data = raw;
  if (typeof raw === 'string') {
    const cleaned = raw.replace(/```json|```/gi, '').trim();
    try { data = JSON.parse(cleaned); } catch {
      const start = cleaned.indexOf('{'), end = cleaned.lastIndexOf('}');
      try { data = JSON.parse(cleaned.slice(start, end + 1)); } catch { data = null; }
    }
    if (!data) {
      // AI sent plain text: turn paragraphs into scenes.
      const paras = cleaned.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).slice(0, 6);
      if (!paras.length) return null;
      data = {
        title: question.slice(0, 80),
        scenes: paras.map((p, i) => {
          const lines = p.split('\n').map(l => l.trim()).filter(Boolean);
          return { heading: clip(lines[0], 60) || `Part ${i + 1}`, points: lines.slice(1, 4), narration: lines.join('. '), visual: pickVisual(p) };
        })
      };
    }
  }
  const scenes = (Array.isArray(data?.scenes) ? data.scenes : []).slice(0, 8).map((s, i) => {
    const narration = clip(s?.narration, 700);
    const points = (Array.isArray(s?.points) ? s.points : []).map(p => clip(p, 90)).filter(Boolean).slice(0, 4);
    return {
      heading: clip(s?.heading, 70) || `Part ${i + 1}`,
      points,
      narration: narration || points.join('. ') || clip(s?.heading, 70),
      visual: VISUALS.includes(s?.visual) ? s.visual : pickVisual(`${s?.heading} ${narration}`)
    };
  }).filter(s => s.narration);
  if (!scenes.length) return null;
  const questions = (Array.isArray(data?.questions) ? data.questions : []).slice(0, 10).map(x => ({
    type: x?.type === 'long' ? 'long' : 'short',
    q: clip(x?.q, 240),
    a: clip(x?.a, 1500)
  })).filter(x => x.q && x.a);
  return { title: clip(data?.title, 90) || question.slice(0, 80) || 'Lesson', scenes, questions };
}

export function demoLesson(question, language = 'English', level = 'Diploma') {
  const q = question.trim().slice(0, 100);
  const v = pickVisual(q);
  const T = {
    Hindi: {
      title: q,
      s: [
        ['परिचय', ['विषय की परिभाषा', 'इसकी ज़रूरत', `स्तर: ${level}`], `आइए समझते हैं: ${q}। सबसे पहले इसकी परिभाषा और ज़रूरत जानेंगे।`],
        ['मुख्य भाग', ['मुख्य पुर्ज़े', 'हर पुर्ज़े का काम', 'आपस में जुड़ाव'], 'इसके कई मुख्य भाग होते हैं और हर भाग का अपना काम होता है।'],
        ['काम करने का सिद्धांत', ['पहला चरण', 'दूसरा चरण', 'अंतिम परिणाम'], 'यह चरण दर चरण काम करता है। पहले इनपुट मिलता है, फिर मशीन उसे उपयोगी आउटपुट में बदलती है।'],
        ['उपयोग', ['उद्योग में', 'वाहनों में', 'रोज़मर्रा की मशीनों में'], 'इसका उपयोग उद्योग, वाहन और रोज़मर्रा की मशीनों में होता है।'],
        ['सारांश', ['परिभाषा याद रखें', 'सिद्धांत समझें', 'उपयोग जानें'], 'तो याद रखिए: परिभाषा, मुख्य भाग, काम करने का सिद्धांत और उपयोग। असली AI पाठ के लिए सर्वर में Gemini की कुंजी जोड़ें।']
      ]
    },
    Hinglish: {
      title: q,
      s: [
        ['Introduction', ['Topic ki definition', 'Isse kyun padhte hain', `Level: ${level}`], `Chaliye samajhte hain: ${q}. Sabse pehle iski definition aur zaroorat dekhte hain.`],
        ['Main parts', ['Mukhya parts', 'Har part ka kaam', 'Parts ka connection'], 'Iske kai main parts hote hain aur har part ka apna kaam hota hai.'],
        ['Working principle', ['Pehla step', 'Doosra step', 'Final result'], 'Ye step by step kaam karta hai. Pehle input milta hai, phir machine use useful output mein badalti hai.'],
        ['Applications', ['Industry mein', 'Vehicles mein', 'Daily machines mein'], 'Iska use industry, vehicles aur daily use ki machines mein hota hai.'],
        ['Recap', ['Definition yaad rakho', 'Principle samjho', 'Uses jaano'], 'Yaad rakhiye: definition, main parts, working principle aur applications. Real AI lesson ke liye server mein Gemini key add kijiye.']
      ]
    },
    English: {
      title: q,
      s: [
        ['Introduction', ['What the topic means', 'Why it matters', `Level: ${level}`], `Let us understand: ${q}. First we look at the definition and why it matters.`],
        ['Main parts', ['Key components', 'Job of each part', 'How parts connect'], 'It has several main parts, and each part has its own job.'],
        ['Working principle', ['Step one', 'Step two', 'Final result'], 'It works step by step. An input comes in, and the machine turns it into a useful output.'],
        ['Applications', ['In industry', 'In vehicles', 'In everyday machines'], 'It is used in industry, in vehicles and in everyday machines.'],
        ['Recap', ['Remember the definition', 'Understand the principle', 'Know the uses'], 'To recap: definition, main parts, working principle and applications. For a real AI lesson, add a Gemini key to the server.']
      ]
    }
  }[language] || null;
  const L = T || demoLesson(question, 'English', level);
  if (!T) return L;
  return { title: L.title, scenes: L.s.map(([heading, points, narration], i) => ({ heading, points, narration, visual: i === 0 || i === 4 ? 'gear' : v })), questions: demoQuestions(q, language) };
}

function demoQuestions(q, language) {
  const Q = {
    Hindi: [
      ['short', `${q} की परिभाषा लिखिए।`, `${q} की परिभाषा अपने शब्दों में लिखें: यह क्या है, किसलिए इस्तेमाल होता है और इसका मुख्य काम क्या है।`],
      ['short', `${q} के मुख्य भागों के नाम लिखिए।`, 'मुख्य पुर्ज़ों की सूची बनाइए और हर पुर्ज़े का एक पंक्ति में काम लिखिए।'],
      ['short', `${q} के उपयोग लिखिए।`, 'उद्योग, वाहन और रोज़मर्रा की मशीनों से कम से कम तीन उपयोग लिखिए।'],
      ['long', `${q} का कार्य सिद्धांत साफ़ चित्र बनाकर समझाइए।`, 'पहले साफ़ और नामांकित चित्र बनाइए। फिर चरण दर चरण कार्य सिद्धांत लिखिए: इनपुट, प्रक्रिया और आउटपुट।'],
      ['long', `${q} के लाभ और सीमाएँ लिखिए।`, 'कम से कम तीन लाभ और तीन सीमाएँ लिखिए, और हर एक के साथ छोटा कारण दीजिए।'],
      ['short', 'असली परीक्षा-प्रश्नों और उत्तरों के लिए सर्वर में Gemini की कुंजी जोड़ें।', 'यह डेमो प्रश्न-सूची है। Gemini कुंजी जोड़ने पर इस विषय के अपने महत्वपूर्ण प्रश्न और मॉडल उत्तर बनेंगे।']
    ],
    Hinglish: [
      ['short', `${q} ki definition likhiye.`, `${q} ki definition apne words mein likhiye: ye kya hai, kis kaam aata hai aur iska main function kya hai.`],
      ['short', `${q} ke main parts ke naam likhiye.`, 'Main parts ki list banaiye aur har part ka kaam ek line mein likhiye.'],
      ['short', `${q} ke applications likhiye.`, 'Industry, vehicles aur daily machines se kam se kam teen uses likhiye.'],
      ['long', `${q} ka working principle neat sketch ke saath samjhaiye.`, 'Pehle neat labelled sketch banaiye. Phir step by step working likhiye: input, process aur output.'],
      ['long', `${q} ke advantages aur limitations likhiye.`, 'Kam se kam teen advantages aur teen limitations likhiye, har ek ke saath chhota reason dijiye.'],
      ['short', 'Real exam questions aur answers ke liye server mein Gemini key add kijiye.', 'Ye demo question list hai. Gemini key add karne par is topic ke apne important questions aur model answers banenge.']
    ],
    English: [
      ['short', `Define ${q}.`, `Write the definition in your own words: what it is, what it is used for and its main function.`],
      ['short', `Name the main parts of ${q}.`, 'List the key components and write one line on the job of each part.'],
      ['short', `State the applications of ${q}.`, 'Write at least three uses from industry, vehicles and everyday machines.'],
      ['long', `Explain the working principle of ${q} with a neat sketch.`, 'First draw a neat labelled sketch. Then write the working step by step: input, process and output.'],
      ['long', `Write the advantages and limitations of ${q}.`, 'Write at least three advantages and three limitations, each with a short reason.'],
      ['short', 'For real exam questions and model answers, add a Gemini key to the server.', 'This is a demo question list. With a Gemini key, this topic gets its own important questions and model answers.']
    ]
  }[language] || [];
  return Q.map(([type, qq, a]) => ({ type, q: qq, a }));
}
