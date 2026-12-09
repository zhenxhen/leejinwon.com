/* 작업별 상세 내용 — 오른쪽 패널(js/detail.js)이 그린다.

   출처: leejinwon.com 각 프로젝트 페이지 + Portfolio PDF + CV.
   이미지: assets/p/<id>/ (사이트 원본, View·Wheeling 은 PDF 에서 추출).
   그래프·도식은 그림이 아니라 { t:'viz', kind } 로 적고 js/viz.js 가 코드로 그린다.

   블록 종류
     facts   [[라벨, 값], ...]          개요 표
     h       섹션 제목                  (kicker: 작은 윗글)
     p       문단 (간단한 <em> 허용)
     list    글머리 목록
     quote   { text, by }
     img     { src, cap }  /  imgs { items:[{src,cap}] }  /  video { src, poster }  /  vimeo { id }
     stats   { items:[{ v, label, desc }] }
     links   { items:[{ href, label, sub }] }
     viz     { kind, ... }             js/viz.js 참조                                  */
window.NW = window.NW || {};
(function(){
const P = 'assets/p/';

NW.projects = {

/* ───────────────────────────── REVIEW ───────────────────────────── */
'review': {
  hero:{ vimeo:'1182372948', ratio:'240/426' },
  facts:[
    ['Medium','AI Generated Text, Wearable Installation'],
    ['Year','2025 (built November – December 2024)'],
    ['Tools','SBC, Large Language Model, Thermal Printer, Camera'],
    ['Purpose','Individual Work'],
    ['Area','Creative Computing, Media Art, Installation Art']
  ],
  blocks:[
    {t:'h', kicker:'Mission', text:'Rethinking the severity of digital language'},
    {t:'p', text:'Review is an AI-driven creative computing installation that uses a camera and printer to display distorted, negative language, critiquing harmful online comments and highlighting the impact of language on perception.'},
    {t:'p', text:'The motivation emerged from observing how rapidly online language environments have expanded. Despite its scale and impact, verbal violence is often dismissed as intangible or temporary, protected by anonymity.'},

    {t:'h', kicker:'Agenda', text:'Exploring Linguistic Relativity'},
    {t:'p', text:'The Sapir-Whorf hypothesis suggests that language shapes human thought and perception. Review explores how language influences our understanding of reality.'},

    {t:'h', kicker:'Topic', text:'The Violence of Language in the Digital Age'},
    {t:'p', text:'The rise of social media has transformed language use, with anonymity fostering malicious comments and linguistic violence. This leads to questions of anonymity, responsibility and social impact.'},
    {t:'viz', kind:'growth', title:'Online User Growth Trend (billions)', source:'Statista',
      series:['Global internet users','Online community users'],
      data:[[2017,3.4,2.7],[2018,3.7,3.1],[2019,4.1,3.5],[2020,4.5,3.9],[2021,4.9,4.2],[2022,5.3,4.6],[2023,5.4,4.9],[2024,5.5,5.1]]},
    {t:'viz', kind:'share', title:'The proportion of cyberbullying cases', unit:'%',
      note:'Verbal abuse accounts for nearly half of all cyberbullying cases.',
      data:[['Verbal abuse',49.7],['Stalking',17.7],['Sexual violence',8.3],['Other',24.3]]},

    {t:'h', kicker:'In-depth Interview', text:'There is always a person behind the screen'},
    {t:'quote', text:'It seems that people find it easier to say things online that they wouldn’t dare to say face-to-face. But the truth is, there’s always a person behind the screen.', by:'Online game user'},
    {t:'quote', text:'You can’t truly understand unless you’ve experienced it yourself. The wounds inflicted online often carry over into offline life. I hope people realise that words hold the same weight, no matter where they are said.', by:'Online community user'},

    {t:'h', kicker:'Concept', text:'Reinterpretation of digital verbal abuse'},
    {t:'viz', kind:'pairs', left:'Online', right:'Review',
      hint:'Hover a row to see how each quality of online language is relocated.',
      data:[['Volatility of language','Continuity of print','Comments vanish in the feed; the printer leaves a strip that keeps growing.'],
            ['Perspective within the internet','Actual perspective','The camera sees what the wearer sees — a real scene, not a post.'],
            ['Unseen face','Face seen in person','The words are worn on the body and read face-to-face.']]},

    {t:'h', kicker:'Relocating Online Language', text:'From the feed to the body'},
    {t:'p', text:'Drawing from the idea of linguistic relativity, the work focuses on the accumulation of negative, hostile and distorted language that circulates widely in online environments.'},
    {t:'p', text:'By relocating online language into a physical, face-to-face context, the work highlights the tension between digital speech and its real-world consequences, transforming volatile keywords into a continuous printed form.'},
    {t:'imgs', items:[
      {src:P+'review/01.jpg', cap:'Review installation, wearable'},
      {src:P+'review/02.jpg', cap:'Hardware system close-up'}]},

    {t:'h', kicker:'Real-time AI System', text:'A loop of 5 – 10 seconds'},
    {t:'p', text:'The work is an integrated system of AI-generated text, a camera, a compact thermal printer and a single-board computer operating together as a continuous real-time loop. Raspberry Pi OS and Python 3 run the whole process.'},
    {t:'p', text:'A camera captures a first-person view, which is processed by an AI system trained on hostile online discourse. Rather than describing scenes objectively, the system outputs slang-heavy, condescending internet vernacular directly to the thermal printer in seconds.'},
    {t:'viz', kind:'flow', loop:true, data:[
      ['Input via Button','A button press sends a signal for the moment to capture in real life.'],
      ['Image via Camera','On the signal, the camera captures the current scene and passes the image to the Python code.'],
      ['Analysis through AI','Replicate’s open model describes the scene; the OpenAI API turns that description into the hateful comments that could appear in online communities.'],
      ['Text Output','The comments are printed in the format of typical online comments. The whole process takes about 5 – 10 seconds.']]},
    {t:'imgs', items:[
      {src:P+'review/03.jpg', cap:'Process documentation 1'},
      {src:P+'review/04.jpg', cap:'Process documentation 2'},
      {src:P+'review/05.jpg', cap:'Process documentation 3'}]},

    {t:'h', kicker:'Film', text:'Studio and street'},
    {t:'links', items:[
      {href:'https://www.instagram.com/reel/DD65bpmSRU_/', label:'IG reels #1', sub:'Studio'},
      {href:'https://www.instagram.com/reel/DD8RWF0Su8i/', label:'IG reels #2', sub:'Street'},
      {href:'https://www.instagram.com/reel/DEBa1vZyY3d/', label:'IG reels #3', sub:'Studio'}]},

    {t:'h', kicker:'Publications', text:'Magazine & interview'},
    {t:'links', items:[
      {href:'https://neural.it/2026/01/review-embodying-hostile-language/', label:'Neural Magazine', sub:'Italy, 2025'},
      {href:'https://www.art-magazine.ai/edition/number-three', label:'AI Art Magazine', sub:'Germany, 2026'},
      {href:'https://nordsyncproject.com/online-seminar-10/', label:'NordSync Project', sub:'Norway, 2026'}]},
    {t:'h', kicker:'Exhibition', text:'Shown at'},
    {t:'links', items:[
      {href:'https://load-gallery.com/exhibitions/global-fusion-barcelona', label:'Global Fusion Barcelona', sub:'Spain, 2026'},
      {href:'https://interplay-cci.co.uk/', label:'InterPlay', sub:'UK, 2026'}]}
  ]
},

/* ──────────────────────── SAMSUNG REMINDER ──────────────────────── */
'samsung-reminder': {
  hero:{ img:P+'reminder/1.webp' },
  facts:[
    ['Role','UX Lead (team of 2 designers)'],
    ['Company','Samsung Electronics'],
    ['Period','January 2025 – October 2025'],
    ['Active users','8M+'],
    ['Devices','Mobile, Tablet, Smart Watch, XR Devices']
  ],
  blocks:[
    {t:'h', kicker:'Mission', text:'Boosting the app through AI'},
    {t:'p', text:'The Galaxy One UI Reminder project focuses on making daily life easier by turning the smartphone into a smart, proactive assistant. By using on-device AI and an intuitive category system, we created a seamless experience that helps users stay productive and organised with minimal effort.'},
    {t:'list', title:'I focused on', items:['On-device AI based on user intent','Experience in task classification','Enhancement of productivity']},
    {t:'p', text:'I set goals to enhance productivity within the Galaxy ecosystem and worked towards creating a smarter user experience.'},

    {t:'h', kicker:'Feature 1', text:'AI Contextual Reminder'},
    {t:'p', text:'By leveraging on-device AI, the app understands the user’s daily life and proactively recommends reminders that fit the specific context of their routine.'},
    {t:'img', src:P+'reminder/Reminder.png', cap:'AI contextual reminder'},

    {t:'h', kicker:'Feature 2', text:'Category System'},
    {t:'p', text:'We developed a new category system from the ground up, creating a framework that allows users to efficiently classify and manage their tasks based on their specific purposes and needs.'},
    {t:'img', src:P+'reminder/Reminder2.png', cap:'Category system'},

    {t:'h', kicker:'Feature 3', text:'Design Renewal'},
    {t:'p', text:'We made bold changes to the existing design and created a new app icon and new app screens.'},

    {t:'h', kicker:'Outcome', text:'Driving global market leadership'},
    {t:'stats', items:[
      {v:50, suffix:'%', label:'Higher sales', desc:'A 50% surge in overall sales through optimised market strategies and enhanced product value.'},
      {v:26, suffix:'%', label:'Users increased', desc:'Expanded the active user base by 26% through intuitive UI improvements and new core features.'},
      {v:'On-device', label:'AI integrated', desc:'A more secure and responsive experience by integrating cutting-edge on-device AI.'}]},

    {t:'h', kicker:'Reviews', text:'In the press'},
    {t:'links', items:[
      {href:'https://www.youtube.com/watch?v=O2F1jaHl13c', label:'One UI 7 Reminder App Overhaul!', sub:'YouTube — a firsthand look at the new UI and AI features'},
      {href:'https://www.youtube.com/watch?v=DKPWccM3Nzc', label:'How to Use Reminder App', sub:'YouTube — “the best reminder app right now”'},
      {href:'https://tech.yahoo.com/apps/articles/samsung-reminder-ultimate-app-galaxy-160015369.html', label:'The Ultimate App for Galaxy Users', sub:'Yahoo Tech / How-To Geek'},
      {href:'https://www.makeuseof.com/samsung-made-reminder-app-even-better/', label:'Samsung Made Its Reminder App Even Better', sub:'MakeUseOf — One UI 8 update'},
      {href:'https://sammyguru.com/samsungs-reminder-app-gets-a-fresh-look-with-ui-overhaul-in-one-ui-8/', label:'Fresh Look with UI Overhaul in One UI 8', sub:'SammyGuru'},
      {href:'https://galaxystore.samsung.com/detail/com.samsung.android.app.reminder', label:'Galaxy Store', sub:'Completely redesigned with a fresh new look and feel'}]}
  ]
},

/* ──────────────────────── SAMSUNG CALENDAR ──────────────────────── */
'samsung-calendar': {
  hero:{ img:P+'calendar/2.webp' },
  facts:[
    ['Role','UX UI Designer (team of 3 designers)'],
    ['Company','Samsung Electronics'],
    ['Period','January 2025 – December 2025'],
    ['Active users','20M+'],
    ['Devices','Mobile, Tablet, Smart Watch, XR Devices']
  ],
  blocks:[
    {t:'h', kicker:'Mission', text:'Efficient planning experience'},
    {t:'p', text:'The Samsung Calendar redesign for One UI focused on making shared planning intuitive, leveraging on-device AI to understand user intent, and simplifying the overall experience so staying organised feels effortless in daily life.'},
    {t:'list', title:'I focused on', items:['On-device AI based on user intent','Exploration of sharing experiences','Usability improvement']},
    {t:'p', text:'I explored how sharing a schedule could feel as natural as a conversation, rather than a transaction. I also investigated how on-device AI could interpret what a user actually wants — not just what they typed — and surface it at the right moment. Throughout, I questioned every interaction point to ask whether it was truly simple or just familiar.'},

    {t:'h', kicker:'Feature 1', text:'On-Device AI Based on Usage Patterns'},
    {t:'p', text:'We added an AI-driven scheduling suggestion feature that learns from each user’s behavioural patterns — recurring routines, frequently visited locations and preferred time slots. Rather than relying on what the user types, the system proactively surfaces relevant event suggestions based on how they actually use the app.'},
    {t:'img', src:P+'calendar/Calendar1.png', cap:'On-device AI scheduling suggestion'},

    {t:'h', kicker:'Feature 2', text:'Shared Calendar Experience'},
    {t:'p', text:'We redesigned the shared calendar experience to make collaborative planning effortless. Users can create a shared calendar, invite others via a link and manage permissions — all within a few taps. The new flow removes the friction of coordinating with others, so managing shared schedules feels as natural as managing a personal one.'},
    {t:'viz', kind:'flow', data:[
      ['Create','Make a shared calendar in a couple of taps.'],
      ['Invite','Send a link — no account lookup, no setup on the other side.'],
      ['Manage','Set who can view or edit, from the same sheet.']]},
    {t:'img', src:P+'calendar/Calendar2.png', cap:'Shared calendar management'},

    {t:'h', kicker:'Feature 3', text:'Multiple Views and Interactions for Every Tempo'},
    {t:'p', text:'Not everyone plans the same way. We introduced multiple view types — from a broad monthly overview to a focused daily timeline — so users can switch between perspectives depending on how they want to engage with their schedule. The goal was to give each person the right level of detail, at the right moment.'},
    {t:'img', src:P+'calendar/Calendar3.png', cap:'Multiple calendar view types'},

    {t:'h', kicker:'Outcome', text:'Driving global market leadership'},
    {t:'stats', items:[
      {v:50, suffix:'%', label:'Higher sales', desc:'A 50% surge in overall sales through optimised market strategies and enhanced product value.'},
      {v:26, suffix:'%', label:'Users increased', desc:'Expanded the active user base by 26% through intuitive UI improvements and new core features.'},
      {v:'On-device', label:'AI integrated', desc:'A more secure and responsive experience by integrating cutting-edge on-device AI.'}]},

    {t:'h', kicker:'Reviews', text:'In the press'},
    {t:'links', items:[
      {href:'https://www.youtube.com/watch?v=jJQ_RP9BMck', label:'Calendar App Gets Super Useful Features', sub:'YouTube — fresh design and smarter AI features'},
      {href:'https://www.youtube.com/watch?v=cy32-KmX638', label:'Calendar Tips You Need to Know to Boost Productivity', sub:'YouTube — One UI 7 and 8'},
      {href:'https://www.youtube.com/watch?v=GvUpJwGUqjw', label:'Samsung Calendar & Reminder App Gets a Major Upgrade in One UI 7', sub:'YouTube'}]}
  ]
},

/* ───────────────────────── ONE UI WIDGET ───────────────────────── */
'galaxy-one-ui-widget': {
  hero:{ video:P+'widget/main_widget.mp4' },
  facts:[
    ['Role','UX UI Designer (team of 4 designers)'],
    ['Company','Samsung Electronics'],
    ['Period','January 2025 – December 2025'],
    ['Devices','Mobile, Tablet, Smart Watch, XR Devices']
  ],
  blocks:[
    {t:'h', kicker:'Mission', text:'From viewing to operating'},
    {t:'p', text:'The Galaxy One UI Widget project aimed to transform the home screen into a more active and personalised control space. The mission was to move beyond the traditional “read-only” nature of widgets, creating an ecosystem where users can execute tasks instantly and tailor their view to match their immediate situational needs.'},
    {t:'list', title:'I focused on', items:['Active control over passive viewing','Situational UI adaptability','Frictionless micro-interactions']},
    {t:'p', text:'I focused on breaking the barrier between information and action. By designing widgets that function as mini control centres, I enabled users to manipulate their environment directly from the home screen. I also prioritised layout flexibility, so users can pivot between broad and focused perspectives to match their immediate cognitive load and planning needs.'},
    {t:'viz', kind:'layers', title:'Steps to finish a simple task',
      data:[['Before','Home screen','Open app','Find item','Act'],['After','Home screen','Act']],
      note:'Checking off a task, skipping a track or dimming the lights — one layer of navigation removed.'},

    {t:'h', kicker:'Feature 1', text:'Interactive Without Opening'},
    {t:'p', text:'Widgets are no longer just shortcuts. We redesigned key system widgets — Music, Reminders and SmartThings — so users can complete tasks directly on the home screen. Checking off a task, skipping a track or dimming the lights can all be done instantly, removing an entire layer of navigation.'},
    {t:'img', src:P+'widget/widget1.jpg', cap:'Interactive widget UI'},

    {t:'h', kicker:'Feature 2', text:'Purpose-Driven Single Widgets'},
    {t:'p', text:'We focused on widgets that are truly functional at the first layer. Instead of just “screening” data, these widgets let users toggle specific system functions or complete tasks directly from the home screen.'},
    {t:'p', text:'The alarm widget features a direct toggle, and the task list widget allows immediate check-offs and quick addition of new items. This shift from “viewing” to “operating” reduces the need to navigate into the full application for simple, frequent actions.'},
    {t:'img', src:P+'widget/widget2.png', cap:'Functional single-purpose widgets'},

    {t:'h', kicker:'Feature 3', text:'Diverse View Options'},
    {t:'p', text:'Every user’s workflow is different, so we introduced adaptable view options that can be adjusted to suit the user’s purpose at any given moment.'},
    {t:'p', text:'Users can pivot between a comprehensive agenda list for long-term planning and a compact, focused view that combines a month-view calendar with immediate daily tasks — relevant whether the user is in a “deep dive” or a “quick glance” state of mind.'},
    {t:'img', src:P+'widget/widget3.png', cap:'Diverse view options for the calendar widget'},

    {t:'h', kicker:'Outcome', text:'Driving global market leadership'},
    {t:'stats', items:[
      {v:50, suffix:'%', label:'Higher sales', desc:'A 50% surge in overall sales through optimised market strategies and enhanced product value.'},
      {v:26, suffix:'%', label:'Users increased', desc:'Expanded the active user base by 26% through intuitive UI improvements and new core features.'},
      {v:'On-device', label:'AI integrated', desc:'A more secure and responsive experience by integrating cutting-edge on-device AI.'}]},

    {t:'h', kicker:'Reviews', text:'In the press'},
    {t:'links', items:[
      {href:'https://www.youtube.com/watch?v=iG9hlsIhNMg', label:'Samsung One UI 7 Update — Every New Feature!', sub:'YouTube'},
      {href:'https://www.youtube.com/watch?v=Ps_dMLIpO6c', label:'Top Features You Have to Know!!', sub:'YouTube — redesigned widgets and lock screen'},
      {href:'https://www.youtube.com/watch?v=NRrpWbGdXEw', label:'The One UI 7 Features Everyone Missed!', sub:'YouTube'}]}
  ]
},

/* ───────────────────────── SAMSUNG CLOCK ───────────────────────── */
'samsung-clock': {
  hero:{ img:P+'clock/4.webp' },
  facts:[
    ['Role','UX UI Designer (team of 3 designers)'],
    ['Company','Samsung Electronics'],
    ['Period','June 2024 – December 2024'],
    ['Devices','Mobile, Tablet, Smart Watch, XR Devices']
  ],
  blocks:[
    {t:'h', kicker:'Mission', text:'Beyond a simple alarm tool'},
    {t:'p', text:'The Samsung Clock redesign for One UI focused on expanding the app beyond a simple alarm tool — exploring how grouped alarms, unified time-tracking interactions and a richer world clock could together elevate everyday time management into something more intuitive and effortless.'},
    {t:'list', title:'I focused on', items:['Grouped alarm management','Unified time-tracking interactions','A richer world clock experience']},
    {t:'p', text:'I explored how the Clock app could grow from a single-purpose alarm tool into a genuine time-management companion: grouping alarms, unifying the stopwatch and timer with a shared visual language, and enriching the world clock with live geography and weather.'},

    {t:'h', kicker:'Feature 1', text:'Discovering the Alarm Group Experience'},
    {t:'p', text:'We explored how grouping alarms could simplify daily management at a glance. By uncovering real-life scenarios — morning calls, routines and shift work — we designed a flexible grouping system that lets users organise and control multiple alarms as a single unit, reducing friction and mental overhead.'},
    {t:'img', src:P+'clock/clock1.png', cap:'Alarm groups — Morning Call and Workout'},

    {t:'h', kicker:'Feature 2', text:'A Unified Time Management Experience'},
    {t:'p', text:'We unified the visual language of the stopwatch and timer, giving both a consistent circular dial metaphor and shared interaction patterns. Combined with history tracking, users can review their sessions at a glance — turning time management into a productivity tool rather than a series of disconnected utilities.'},
    {t:'img', src:P+'clock/clock2.png', cap:'Stopwatch and timer with a unified visual language and lap history'},

    {t:'h', kicker:'Feature 3', text:'A More Informative World Clock'},
    {t:'p', text:'We enriched the World Clock with a live map backdrop and real-time weather for each city. Rather than showing time alone, users take in geography, climate and time-zone differences together — making it easier to stay connected across borders and plan conversations with people around the world.'},
    {t:'img', src:P+'clock/clock3.png', cap:'World clock with map background and real-time weather for Seoul and London'},

    {t:'h', kicker:'Outcome', text:'Driving global market leadership'},
    {t:'stats', items:[
      {v:50, suffix:'%', label:'Higher sales', desc:'A 50% surge in overall sales through optimised market strategies and enhanced product value.'},
      {v:26, suffix:'%', label:'Users increased', desc:'Expanded the active user base by 26% through intuitive UI improvements and new core features.'},
      {v:'On-device', label:'AI integrated', desc:'A more secure and responsive experience by integrating cutting-edge on-device AI.'}]},

    {t:'h', kicker:'Reviews', text:'In the press'},
    {t:'links', items:[
      {href:'https://www.youtube.com/watch?v=iG9hlsIhNMg', label:'Samsung One UI 7 Update — Every New Feature!', sub:'YouTube'},
      {href:'https://www.youtube.com/watch?v=Ps_dMLIpO6c', label:'Top Features You Have to Know!!', sub:'YouTube'},
      {href:'https://www.youtube.com/watch?v=NRrpWbGdXEw', label:'The One UI 7 Features Everyone Missed!', sub:'YouTube'}]}
  ]
},

/* ───────────────────────────── BLOOMY ───────────────────────────── */
'bloomy': {
  hero:{ img:P+'bloomy/6.webp' },
  facts:[
    ['Category','Individual work · Universal wearable product'],
    ['Period','January 2020 – February 2020 (4 weeks)'],
    ['Area','UX, Interaction, Product Design'],
    ['Target','People who are deaf or have difficulty in communication'],
    ['Patent','30-2020-006-2269 (KR)'],
    ['Awards','Busan International Design Award — Grand Prize (2020) · Red Dot: Concept Finalist · Samsung Design Membership — 1st place'],
    ['Exhibited','Busan Design Week (2021) · Samsung MEP Exhibition (2021)']
  ],
  blocks:[
    {t:'h', kicker:'Mission', text:'Relieving the psychological burden of conversation'},
    {t:'p', text:'Bloomy is a smartwatch and service designed for people who are deaf or have difficulty in communication. The goal is to provide communication methods that relieve the psychological burden felt during conversations.'},
    {t:'p', text:'The fear of mishearing, the reliance on caregivers, the avoidance of social situations — that pressure informed every design decision in Bloomy.'},
    {t:'list', title:'I focused on', items:['Universal wearable design','Context-aware translation','Proactive emergency interactions']},
    {t:'p', text:'I explored how a wearable could serve as a universal communication bridge rather than a single-purpose device — how spatial audio sensing, micro-projection and haptic feedback could create a seamless layer of awareness, letting users stay present in their physical environment while receiving the context they need.'},

    {t:'h', kicker:'01 · Target', text:'People with hearing loss facing communication barriers'},
    {t:'p', text:'Differences are understood through communication. We offer empathy and solutions for overcoming communication challenges.'},
    {t:'img', src:P+'bloomy/Target.png', cap:'Research target'},

    {t:'h', kicker:'02 · Desk Research', text:'Desire to conceal disability'},
    {t:'p', text:'Visibility leads to irrational choices, driven by the pressure to hide differences.'},
    {t:'viz', kind:'compare', data:[
      {name:'In-ear hearing aids', price:'$3,600', img:P+'bloomy/In-ear hearing aids.png', tag:'Not visible',
        items:['Risk of worsening hearing','Unsuitable for short ear canals','Not for long-term use','Quick battery drain']},
      {name:'Open-fit hearing aids', price:'$1,400', img:P+'bloomy/Open-fit hearing aids.png', tag:'Visible',
        items:['Can be used semi-permanently','Suitable for profound hearing loss','Can be worn for long periods','Adjustable ambient noise control']}],
      note:'Price reference: Beltone invisible / open-fit hearing aids (same company). Standards: IIC, CIC, ITC / m-RITE, RIC.'},

    {t:'h', text:'Lack of communication methods · Need for a caregiver'},
    {t:'p', text:'The best-known communication method for people with hearing loss, sign language, was used by only 7.2%. In contrast, 84% reported that they can engage in spoken conversation. They needed someone to assist them — and in most cases that person was limited to family members, who carry the household’s livelihood and cannot always be present.'},
    {t:'viz', kind:'tabsBars', unit:'%', data:[
      ['Primary communication method',[['Writing',37.1],['Gestures',35.1],['Speaking',20.6],['Sign language',7.2,1]],'Ministry of Health and Welfare, Disability Survey'],
      ['Lip-reading comprehension',[['Can',84,1],['Barely',8.6],['Can’t',7.4]],'Korea Employment Agency for Persons with Disabilities'],
      ['Ability to engage in conversation',[['Can',5],['Almost',9.1,1],['Somewhat able',33.3],['Barely',29.7],['Can’t',22.9]],'Ministry of Culture, Sports and Tourism, Korean Sign Language Use Survey'],
      ['Availability of assistance',[['Yes',77.9,1],['No',22.1]],'Disability Employment Panel Survey'],
      ['Type of primary caregiver',[['Spouse',47.4,1],['Parents',31.3],['Family',10.1],['Children',5.6],['Personal assistant',5.6]],'Ministry of Health and Welfare, Disability Panel Survey'],
      ['Main household income source',[['Family income',60.8,1],['Relatives',11.9],['Subsidies',11.2],['Pension',9.2],['Other',6.9]],'Disability Employment Panel Survey']]},

    {t:'h', kicker:'03 · In-depth Interview', text:'Fear of conversation'},
    {t:'quote', text:'I get anxious when my name is called in places like hospitals.', by:'Individual with hearing and speech impairment'},
    {t:'quote', text:'When talking with friends, I often pretend I can’t hear on purpose. I can’t even join conversations because I’m afraid it will make things awkward.', by:'College student, YouTube creator'},
    {t:'quote', text:'Even though I know sign language, the way I speak is completely different.', by:'Individual with hearing and speech impairment'},
    {t:'quote', text:'I generally avoid places where conversation is needed. I always order food through delivery services. If no one is there to help me, I don’t even go out.', by:'Independent living centre team leader'},
    {t:'p', text:'There were frequent instances of avoiding conversation altogether: avoiding places where speaking is required, or choosing services that don’t require it.'},

    {t:'h', kicker:'04 · Stakeholders Map', text:'Who carries the conversation'},
    {t:'viz', kind:'radial', center:'Individual with hearing loss', data:[
      ['Family','Parents, siblings, spouse','Burden regarding help, education, livelihood and care · direct dependence on the individual'],
      ['Personal care assistant','Stenography scholar, care assistant','Temporary help provided · temporary stability from assistants'],
      ['Friends','Schools, academies, independent living centres','Tension and fear about conversations'],
      ['Unfamiliar environment','Hospitals, banks, public offices','Concern about other individuals · burden regarding unfamiliar individuals'],
      ['The disability itself','','Inconvenience about the disability itself · shame in not wanting to disclose it']]},

    {t:'h', kicker:'05 · Empathy Insight', text:'Four feelings behind avoidance'},
    {t:'viz', kind:'cards', data:[
      ['Shame','Reluctance to reveal the disability to others.',P+'bloomy/light/shame.png'],
      ['Fear','Difficulty understanding certain situations and contexts.',P+'bloomy/light/fear.png'],
      ['Tension, Burden','Extreme tension and pressure in moments when conversation is necessary.',P+'bloomy/light/tension-burden.png'],
      ['Need for a caregiver','Wants to live independently but meets moments when a caregiver is needed.',P+'bloomy/light/need-for-a-caregiver.png']]},

    {t:'h', kicker:'06 · HMW', text:'How might we…'},
    {t:'viz', kind:'hmw', lead:'How can we provide',
      tail:'similar to a caregiver’s ways?',
      data:[
        ['Universally accessible','a universally accessible solution that offers communication','Designed to work alongside sign language, lip reading and written text — meeting users wherever they are in their communication journey.',P+'bloomy/light/universally-accessible.png'],
        ['Context and situations','context and situations via text','Ambient audio is analysed and translated into contextual cues, helping users understand the tone and urgency of a conversation.',P+'bloomy/light/translate-context-and-situations.png'],
        ['Alerts in emergencies','alerts in emergencies','Critical sounds — fire alarms, car horns, someone calling a name — are detected and surfaced through haptic and visual alerts.',P+'bloomy/light/alerts-in-emergencies.png'],
        ['Small interactions','discreet small interactions','Subtle wrist gestures confirm, dismiss or respond without drawing attention or needing precise touch on a small screen.',P+'bloomy/light/small-interactions.png'],
        ['Caregiver’s ways','in a caregiver’s way','When people with hearing loss learn to lip-read or speak, caregivers write syllables on their palms. The same kind, comforting channel — text on the hand.',P+'bloomy/light/caregivers-ways.png']]},

    {t:'h', kicker:'07 · Concept & Work Flow', text:'Smart watch + application'},
    {t:'p', text:'Bloomy operates as two interconnected layers: a wearable that passively senses the audio environment and surfaces contextual alerts, and a companion app that manages contacts, transcriptions and personal trigger settings. The watch detects and acts immediately; the app stores, reviews and configures the experience.'},
    {t:'viz', kind:'workflow', data:{
      watch:[['Wake','When your name is called','By entering the names you are called by, Bloomy recognises the moment you are addressed.'],
             ['Visualise','When context needs to be understood','Analyses the direction and intensity of sound and gives visual feedback; converts speech to text.'],
             ['Alert','When danger is detected','Most emergency signals are auditory. The sound’s direction and type are detected and shown visually.'],
             ['Save','When you need to remember','Clench and unclench your fist to save the current conversation.']],
      app:[['Save names','Register the names and nicknames you are called.'],
           ['Store conversations','Remembers conversations and the names you were called.'],
           ['Management','Review and manage conversations later.']]}},

    {t:'h', kicker:'08 · Branding', text:'Bloomy'},
    {t:'p', text:'<em>Bloomy</em> — ① full of blooming flowers; ② youthful, brimming with beauty and vitality. <em>Bloom [부름]</em> — in Korean, “to call”, read aloud clearly so that the words can be written down.'},
    {t:'quote', text:'When I called his name, he came to me and became a flower.', by:'Kim Chun-su, “Flower” (classic Korean poem)'},

    {t:'h', kicker:'09 · Key Function', text:'Hardware'},
    {t:'p', text:'Motion and depth sensors map the back of the hand. This enables small interactions, and a micro-projector projects text accurately onto the hand. A 4-directional microphone on the back detects where sound comes from and how strong it is.'},
    {t:'img', src:P+'bloomy/Product.png', cap:'Product hardware render', notes:[
      ['Bezel display','The direction and intensity of sound are shown along the bezel ring — an at-a-glance spatial reading of the audio environment.'],
      ['Micro projector','Text is projected onto the back of the hand, so transcribed conversation can be read discreetly without looking away from the speaker.'],
      ['Motion sensor','Detects small wrist gestures — shaking the wrist wakes the app, a fist saves the conversation.'],
      ['Depth sensor','Maps the back of the hand for accurate projection, even while moving.'],
      ['4-way microphone','Analyses the intensity and direction of sound for spatial awareness and directional alerts.'],
      ['Electrocardiogram · vent hole','Health sensing on the underside, with a vent for the microphones.']]},
    {t:'p', text:'<em>Technology feasibility</em> — Google Cloud Speech AI (Korean, deep learning, 2020) for speech-to-text; motion and depth recognition sensors for wrist mapping and projection (Samsung Electronics, registered with the US Patent Office, 2016); Minds Lab Voice Filter (2020), which can separate six simultaneous speakers.'},

    {t:'h', kicker:'10 · Application', text:'A companion app designed around hearing loss'},
    {t:'imgs', items:[
      {src:P+'bloomy/Home cut.png', cap:'Home — your name and all previous conversations at a glance'},
      {src:P+'bloomy/Bloom Your Name cut.png', cap:'Bloom your name — register the names you are called as triggers'},
      {src:P+'bloomy/Bloom Your Friend cut.png', cap:'Bloom your friends — tag friends by voice to store and review talks'}]},

    {t:'h', kicker:'11 · Expectation', text:'Enabling equal participation in conversation'},
    {t:'p', text:'Bloomy helps those who find communication difficult to blossom in conversation. It starts with empathy for their hearts and minds, helps them break free from the fear and anxiety that come with conversation, and supports a full life without relying on a caregiver.'},
    {t:'p', text:'It also helps people without disabilities stay engaged in important meetings by focusing on face-to-face communication rather than taking notes or using a laptop. When everyone can use this tool, it breaks down the barrier between the majority and the minority, creating a more inclusive space for communication.'},
    {t:'img', src:P+'bloomy/Expectation.png', cap:'Expectation — in-use scenario'}
  ]
},

/* ───────────────────────── DIGITAL GARDEN ───────────────────────── */
'digital-garden': {
  hero:{ vimeo:'1182395253' },
  facts:[
    ['Medium','MIDI, Smartphones'],
    ['Year','2026'],
    ['Tools','MIDI, Python, Arduino, Max']
  ],
  blocks:[
    {t:'h', kicker:'Mission', text:'Visualising digital conversion'},
    {t:'p', text:'This project visualises the concept of digital conversion. Physical instruments are transformed into digital ones through MIDI, while networking systems such as social media have become new modes of expressing our lives.'},
    {t:'h', kicker:'Nurturing Digital Life', text:'Watering with sound'},
    {t:'p', text:'Within a constructed experimental environment, the project explores digital conversion through a posthumanist lens, letting participants experience nurturing digital life by “watering” it with digital sound.'},
    {t:'viz', kind:'flow', loop:true, data:[
      ['Play','A physical instrument is played.'],
      ['Convert','Its sound becomes MIDI — the instrument turns digital.'],
      ['Route','Python, Arduino and Max carry the signal across the network.'],
      ['Water','The digital sound reaches the phones and “waters” the life growing there.']]},
    {t:'vimeo', id:'1182395618', ratio:'240/330'},
    {t:'h', kicker:'Exhibition', text:'Shown at'},
    {t:'links', items:[
      {href:'https://load-gallery.com/exhibitions/global-fusion-barcelona', label:'Global Fusion Barcelona', sub:'Spain, 2026'},
      {href:'https://interplay-cci.co.uk/', label:'InterPlay', sub:'UK, 2026'}]}
  ]
},

/* ──────────────────────────── INTERPLAY ──────────────────────────── */
'interplay': {
  hero:{ video:P+'interplay/sphere.mp4', poster:P+'interplay/sphere-poster.webp' },   // 전시 홈 배경(visual.js) 구를 시드 630323 으로 30초 이음매 없이 렌더
  facts:[
    ['Role','Visual Director, Web Design & Development'],
    ['Year','2026'],
    ['Organised by','UAL Creative Computing Institute'],
    ['Built with','Vanilla HTML / CSS / JS, three.js, Canvas, GitHub Pages']
  ],
  blocks:[
    {t:'h', kicker:'Mission', text:'One identity for 28 works'},
    {t:'p', text:'InterPlay is the postgraduate exhibition of UAL Creative Computing Institute, presenting 28 works by artists, designers and researchers from five continents. I led the visual direction and designed and built the exhibition website.'},
    {t:'p', text:'The brief was awkward in a useful way: one identity had to hold 28 works that shared no medium — TouchDesigner installations, p5.js sketches, physical computing, games, moving image. Rather than flatten them under one fixed mark, the identity was made to vary.'},

    {t:'h', kicker:'One Mark, Many Seeds', text:'The logotype is drawn once, then disturbed'},
    {t:'p', text:'A numeric seed places four boxes across the mark, each pixelating the artwork underneath at its own resolution — 8, 12, 16 and 18 pixels — and each drifting sideways at a speed set by its own coarseness. The letterforms stay legible while the surface keeps breaking and reforming. The exhibition ships with one canonical variant, seed 72228804, and every committee member could generate their own.'},
    {t:'viz', kind:'seed', seed:72228804, word:'InterPlay'},
    {t:'p', text:'This turned the identity into something the team played with rather than policed. It also matched the exhibition’s own argument: technology is treated as a material that talks back, not a neutral tool.'},

    {t:'h', kicker:'One Dataset, Twenty-Eight Rooms', text:'Every page is the same template'},
    {t:'p', text:'Every work page reads from a single JSON file. Each entry carries a statement, technical label, artist links and three media sets — final images, behind the scenes, artist photos — and the page adapts to whatever exists, falling back gracefully when a field is missing or a still is actually a video.'},
    {t:'p', text:'Artists submitted media as folders, not markup. A sync script walks the directory tree and rewrites the media paths in the JSON to match what is on disk, so adding footage never meant editing code. With 28 teams delivering on their own schedule, that was the difference between a website and a bottleneck.'},
    {t:'viz', kind:'flow', data:[
      ['Folders','28 teams drop media into their own folders.'],
      ['Sync script','Walks the directory tree and rewrites media paths.'],
      ['works.json','One file: statement, label, links, three media sets.'],
      ['Template','One page reads the entry and adapts to what exists.'],
      ['28 rooms','Every work page, with graceful fallbacks.']]},
    {t:'img', src:P+'interplay/02-project.webp', cap:'A work page — Post Literature, in the template every exhibit uses'},

    {t:'h', kicker:'A Background That Answers Back', text:'Decorative on purpose'},
    {t:'p', text:'Behind the index sits a WebGL field of translucent blooms, rendered with three.js on a transparent canvas so the type and the work list stay plain HTML — legible, selectable, indexable. A raycaster tracks the pointer and the blooms respond, giving the page the feeling of a room you are walking through.'},
    {t:'p', text:'Keeping the 3D strictly decorative was a deliberate constraint. The visual is the first thing you notice and the first thing that can be dropped: if WebGL fails, the exhibition still reads.'},
    {t:'img', src:P+'interplay/01-home.webp', cap:'The index: generative blooms on the left, the list of 28 works on the right'},

    {t:'h', kicker:'Links', text:'Exhibition & source'},
    {t:'links', items:[
      {href:'https://interplay-cci.co.uk/', label:'Exhibition website', sub:'interplay-cci.co.uk'},
      {href:'https://interplay-cci.co.uk/generator.html', label:'Logo generator', sub:'Make your own seed'},
      {href:'https://github.com/zhenxhen/exhibition_web', label:'Source', sub:'GitHub'},
      {to:'post-literature', label:'Post Literature', sub:'My work in the show'}]}
  ]
},

/* ───────────────────────── POST LITERATURE ───────────────────────── */
'post-literature': {
  hero:{ video:P+'postlit/film.mp4', poster:P+'postlit/poster.webp' },
  facts:[
    ['Medium','Robotic Installation, Printed Matter'],
    ['Year','2026'],
    ['Tools','Robot Arm, SBC, Thermal Printer, Gemini API'],
    ['Exhibition','InterPlay, UAL Creative Computing Institute']
  ],
  blocks:[
    {t:'h', kicker:'Mission', text:'“What do you consider literature?”'},
    {t:'p', text:'We gather information, seek entertainment and even find sorrow inside screens and endlessly scrolling media. Post Literature moves past the traditional act of <em>reading</em> literature and looks instead at the <em>viewing</em> of literature we consume today.'},

    {t:'h', kicker:'Where Is Literature Today?', text:'A feed as a text worth keeping'},
    {t:'p', text:'Until now we have approached literature primarily through reading. But in a world dominated by social media, we turn to the endless stream of content on these platforms to gather information, find entertainment and even discover moments of sadness.'},
    {t:'p', text:'Today’s modern literature exists right inside our smartphones. The work takes that claim literally and asks what it would mean to treat a feed as a text worth printing and keeping.'},
    {t:'img', src:P+'postlit/s2.webp', cap:'The phone on the plinth, a feed playing under the arm'},

    {t:'h', kicker:'A Reader That Never Stops Scrolling', text:'Familiar parts, given a body'},
    {t:'p', text:'A robot arm scrolls a phone the way a hand does — steadily, without deciding when to stop. The screen is captured over ADB, read by a language model, and a thermal printer turns that reading into a continuous strip of paper.'},
    {t:'p', text:'Nothing in the loop is exotic: an arm, a single-board computer, a receipt printer. The familiarity is the argument. The gestures we perform without noticing are given a body, a sound, and a residue that piles up on the floor.'},
    {t:'img', src:P+'postlit/s4.webp', cap:'Close up — the arm over the phone, a printed strip running out beneath it'},

    {t:'h', kicker:'The Loop', text:'Three USB ports, no end condition'},
    {t:'p', text:'A Raspberry Pi 5 holds the three devices on three USB ports and keeps one cycle running. Nothing in it waits for a person — the work only stops when the paper runs out.'},
    {t:'viz', kind:'hub', center:'Raspberry Pi 5', data:[
      ['USB #1','Robot arm','Performs the scroll — the gesture under examination. A Python script drives it; it touches the screen the way a thumb does.'],
      ['USB #2','Phone · ADB','Whatever the feed is showing at that moment is captured over ADB.'],
      ['API','Gemini','Reads what the screen shows and writes it back as text — not a caption, a reading.'],
      ['USB #3','Thermal printer','Makes the feed physical, continuous and impossible to scroll past.']]},
    {t:'viz', kind:'flow', loop:true, auto:true, data:[
      ['Swipe','A Python script drives the arm over USB #1. The arm touches the screen the way a thumb does.'],
      ['Capture','The phone is read over ADB on USB #2 — whatever the feed is showing at that moment.'],
      ['Read','A language model turns that screen into a sentence: not a caption, a reading.'],
      ['Print out','A second script sends it to the thermal printer on USB #3, and the strip grows.'],
      ['Again','The arm swipes once more. The loop has no end condition.']]},

    {t:'imgs', items:[
      {src:P+'postlit/s1.webp', cap:'A visitor reading the strip the machine has just printed'},
      {src:P+'postlit/s3.webp', cap:'The work photographed by a visitor'},
      {src:P+'postlit/s6.webp', cap:'The paper gathering on the gallery floor'}]},

    {t:'h', kicker:'Shown at', text:'InterPlay, UAL CCI (2026)'},
    {t:'links', items:[
      {href:'https://interplay-cci.co.uk/project.html?id=14', label:'Post Literature on InterPlay', sub:'UAL Creative Computing Institute, 2026'},
      {to:'interplay', label:'InterPlay', sub:'Exhibition identity & website'},
      {to:'ectomnesia', label:'Ectomnesia', sub:'The research shown alongside this installation'}]}
  ]
},

/* ──────────────────────────── ECTOMNESIA ──────────────────────────── */
'ectomnesia': {
  hero:{ video:P+'ectomnesia/demo.mp4', poster:P+'ectomnesia/poster.webp' },
  facts:[
    ['Type','MS Thesis · Research through Design'],
    ['Year','2026'],
    ['Method','Survey (43) · Pilot (2 personas) · 3 prototypes · 2 user tests (5, 7)'],
    ['Built with','ChatGPT plugin panel, TypeScript, three.js, Blender'],
    ['Talk','UAL Creative Computing Winterfestival — invited talk & publication (Dec 2026)']
  ],
  blocks:[
    {t:'h', kicker:'Mission', text:'“Why does my AI seem to know me, and what does it think I am?”'},
    {t:'p', text:'Everyone talks to the same model. What differs is the <em>memory</em> the service keeps about each person: remarks it selected, summarised and interpreted, and traits it inferred. Replies are shaped by that memory, yet it can only be checked as a list on a settings screen, away from the chat.'},
    {t:'p', text:'Ectomnesia lets people meet, beside the chat, the “me” their AI remembers.'},
    {t:'img', src:P+'ectomnesia/00-with-chatgpt.webp', cap:'The panel beside ChatGPT while the memory is brought in — 9 rooms and 120 memories in, at 14%'},

    {t:'h', kicker:'Starting From What People Already Feel', text:'Survey of 43'},
    {t:'p', text:'Before designing anything I asked 43 people how they use conversational AI and how they read its personalisation. Then I gave 35 of them a prompt to run on their own assistant — “How are you different from the same assistant someone else uses? What about me shapes your answers?” — and asked what came back.'},
    {t:'viz', kind:'likert', data:[
      ['Before · what they already felt (n=43)',[
        ['It matters that the AI learns about me and fits itself to me',4.14,34,4],
        ['I know which model I am talking to',3.95,30,6],
        ['It feels different from the same assistant someone else uses',3.6,27,11],
        ['I feel my AI grows based on me',3.56,25,8],
        ['After a major update it can feel like a different assistant',3.23,19,10]],
        'People notice the fit and care about it — but noticing is not the same as seeing.'],
      ['After trying the prompt (n=35)',[
        ['The reply was accurate about me',4.06,28,3],
        ['It was clear what I had told it and what it was guessing',4.03,28,4],
        ['I felt comfortable with what it said',3.94,26,5],
        ['I understand better who “my” AI is',3.54,16,4],
        ['The reply surprised me',2.03,4,26]],
        'Accurate and clearly grounded, and almost nobody was surprised — confirming what they already knew, not learning something new.']]},
    {t:'viz', kind:'bars', title:'What people want in an identity record', unit:'%', data:[
      ['How it has been shaped for me',79,1],['Its strengths, limits and personality',53],['How it has changed across versions',37],['Where it came from (model, company)',16]],
      note:'People overwhelmingly wanted to see how it had been shaped for them, not where it came from.'},

    {t:'h', kicker:'The Gap', text:'Accurate and unremarkable at once'},
    {t:'p', text:'Two findings sat badly together. People said it matters that the AI fits itself to them (4.14, the highest of all) — but when they asked it to explain that fit, the answer surprised almost nobody (2.03, the lowest).'},
    {t:'p', text:'A pilot explained why. I ran two fictional users on two fresh accounts, feeding the same kinds of statements in the same order, and recorded every memory state. Memory does not copy what was said. A preference that held in one situation came back as a general trait, and the summary and the list wrote the same remark differently.'},
    {t:'p', text:'So the gap is not between the user and the model. It is between the portrait the service builds and the person it describes — and that portrait is only reachable as a settings list.'},
    {t:'list', title:'Four design goals, carried through all three prototypes', ordered:true, items:[
      'Gather the memory that can be reached, and let people explore it',
      'Visualise single memories so that together they form the portrait',
      'Let people notice the memories a reply used, without interrupting the chat',
      'Let people explore, edit and delete those memories themselves']},

    {t:'h', kicker:'Reaching a Store You Cannot Open', text:'Ask the assistant to report it'},
    {t:'p', text:'The memory store itself is closed. So instead of scraping it, I asked the assistant to report it: a tool run returns five parts — the summary, response preferences, usage information, recent chats and past chats. One full run yields roughly 470 to 560 items.'},
    {t:'p', text:'Each memory keeps its own sentence first, with labels attached after it: topic, kind, source, date, weight and sensitivity. Keeping the sentence intact matters — the labels are the AI’s reading, and the user should be able to see the reading and the remark apart from each other.'},
    {t:'viz', kind:'memory'},
    {t:'img', src:P+'ectomnesia/05-memory.webp', cap:'One memory with its labels — weight, theme, source, kind, basis, sensitivity'},

    {t:'h', kicker:'Three Prototypes', text:'Each one set the next one’s brief'},
    {t:'p', text:'Each prototype is a plugin panel beside the chat, reviewed against the four goals.'},
    {t:'viz', kind:'steps', data:[
      ['Memory House','Topics as rooms, memories as objects','All five participants found the light on their own and read it as why a reply came out as it did. But the house pulled people toward decorating and owning it.',P+'ectomnesia/01-memory-house.webp','Memory House — 27 rooms, 562 memories; the rooms a reply used are lit orange'],
      ['Memory Cells','One cell per memory in a 2D circle; topics as slices, time as rings','Stopped at design review. A neat circle made the model’s reports look complete and certain — a claim the data could not support.',P+'ectomnesia/02-memory-cells.webp','Memory Cells — every memory as one cell, topics as slices and time as rings'],
      ['Ectomnesia','Metaballs join memories into one growing body; each topic grows a branch','Interpretations get a rainbow film, sensitive memories a grey mesh. I set only the mapping rules — the AI’s own judgements decide what grows where, so every body is different.',P+'ectomnesia/03-body.webp','Ectomnesia — a metaball body with rainbow films and grey mesh regions']]},

    {t:'h', kicker:'Ways To Look', text:'One body is not enough to read 500 memories'},
    {t:'p', text:'The panel carries a set of views and controls, each answering a different question — what is in here, what did the reply just use, what did this one memory say, and when did it arrive.'},
    {t:'img', src:P+'ectomnesia/04-detail.webp', cap:'Detail view — every memory as a separate marble'},
    {t:'viz', kind:'glossary', data:[
      ['Views',[['Model','The whole body. Each topic grows a branch, labelled with its own count.'],
                ['Detail','The same memories as separate marbles, so single items can be picked out of the mass.'],
                ['Map','The whole circle. Pointing at one cell fades the others and marks the names.'],
                ['Room','One topic opened on its own; step from room to room, or back out.'],
                ['Cell','A single memory — its rows are the details. A panel beside it, or a sheet below 700px.'],
                ['Guide','How to read a cell, with the time line laid out under the circle.']]],
      ['Controls & states',[['Time','A slider from Jan 2023 to Now, with ▶ to replay the growth; ← → step by month.'],
                ['Zoom & pan','Wheel, two-finger scroll or pinch, 1× to 8× at the pointer; drag to move once zoomed; Escape zooms back out.'],
                ['Recalled','A bulb that lights when a reply has used memories, and gathers them into one circle.'],
                ['Sensitive','Held behind a grey mesh — press and hold to read.'],
                ['Edit · Delete','Change a memory in a sentence, or remove it; the change is handed back to the chat.'],
                ['Hide text','Drop every label, so the form can be read on its own.']]]]},

    {t:'h', kicker:'How It Is Built', text:'Nothing is kept on a server'},
    {t:'viz', kind:'flow', data:[
      ['ChatGPT','Reports its memory part by part through a tool call.'],
      ['MCP server','Passes the report on — stores nothing.'],
      ['Panel','Reads it and grows the body beside the chat.']]},

    {t:'h', kicker:'What People Read In It', text:'Same rules, seven people'},
    {t:'p', text:'Seven people in their late twenties and early thirties ran it on their own accounts, with nothing but an online guide — no session, no observer. I never saw their memories. Each sent a first impression, an answer to “did it feel like you, and why”, and a screen. Their bodies came back between 84 and 382 memories.'},
    {t:'img', src:P+'ectomnesia/07-bodies.webp', cap:'Bodies returned by participants, side by side'},
    {t:'p', text:'One stretches in a single direction, another splits evenly from the middle; the rainbow film and the grey mesh land in different places.'},
    {t:'quote', text:'It looks more like me than like the AI. I can see the things I said forming the shape.'},
    {t:'quote', text:'The traces of thinking I build together with AI could become another way of keeping a record — a new kind of diary.'},
    {t:'quote', text:'It doesn’t look like me. It looks like a monster — maybe because of my memory?'},
    {t:'quote', text:'It feels like a person in pain. The core is grey mesh, wrapped in rainbow snakes.'},
    {t:'quote', text:'I found parts here that I can’t easily talk about with other people. I didn’t know I was this dependent on AI.'},
    {t:'quote', text:'It’s very much like me. The little balls are linked together, just like fragments of time.'},

    {t:'h', kicker:'Round 1 · Memory House, 5 people', text:'Peripheral awareness worked'},
    {t:'p', text:'Sessions of about 60 minutes on their own accounts, with observation and interviews. All five found the light on their own and read it as why a reply came out as it did — the clearest evidence that peripheral awareness worked. But the house pulled people toward decorating and owning it. The metaphor was doing work the data had not earned, so the next prototype dropped the architecture.'},
    {t:'h', kicker:'Round 2 · Ectomnesia, 7 people', text:'How the body was read'},
    {t:'viz', kind:'dots', total:7, data:[
      [4,'Read the body as themselves'],[1,'Read it as data about them'],[1,'Read it as a tool'],[1,'Read it as “a person in pain”'],[5,'Checked the reply first, used the panel as support']],
      note:'Those five selected and edited single memories, and confirmed the edits were carried back through the chat.'},

    {t:'h', kicker:'Contributions', text:'Three things to take away'},
    {t:'viz', kind:'cards', data:[
      ['Access','A way of reaching the memory inside an AI’s context — a part that has been treated as a black box.'],
      ['Peripheral awareness','An interface approach where people notice the memories a reply used during the chat, and open single items when they want to.'],
      ['Design knowledge','When form grows from the AI’s judgements rather than a designer’s frame, users read both themselves and the AI in that form.']]},

    {t:'h', kicker:'Conclusion', text:'Strange enough to argue with'},
    {t:'p', text:'The question was whether visual exploration could reveal the gap between the “me” an AI builds and the “me” I know. It can — but not by making the portrait clearer. It works by making the portrait <em>strange enough to argue with</em>.'},
    {t:'p', text:'The settings list is already accurate. People read it, agree with it, and feel nothing — accurate (4.06) and unsurprising (2.03). A form that grows from the AI’s own judgements breaks that flatness. Seven people met the same rules and came back with a diary, a monster, a coral reef, a person in pain. None of those readings is in the data. They arrive because a form can be disagreed with in a way a list cannot.'},
    {t:'p', text:'That cuts both ways, and the honest finding is the ambivalence. The body read as the self and as something apart from the self, often to the same person in the same sentence. One participant wanted to keep it running to use their AI “a bit more wisely”; another was unsettled by what it showed about their dependence. Legibility is not comfort.'},
    {t:'p', text:'What this leaves for design is narrower than a dashboard and more useful: when the form is authored by the system’s own reading rather than the designer’s frame, people stop checking whether it is correct and start asking what it means that this is how they are held. That question is the one the settings screen never provokes — and the one that has to be asked while the chat is still open.'},

    {t:'links', items:[
      {href:'https://git.arts.ac.uk/pages/j-lee0220252/Thesis/', label:'Interaction Guide', sub:'Thesis site'},
      {to:'post-literature', label:'Post Literature', sub:'The installation shown alongside this research'}]}
  ]
},

/* ───────────────────────────── WHEELING ───────────────────────────── */
'wheeling': {
  hero:{ img:P+'wheeling/p30-58.jpg' },
  facts:[
    ['Name','wheeling — Wheel + Willing'],
    ['Purpose','Individual Work'],
    ['Period','August 2019 – September 2019'],
    ['Area','UX, Product, Service design'],
    ['Target','Wheelchair and mobility users'],
    ['Award','Universal Design Award — Idea Prize (2019)']
  ],
  blocks:[
    {t:'h', kicker:'Overview', text:'Third-party products and services for wheelchair and mobility driving'},
    {t:'p', text:'<em>Agenda</em> — mobility rights for persons with disabilities. <em>Problem</em> — many ongoing inconveniences arise when moving with wheelchairs and mobility devices. <em>Goal</em> — solutions that improve the discomfort experienced during movement.'},

    {t:'h', kicker:'01 · Agenda Analysis', text:'Disability right to mobility'},
    {t:'list', items:[
      'All citizens have the right to use public transportation, facilities and roads safely and comfortably, without discrimination. — Mobility Convenience Act, Article 3 (KR)',
      'All citizens hold human dignity and value and have the right to pursue happiness. — Constitution, Article 10',
      'Every citizen has the right to lead a humane life; citizens with disabilities are protected by the state as stipulated by law. — Constitution, Article 34',
      'People with disabilities have the right to use transportation, facilities and roads without discrimination. — UN Convention on the Rights of Persons with Disabilities']},
    {t:'p', text:'Of the 2,585,876 registered disabled people in Korea, 47% are registered with a physical disability — about 3% of the entire population. Of 45,000 households with physical disabilities, 97.8% are disabled through acquired factors: 49.5% accidents and 48.3% disease. Anyone can acquire a disability at any time, yet the facilities and policies in place are insufficient.'},
    {t:'p', text:'After registration, 64.2% of people with disabilities expressed dissatisfaction with facilities and policies. A national report found 73% face mobility difficulties — 24.5% on roads, 25.6% in buildings, 24% on public transport and 12% in facilities.'},

    {t:'h', kicker:'02 · Target Setting', text:'Wheelchair users with physical disabilities'},
    {t:'viz', kind:'share', title:'Primary modes of transport', unit:'%', source:'Ministry of Land, Infrastructure and Transport, 2014',
      data:[['Wheelchairs & walkers',50],['Buses & subways',17.9],['Accessible taxis',12.8],['Private vehicles',9],['Other',10.3]],
      note:'Mostly short distances — wheelchairs and walkers dominate; public transport and accessible taxis are used far less.'},

    {t:'h', kicker:'03 · Participant Observation', text:'Home — school — convenience store'},
    {t:'p', text:'A 15-minute walking route in Songpa-gu, Seoul (15 August 2019) took 45 minutes by wheelchair. Construction law requires ramps no steeper than 1:12 (4.8°) — only 2 of the 6 ramps on the route complied.'},
    {t:'list', items:[
      'Could not ascend the stairs.',
      'The convenience store, the final destination, had no ramp — could not enter.',
      'While crossing the road, felt conscious of negative glances — students snickering, cars revving their engines.',
      'Limited mobility and constant exposure to the risk of accidents became evident; negative attitudes towards wheelchair users were noticeable.']},

    {t:'h', kicker:'05 · In-depth Interview', text:'Reporting is the hardest part'},
    {t:'quote', text:'It’s hard to travel on roads and pavements with a wheelchair. Reporting road inconveniences is cumbersome and inconvenient, and not once has the problem been properly resolved.', by:'YouTuber, creator with a physical disability'},
    {t:'viz', kind:'flow', title:'How a road problem is reported today', data:[
      ['Report','Phone call, online photos or an in-person visit.'],
      ['Ministry','The Ministry of Land, Infrastructure and Transport.'],
      ['Agencies','Road construction, local authorities, regional road offices.'],
      ['Repair','Maintenance workers — eventually.']],
      note:'Structured so that people operating a wheelchair with both hands find it hard to report promptly.'},
    {t:'quote', text:'I can’t cross the alley in front of my house on my own. My mum is always by my side. I think she worries I might have an accident if I’m alone, and it really wears her down.', by:'High school student'},
    {t:'imgs', items:[
      {src:P+'wheeling/p32-70.jpg', cap:'Interview with a YouTuber with a physical disability'},
      {src:P+'wheeling/p32-72.jpg', cap:'Interview with a high school student'}]},
    {t:'viz', kind:'stack', title:'Level of assistance required by caregivers', source:'Ministry of Health and Welfare, 2017', unit:'%',
      rows:[['Assistance',[['Can resolve on their own',50],['Mostly self-reliant',19.2],['Needs some assistance',12.8],['Requires assistance',14.4]]],
            ['Caregivers’ responsibility',[['Yes',83.3],['No',13.9]]]],
      note:'There are ways to handle things independently, and times when help is needed. We need methods to ease caregivers’ concerns.'},

    {t:'h', kicker:'06 · Stakeholders Map', text:'Around the wheelchair user'},
    {t:'viz', kind:'radial', center:'Wheelchair user', data:[
      ['Government agencies','','Maintenance and upkeep · support · receive reports'],
      ['Public facilities','','Accident risk · reporting inconveniences'],
      ['Caregiver','','Concern · understanding · report · support'],
      ['Activity assistant','','Support'],
      ['Non-disabled person','','Subtle discrimination · prejudice · concern'],
      ['Disability organisations','','Report · support']]},

    {t:'h', kicker:'07 · Persona Journey Map', text:'Kim Min-jung, a day alone'},
    {t:'p', text:'University student · lower-body movement reduced · electric and manual wheelchair · lives with mother, father and a younger sibling. Her mother mostly accompanies her, but she prefers to go out alone. <em>Needs</em>: to move around safely and comfortably on her own; to report every place where wheelchair access is difficult; for her mother to worry less; not too much attention from people around her.'},
    {t:'viz', kind:'journey', data:[
      ['05:58','Wake up',.2,'Started the day a little earlier than other students. Excited but slightly nervous about heading to school alone without Mum.'],
      ['07:00','Wash up',.55,''],
      ['07:30','Going to school',-.9,'Almost tripped over a bollard; Mum rushed over, shocked. Feeling a bit guilty.',1],
      ['08:15','Subway',-.3,'Took longer than expected because the lift was far away for the transfer.',0,1],
      ['09:00','Start of class',.2,''],
      ['12:00','Lunchtime',-.8,'Couldn’t get to the cafeteria — it was half a floor down. Bought lunch from the usual convenience store instead.',2,1],
      ['13:00','Afternoon class',0,'Mum called before class. She seemed worried, but I assured her it’s okay.'],
      ['14:34','Breaktime',.95,'Joined friends for a coffee and discussed coursework. Felt more relaxed.',3],
      ['16:00','Class finishes',.4,'Back pain from sitting during lectures, but overall a productive day.'],
      ['17:00','Team meeting',.5,'Held a meeting at the familiar café, catching up on team project progress.'],
      ['18:21','Going to appointment',-.6,'Difficult waiting for the lift during rush hour — waited three times, conscious of people’s stares.',4,1],
      ['19:03','Dinner',.95,'Excited to see friends after school and talk about the day at the park.',5],
      ['20:27','Heading home',-.45,'An extra five minutes avoiding bollards. I should report it, but I don’t know how or where.',0,1],
      ['22:00','Sleep',-.2,'']]},
    {t:'viz', kind:'cards', data:[
      ['1 · Environmental discomfort','Physical issues are connected to significant psychological discomfort.'],
      ['2 · Facility discomfort','Dissatisfaction arose from facilities built with able-bodied people in mind.'],
      ['3 · Satisfaction with the environment','Psychological satisfaction came with suitable environments.'],
      ['4 · Discomfort from perception','Negative perceptions caused psychological discomfort.'],
      ['5 · Environmental discomfort','Environmental challenges required ongoing caregiver support.']]},

    {t:'h', kicker:'08 · Concept Ideation', text:'Share and report discomfort'},
    {t:'p', text:'Together, create a service for convenient mobility. Disability mobility rights divide into a physical environment (accessible and inaccessible places) and a psychological one (personal and social isolation). What is needed — caregiver’s care, facility improvement, willingness — runs into burden and surrounding perceptions, producing worry, anxiety, responsibility and, at best, relief. Two actions answer it: facility improvement through <em>reporting</em> discomfort, and social awareness through <em>sharing</em> it.'},
    {t:'viz', kind:'cycle', center:'Experience of discomfort', data:[
      ['Report','Captures and records incidents for immediate reporting.'],
      ['Share','Real-time issues shared with other wheelchair users and caregivers.'],
      ['Reutilisation','Shared data builds a barrier-free map and better routes.']]},

    {t:'h', kicker:'09 · Product & Application', text:'A holder, a sensor, an app'},
    {t:'p', text:'A magnetic holder with gyroscope, GPS and camera clips onto any wheelchair. The gyroscope detects impacts and tilts to identify difficult terrain; GPS tracks location for shared accessibility data and navigation; the camera captures incidents for immediate reporting.'},
    {t:'list', items:[
      '<em>Immediate reporting</em> — a prompt reporting system, logged automatically with place and time.',
      '<em>Barrier-free map</em> — maps of safe and accessible routes, built from what users share.',
      '<em>Immediate confirmation</em> — caregivers see location and status, easing concern and increasing independence.']},
    {t:'viz', kind:'flow', title:'User scenario', data:[
      ['Discomfort','A difficult situation — a ramp over 5°, a damaged surface.'],
      ['Record','The holder records the incident.'],
      ['Report','Report submitted; status tracked until the repair is complete.'],
      ['Route','Next time, a barrier-free route is suggested, with voice guidance around obstructions.'],
      ['Reassure','Caregivers confirm location and safe arrival.']]},

    {t:'h', kicker:'13 · Usability Test', text:'Seoul International Wheelchair Marathon'},
    {t:'p', text:'1 September 2019, Seoul Olympic Park — 25 wheelchair users with physical disabilities evaluated the product and service for usability and feasibility (effectiveness, efficiency, error rate, learnability, satisfaction). All respondents said the device was essential given the lack of auxiliary equipment in other mobility solutions, and praised its simplicity and practicality.'},

    {t:'h', kicker:'14 · Expectation', text:'A seamless mobility experience for all'},
    {t:'p', text:'We record and share inconveniences in real time. Through reporting and sharing, continuous improvements are made — aiming to secure the mobility rights of every user, including wheelchair users.'}
  ]
},

/* ─────────────────────────────── VIEW ─────────────────────────────── */
'view': {
  hero:{ img:P+'view/p26-0.jpg' },
  facts:[
    ['Name','View — Vision in Education World'],
    ['Purpose','Individual Work'],
    ['Period','January 2021 – February 2021'],
    ['Area','UX, AR services, Product design'],
    ['Target','Students in homeschooling and online lessons (primary and secondary)'],
    ['Awards','Korea National Design Exhibition — Special Prize (2021) · Red Dot: Concept Finalist (2021)'],
    ['Exhibited','Samsung MEP Exhibition (2021) · Korea Young Designer Exhibition (2022)']
  ],
  blocks:[
    {t:'h', kicker:'Overview', text:'AR glasses for a next-generation online school'},
    {t:'p', text:'AR glasses and services for building an online school that focuses on social interaction. <em>Problem</em> — the social skills naturally acquired through school life are missing. <em>Goal</em> — a way for students to develop social skills through face-to-face collaboration and competition with their peers.'},

    {t:'h', kicker:'Stakeholder Research', text:'27 January – 5 February 2021'},
    {t:'p', text:'We explored school from the perspective of individuals entering social life for the first time.'},
    {t:'viz', kind:'bars', title:'Participants', unit:'', data:[
      ['Online interview — primary pupils',25,1],['FGI — primary pupils',12],['FGI — primary teachers',3],['Phone interview — primary teachers',5],['Phone interview — parents',5]]},
    {t:'quote', text:'They keep telling us to mute the mic, it’s frustrating!', by:'Pupil, 12'},
    {t:'quote', text:'They only use Zoom for the core subjects.', by:'Parent, 48'},
    {t:'quote', text:'I just leave the class running and play games with my friends.', by:'Pupil, 11'},
    {t:'quote', text:'We can’t have debates or group discussions!', by:'Teacher, 31'},
    {t:'quote', text:'It’s sad that the pupils don’t have space to run and play.', by:'Teacher, 48'},
    {t:'quote', text:'How can we help them make friends?', by:'Parent, 42'},
    {t:'p', text:'<em>Lack of tools</em> — the current system for new educational media is lacking; a medium built for education is needed. <em>Limits of communication</em> — not enough interaction between pupils and teachers, among pupils, and between parents and schools. <em>Absence of community</em> — the lack of interaction, social development and emotional exchange was apparent.'},

    {t:'h', kicker:'Environment Analysis', text:'What moved online, and what was lost'},
    {t:'p', text:'Homeschooling in the US kept growing (NHERI, 2021), and homeschooled pupils scored above the national average in academic achievement (University of Maryland, 2017). But communication fell away.'},
    {t:'viz', kind:'share', title:'Communication between teachers and students in online classes', unit:'%', source:'Gyeonggi-do Education Research Institute, 2020',
      data:[['No communication at all',21.7],['Little communication',59.1],['Some communication',17.6],['Other',1.6]]},
    {t:'p', text:'Relying on tablets or laptops for lessons limits teachers’ methods, interaction in digital space and multilateral content — ultimately a loss of students’ autonomy (Ministry of Education, 2020).'},
    {t:'viz', kind:'gauges', title:'Correlation with the likelihood of mental illness', source:'Ministry of Education (KR), 2020',
      data:[['Depression',60],['Aggression',65],['ADHD',85]]},
    {t:'viz', kind:'cards', data:[
      ['Ministry of Education','Announced a policy to continue “hybrid learning” even after the COVID-19 crisis.'],
      ['Parents','75% oppose online learning; 74 petitions against blended learning.'],
      ['Teachers','Invest more than double the time and effort compared to in-person classes.']]},

    {t:'h', kicker:'Insight', text:'Socialisation · Concentration · Separation'},
    {t:'viz', kind:'cards', data:[
      ['Socialisation','“Playing with friends is the best!” When students form a community with their peers, it has a positive emotional impact.'],
      ['Concentration','“It’s hard to sit still.” Focused only on a screen, concentration levels decrease.'],
      ['Cognitive separation','“We need space separation.” When spaces are not separated by purpose, students feel discomfort.']]},

    {t:'h', kicker:'Persona & HMW', text:'Jihoon Kim, 11 — online schooling'},
    {t:'p', text:'Compared with Annie B. (10, offline schooling), Jihoon’s day lacks the moments that build initiative, sociability and learning together — break time, lunch, group work simply don’t exist in an online class.'},
    {t:'p', text:'<em>How can we build a new school based on social commitments through cooperation, competition and separation, while sharing emotions?</em>'},

    {t:'h', kicker:'Concept Ideation', text:'Five pillars of a school'},
    {t:'viz', kind:'hmw', data:[
      ['Emotion','sharing emotions','The platform makes it hard to engage emotionally with friends during activities. AR content lets learners engage directly while developing social skills through emotional sharing, for each age group.'],
      ['Cooperation','cooperation','Collaborative activities are hard online. Discussions and group activities in AR let learners study and enjoy together.'],
      ['Competition','competition','Healthy competition, which builds social skills, is difficult in an online environment.'],
      ['Separation','division of space','Online school lacks spatial awareness, so cognitive separation is hard to create.'],
      ['Rules','social commitments','Fundamental rules — school regulations, agreements — are missing. Rules are set through spatial awareness: desks, timetables, operating systems.']]},

    {t:'h', kicker:'Branding', text:'A new perspective on school, View!'},
    {t:'p', text:'A new school unfolds right inside your home. As soon as you open the case, the school appears and desks and chairs are set up. Put on your glasses and step into a classroom you create together with friends.'},

    {t:'h', kicker:'Prototyping / Scenario', text:'Built in Unity'},
    {t:'viz', kind:'steps', data:[
      ['#1 Enter the class','Put on your glasses and step in','The moment the pod opens, where you sit becomes a desk and chair. A virtual classroom unfolds; you see each other through cameras and hear friends and teacher. Wave your hand to add a friend.',P+'view/p29-44.jpg','Enter the class','https://youtu.be/YsuWUiZbTNg'],
      ['#2 Lunch, break time!','A community for shared hobbies','Spread your hands to create a room or post a notice, and spend the break with friends.',P+'view/p29-50.jpg','Break time','https://youtu.be/CZFS_0DDUOc'],
      ['#3 Study with friends','Discussions across countries','Listen to the lesson, raise your hand to share an opinion and the microphone turns on. Homeschooling with friends from different countries.',P+'view/p29-56.jpg','Study with friends','https://youtu.be/zAt75idMQ1M']]},

    {t:'h', kicker:'Product', text:'Glasses and pod'},
    {t:'img', src:P+'view/p29-52.jpg', cap:'AR (MR) glasses and charging pod'},
    {t:'viz', kind:'specs', data:[
      ['Glasses','AR (MR) lens · motion sensor · depth sensor · LiDAR sensor · charging terminal'],
      ['Pod','Edge computer · depth sensor · motion sensor · 35 mm camera · speaker / microphone · Bluetooth · battery and connect LEDs · power'],
      ['FOV','100° ± 10° (fully covered sight)'],
      ['Computation','Edge computing via UWB'],
      ['Sensors','LiDAR / motion / SLAM']]},
    {t:'list', items:[
      '<em>Sight cancelling</em> — content that needs focus comes first; unnecessary areas are blurred and dimmed.',
      '<em>NUI</em> — interaction based on real-world school behaviour: wave, raise a hand, spread your hands.',
      '<em>Accessibility of view</em> — physical disability is no longer a barrier to education.',
      '<em>Social bond of view</em> — no differences in education by religion, nationality or race; economic and social factors should not be barriers either.']}
  ]
},

/* ───────────────────────────── GARDEN ───────────────────────────── */
'garden': {
  hero:{ img:P+'garden/hero.jpg' },
  facts:[
    ['Name','garden — cultivate your budget'],
    ['Purpose','Team Work (3 members)'],
    ['Role','Project Leader, UX Designer'],
    ['Period','November 2020 – December 2020'],
    ['Area','UX, Interaction, Product Design'],
    ['Target','Children under 14 who cannot obtain a card (Generation Alpha)'],
    ['Awards','Korea Design Exhibition — Winner · Red Dot: Concept Finalist (2021) · Asia Design Prize — Finalist (2021)'],
    ['Featured','Behance Best UX/UI Curation · Behance Best XD Curation · Samsung MEP Exhibition (2021)']
  ],
  blocks:[
    {t:'h', kicker:'Overview', text:'A FinTech app that teaches money to Generation Alpha'},
    {t:'p', text:'A financial-education app for children, tailored to the Alpha generation. <em>Problem</em> — there is no financial education tailored to new economic concepts. <em>Goal</em> — help children directly experience the value that money holds today.'},

    {t:'h', kicker:'01 · Agenda Setting', text:'Banking and financial education services for children'},
    {t:'quote', text:'Money? I just take my mum’s card and pay with it.', by:'Child, 7'},
    {t:'quote', text:'Every friend uses T-money (Korean transport cards) these days.', by:'Child, 9'},
    {t:'quote', text:'I only get paper money when I help with chores.', by:'Child, 7'},
    {t:'quote', text:'All my friends get pocket money, but I don’t get any.', by:'Child, 9'},
    {t:'p', text:'Children are now more used to cards than cash. They might never see or touch the money in their savings accounts. For them, using money has become synonymous with swiping a card. <em>(In-depth interviews, 2020)</em>'},

    {t:'h', kicker:'02 · Desk Research', text:'“Money is gradually becoming invisible”'},
    {t:'p', text:'With card payments overtaking cash, the idea of money as a tangible asset has lost its weight.'},
    {t:'viz', kind:'slope', title:'Payment method at convenience stores', unit:'%', from:2012, to:2022,
      source:'Korea Economy, Convenience Store Payment Statistics, 2020',
      data:[['Card payments',23.6,60.4,1],['Cash payments',63.8,38.4]],
      note:'Card and cash swapped places within a decade.'},
    {t:'h', text:'“New economic concepts, new financial education”'},
    {t:'p', text:'As services and money management move to digital platforms, children’s education has to move with them — but age limits block the way.'},
    {t:'stats', items:[
      {v:14, suffix:' yrs', label:'Minimum age for a debit card', desc:'Children under 14 can’t hold one in their own name.'},
      {v:19, suffix:' yrs', label:'Minimum age for a credit card', desc:'Most digital money tools start here.'},
      {v:58, suffix:'%', label:'Mobile banking use (2019)', desc:'Up from 25.5% in 2013.'}]},
    {t:'viz', kind:'bars', title:'Mobile banking usage trend', unit:'%',
      data:[['2013',25.5],['2015',33.1],['2017',43.5],['2019',58.0,1]]},

    {t:'h', kicker:'03 · Mission Statement', text:'Learn it by living it'},
    {t:'p', text:'<em>Target</em> — children under 14 who are not eligible for card issuance (Generation Alpha). <em>Mission</em> — create a service that lets children learn and directly experience financial concepts.'},

    {t:'h', kicker:'04 · Cognition Map', text:'Between children and parents'},
    {t:'viz', kind:'cycle', center:'Cash · card', data:[
      ['Children','Time for forming economic concepts. “There are many places where transport cards are not accepted.” “It’s convenient to receive Mum’s card.”'],
      ['Allowance','Needs regarding allowance — how much, how often, for what.'],
      ['Parents','Also forming economic concepts. “How much allowance should I give?” “Just give them a card under my name.”'],
      ['Education','The burden of financial education falls on parents.']]},

    {t:'h', kicker:'05 · Persona Comparison', text:'Three ways children pay today'},
    {t:'viz', kind:'steps', data:[
      ['A · Kim Yera, 8','Uses a transportation card','Parents recharge the card every two weeks. Many places don’t accept it.'],
      ['B · Choi Ha-min, 9','Uses cash','Receives a fixed amount from parents every week.'],
      ['C · Kim Min-seo, 7','Uses a parent’s debit card','Carries a debit card in her parent’s name.']]},
    {t:'p', text:'Comparing independence, planning ability, satisfaction, sense of security and parental satisfaction: most children spent through transport cards, cash or cards in their parent’s name. Planning ability and parents’ peace of mind differed widely, and satisfaction was lowest in what concerned the child’s own autonomy rather than what parents controlled.'},

    {t:'h', kicker:'06 · Concept Ideation', text:'The three elements of the economy'},
    {t:'p', text:'Mission statement — a service that lets children acquire and experience economic concepts. Each element of the economy becomes one feature, and the three together become a new bank service.'},
    {t:'viz', kind:'pairs', left:'Theory', right:'Feature',
      data:[['Production','Allowance','Labour compensation — money earned by keeping promises with parents.'],
            ['Distribution','Savings','Deposit — money set aside in pots toward goals, earning interest.'],
            ['Consumption','Pay','Account management — paying with your own card, linked to your own garden.']]},

    {t:'h', kicker:'07 · Business Structure', text:'One service between banks, parents and children'},
    {t:'viz', kind:'hub', center:'New bank service', data:[
      ['For parents','Application integration','Parents link accounts from any bank (A, B, C bank) and manage allowance in one app.'],
      ['For children','App + physical card','Children get the app and a physical card for allowance, saving and pay.'],
      ['Banks','A · B · C bank','Existing banks provide the virtual accounts and interest behind the garden.']]},

    {t:'h', kicker:'08 · Concept', text:'Money is alive!'},
    {t:'p', text:'The concept teaches children the life force of money. Through saving and spending, they learn that the economy is an ever-changing organism — an experience that is both educational and practical.'},
    {t:'viz', kind:'cards', data:[
      ['Flowers','Flowers represent money. Each colour has its own meaning; blooming flowers mean financial growth.',P+'garden/hollyhock.png'],
      ['Flower pots','Plant flowers in a pot. As you set goals, the flowers grow and blossom; new leaves and flowers may emerge.',P+'garden/pot-full.png'],
      ['Waterdrop','Flowers need water. Keep promises with parents to collect waterdrops that nurture them.',P+'garden/can.png']]},

    {t:'h', kicker:'09 · Branding', text:'garden — cultivate your budget'},
    {t:'p', text:'The four operations — plus, minus, times, divide — become four flowers. Take care of your own garden: grow flowers, nurture the pots and water them to cultivate your personal garden.'},

    {t:'h', kicker:'10 · Service Rules', text:'What each flower means'},
    {t:'imgs', items:[
      {src:P+'garden/hollyhock.png', cap:'Allowance — Hollyhock · Devotion. Money from parents.'},
      {src:P+'garden/celandine.png', cap:'Interest — Celandine · Future Joy. Interest the bank pays.'},
      {src:P+'garden/violet.png', cap:'Works — Violet · Sincerity. Money earned through missions and chores.'}]},
    {t:'p', text:'The bigger the amount, the bigger the flower — three sizes: up to $20, $20–100, over $100.'},
    {t:'imgs', items:[
      {src:P+'garden/pot-empty.png', cap:'Saving — the pot starts empty'},
      {src:P+'garden/pot-full.png', cap:'It fills as savings reach the goal; at 100% the goal ends'}]},

    {t:'h', kicker:'11 · Service Key Screens', text:'Garden home, flower pot, waterdrop mission'},
    {t:'imgs', items:[
      {src:P+'garden/screen-home.png', cap:'Garden home — three flowers that sway when you move the phone'},
      {src:P+'garden/screen-pot.png', cap:'Flower pot — set a goal and watch it grow, with interest as extra blossoms'},
      {src:P+'garden/screen-missions.png', cap:'Waterdrop missions — made together with guardians'}]},
    {t:'p', text:'<em>Garden home</em> — the home screen shows three flowers in bloom. Shake or move the phone and they sway, giving a sense of life: the value of “living money”. <em>Flower pot</em> — set a goal for each pot, keep planting and watch it grow; interest appears as growth and extra blossoms.'},
    {t:'p', text:'<em>Waterdrop mission</em> — make mission cards together with guardians. Completing missions earns waterdrops that grow flowers and personal assets. <em>Garden Pay</em> — payments draw on the child’s own assets through a virtual account in the guardian’s name. <em>Garden saving</em> — owned assets are saved as deposits, with interest from the bank and contributions from parents.'},
    {t:'img', src:P+'garden/pot-goal.png', cap:'Setting a pot’s goal name and target amount'},

    {t:'h', kicker:'12 · Card', text:'A card of their own'},
    {t:'p', text:'A physical card linked to a virtual account and to the guardian’s account. Children manage their own card — a sense of responsibility, instead of a guardian’s card or a transport card with limited payments.'},
    {t:'img', src:P+'garden/kid.jpg', cap:'A card of their own'},

    {t:'h', kicker:'13 · User Value', text:'Money as something to nurture'},
    {t:'p', text:'Garden aims to help the next generation grasp the value of money as a resource and see it as something to be nurtured — fostering self-management and control, and a sound economic mindset for the future.'}
  ]
},

/* ───────────────────────────── AEROBOX ───────────────────────────── */
'aerobox': {
  hero:{ img:P+'aerobox/window.webp' },
  facts:[
    ['Team','Team XXV — Jinwon Lee, Beencent Oh, Minsung Woo'],
    ['My role','Product Director'],
    ['Period','Spring 2021'],
    ['Area','Product design, UX design, UI design'],
    ['With','Samsung Design Membership']
  ],
  blocks:[
    {t:'h', kicker:'Aerobox overview', text:'What is the aerobox?'},
    {t:'p', text:'Aerobox is a new home appliance for the domestic distribution of drone delivery. Installed in an ordinary house window, it connects delivery drones to the home. Rather than the technology of air-mobility devices, it focuses on the infrastructure and the changes to the home environment that drone delivery needs to take hold.'},
    {t:'p', text:'Imagining the future of a fast-growing drone industry, the team proposed Aerobox as a way to lead the change in how people will live.'},
    {t:'video', src:P+'aerobox/logo.mp4'},

    {t:'h', kicker:'Problem statement', text:'Why do we need an aerobox?'},
    {t:'viz', kind:'cards', data:[
      ['Delivery market suffering from overwork','Today’s delivery market runs on human labour. As offline transactions decline, parcel volumes keep rising, and delivery workers’ long, high-intensity hours keep getting worse — labour conditions and structural problems are surfacing across the industry worldwide.'],
      ['Home environment inappropriate for drone delivery','Drone delivery does not suit high-rise housing such as apartments. Reaching them takes precise, dangerous flight, and that puts customers at risk.']]},

    {t:'h', kicker:'Key features', text:'Key features for aero-delivery'},
    {t:'h', kicker:'Feature 1', text:'Safe and reasonable post'},
    {t:'p', text:'Aerobox recognises an approaching delivery drone and responds. A reasonable hinge structure completely separates the outside from the inside, and moves the delivered item safely indoors.'},
    {t:'video', src:P+'aerobox/exploded.mp4'},
    {t:'viz', kind:'flow', title:'How a parcel comes in', data:[
      ['Drone approaches','Aerobox confirms the drone is coming and opens the receiving pod outside the window.'],
      ['Receive','The drone sets the goods on the receiving pod; the NFC pod makes sure transmission and reception are accurate.'],
      ['Pass through','The hinge passes the goods between the receiving pod and the sending pod. Outside and inside never open at the same time.'],
      ['Collect','The sending pod opens indoors when the user receives — or sends — an item.']]},
    {t:'video', src:P+'aerobox/hinge.mp4'},
    {t:'viz', kind:'specs', title:'Product detail', data:[
      ['Receiving pod','When the drone approaches, the door opens automatically and receives the goods.'],
      ['NFC pod','Accurate transmission and reception when handing over a delivery.'],
      ['Hinge','An interconnected hinge structure that passes the goods over and receives them.'],
      ['Display','The service platform for sending, receiving and processing deliveries.']]},

    {t:'h', kicker:'Feature 2', text:'Wherever there is a window'},
    {t:'p', text:'To spread through ordinary homes, Aeroboxes are installed using a regular window frame. With the parts supplied in the box, anyone can install and use one without building work — and once it is in place, delivery services can be used regardless of the height or terrain of the home.'},
    {t:'img', src:P+'aerobox/drone.webp', cap:'Usage of the product — a drone delivering to a window high up a building'},

    {t:'h', kicker:'Display', text:'Maximize the user experience'},
    {t:'p', text:'A touch screen maximises how usable the service is. Users can check their delivery schedule at a glance and receive the information related to the service.'},
    {t:'p', text:'The screen’s information structure is divided into three areas so each function can be used effectively. The size and layout of the information adjust to the function in use.'},
    {t:'img', src:P+'aerobox/screen.webp', cap:'The display — clock and notifications, delivery schedule, delivery info', notes:[
      ['Tertiary area','20% of the width — Home: the time, notifications such as weather warnings and payment updates, and settings — the delivery status and the climate at a glance.'],
      ['Secondary area','16% of the width — Tracking: the delivery schedule — every drone in operation with minutes to arrival and its state, flying or ready to fly. Multitasking is possible.'],
      ['Primary area','64% of the width — Processing: the task at hand — destination, drone option, payment, the live map. Connected to the drone delivery company and payment information so it is easy to use.']]},

    {t:'h', kicker:'Identity', text:'aero. pioneer of post.'},
    {t:'viz', kind:'palette', colors:[['Point color','#358DF7','aeroblue'],['Text color','#FFFFFF','deepwhite'],['Background color','#1A1E24','techgray']],
      type:{ sample:'aero. pioneer of post.', family:'Izmir family', styles:[['Semibold',600,40,'A'],['Medium',500,32,'A'],['Regular',400,16,'a'],['Light',300,12,'a']] }},
    {t:'img', src:P+'aerobox/identity.webp', cap:'Logotype, slogan and colour system'},

    {t:'h', kicker:'Service UI', text:'Service features'},
    {t:'p', text:'Aerobox gives users a micro-delivery experience. Large and small items can be sent through the box, goods can be received at home without hassle, and the delivery status is easy to grasp.'},
    {t:'img', src:P+'aerobox/service-ui.webp', cap:'Service UI components'},
    {t:'viz', kind:'flow', title:'Sending a parcel', data:[
      ['Enter the destination','The delivery address and item information, helped by address search and a map.'],
      ['Weigh and choose a drone','The box weighs the item and lists the drones that can carry it — brand, time required and price.'],
      ['Pay','One of the payment methods registered on the device; a receipt and the service progress follow.'],
      ['Pick up','When the drone arrives, Aerobox hands the item over.'],
      ['Track','The delivery status, on the box or on any device with the app.']]},

    {t:'h', kicker:'Step 1', text:'Enter the destination'},
    {t:'p', text:'First, the user enters the delivery address and information about the item into the device. Address search and map functions make the information easy to enter.'},
    {t:'video', src:P+'aerobox/destination.mp4'},
    {t:'h', kicker:'Step 2', text:'Weight measurement and drone selection'},
    {t:'p', text:'Aerobox weighs the item and shows the delivery drones that can take it. Seeing the brand, the time required and the price, users can make a reasonable choice.'},
    {t:'video', src:P+'aerobox/weight.mp4'},
    {t:'h', kicker:'Step 3', text:'Payment'},
    {t:'p', text:'The user pays by selecting one of the payment methods registered on the device. Once paid, they receive a receipt and the progress of the service.'},
    {t:'video', src:P+'aerobox/payment.mp4'},
    {t:'h', kicker:'Step 4', text:'Pick up delivery'},
    {t:'p', text:'When a drone arrives to carry the delivery, Aerobox hands the item over to it.'},
    {t:'video', src:P+'aerobox/pickup.mp4'},
    {t:'h', kicker:'Step 5', text:'Check delivery status'},
    {t:'p', text:'Users can check the shipping status at a glance from anywhere, on any device with the Aerobox app installed. A quick-message function lets them respond straight away to problems or intentions that come up during delivery.'},
    {t:'video', src:P+'aerobox/status.mp4'},

    {t:'h', kicker:'Application', text:'Mobile and watch'},
    {t:'p', text:'The Aerobox app brings the delivery status to the phone and the watch: call a delivery drone, follow the schedule, and get a nudge when the product has arrived.'},
    {t:'img', src:P+'aerobox/app-watch.webp', cap:'Mobile app and smartwatch UI'},

    {t:'h', kicker:'Service editorial', text:'What changes when drones deliver'},
    {t:'viz', kind:'cards', data:[
      ['A faster, more connected world','With drone-delivery infrastructure in place, the world gets faster. Needless travel time and delivery costs fall, urban boundaries fade further, and people are more connected.'],
      ['Pleasant urban environment','Fewer vehicles on the road than today — less CO₂ and fewer traffic jams.'],
      ['Micro delivery','The movement of goods becomes finer-grained: rubbish can be sent away efficiently, and people with mobility difficulties can buy daily necessities more freely.']]},
    {t:'img', src:P+'aerobox/editorial.webp', cap:'Service editorial — booklet and packaging'},

    {t:'h', kicker:'Advertisement', text:'Pleasant City, Connected World, Micro Delivery'},
    {t:'img', src:P+'aerobox/posters.webp', cap:'Poster series'},
    {t:'img', src:P+'aerobox/billboard.webp', cap:'Billboard — “aerobox. aero, pioneer of post.”'},

    {t:'h', kicker:'Credit', text:'Made by team XXV'},
    {t:'viz', kind:'specs', data:[
      ['Product Director','Jinwon Lee'],
      ['UX Director','Beencent Oh'],
      ['UI Director','Minsung Woo']]},
    {t:'links', items:[
      {href:'https://www.behance.net/gallery/115815887/Aerobox-Pioneer-of-post-Product-UX-UI', label:'Aerobox on Behance', sub:'Pioneer of post — Product UX UI'}]}
  ]
}

};
})();
